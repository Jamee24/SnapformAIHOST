import { AuthStrategyService,AuthMode } from 'src/services/auth-strategy.service';
import { IconsComponent } from './../../../../../icons/src/lib/icons.component';
import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { ApolloModule } from 'apollo-angular';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SignupDataService } from '../../services/signup-data.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '@kingprobate/modules/shared/ui';
import { ApiService } from 'modules/services/apiService.service';
import { TrimInputDirective } from '../../dir/trimInput';
import { passwordValidator } from 'src/app/shared/validators/password-validator';
import { UserLogDataService } from 'src/services/userLogData.service';
@Component({
  selector: 'app-signup-form',
  templateUrl: './signup-form.component.html',
  styleUrls: ['./signup-form.component.css'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IconsComponent,
    ApolloModule,
    TrimInputDirective
  ],
})
export class SignupFormComponent implements OnInit {
  dataForm!: FormGroup;
  isLoading = false;
  showPassword = false;
  userDetails: any = {};
  isEmailChecking = false;
  inviteDetails: any = null;
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private signupDataService: SignupDataService,
    private authService: AuthService,
    private apiService: ApiService,
    private toastService: ToastService,
    private authStrategy: AuthStrategyService,
    private route: ActivatedRoute,
    private userLogDataService: UserLogDataService
  ) { }
  ngOnInit(): void {
    this.initForm();
    // Pre-fill form if user is coming back from OTP or Firm Page
    const existingDetails = this.signupDataService.getDetails();
    if (existingDetails) {
      this.dataForm.patchValue({
        firstName: existingDetails.firstName || '',
        lastName: existingDetails.lastName || '',
        email: existingDetails.email || '',
        password: existingDetails.password || ''
      });
      console.log('Form values after patch:', this.dataForm.value);
    }

    // Check for invite ID in query params
    this.route.queryParams.subscribe(params => {
      if (params['inviteId']) {
        this.getInviteDetails(params['inviteId']);
      }
    });
  }
  // ======================
  // Default Load Functions
  // ======================
  initForm() {
    this.dataForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, this.strictEmailValidator]],
       password: [
        '',
        [
          Validators.required,
          passwordValidator()
        ]
      ]
      // confirmPassword: ['', Validators.required]
    });
  }
  // New method to check email on a specific event, like (focusout)
  checkEmailOnFocusOut() {
    // Skip email check for invite flow since email is pre-filled and disabled
    if (this.inviteDetails) {
      return;
    }
    
    const emailControl = this.dataForm.get('email');
    const email = emailControl?.value;

    if (!emailControl || !email || emailControl.invalid) {
      return;
    }

    this.isEmailChecking = true;
    emailControl.setErrors(null); // Clear previous errors to avoid flickering

    // Use the service to check if the email exists
    this.authService.checkEmailExists(email).subscribe(
      (emailExists) => {
        this.isEmailChecking = false;
        if (emailExists) {
          emailControl.setErrors({ emailExists: true }); // Set error if email exists
        } else {
          emailControl.setErrors(null); // Clear errors if email is available
        }
      },
      (error) => {
        this.isEmailChecking = false;
        console.error('Error checking email:', error);
        // Do not set an error, allow the user to proceed in case of a network issue
        emailControl.setErrors(null);
      }
    );
  }
  // ==============================================
  // Form Submission - Send OTP / Invite without OTP
  // ==============================================
  public onSubmit() {
    // For invite flow, get values including disabled fields
    const formData = this.inviteDetails ? {
      email: this.inviteDetails.emailId,
      firstName: this.inviteDetails.firstName,
      lastName: this.inviteDetails.lastName,
      password: this.dataForm.get('password')?.value
    } : this.dataForm.value;
    
    // Add a check to ensure email validation is complete and has not found a duplicate
    const emailControl = this.dataForm.get('email');
    if (this.dataForm.invalid || (emailControl?.invalid && emailControl?.errors?.['emailExists'])) {
      this.apiService.setLoading(false);
      this.isLoading = false;
      this.markAllFieldsAsTouched(this.dataForm);
      return;
    }

    // Check email exists on submit for non-invite users
    if (!this.inviteDetails && emailControl?.value) {
      this.authService.checkEmailExists(emailControl.value).subscribe({
        next: (emailExists) => {
          if (emailExists) {
            emailControl.setErrors({ emailExists: true });
            this.apiService.setLoading(false);
            this.isLoading = false;
            return;
          }
          this.proceedWithSubmit(formData);
        },
        error: () => {
          this.proceedWithSubmit(formData);
        }
      });
      return;
    }

    this.proceedWithSubmit(formData);
  }
  private async proceedWithSubmit(formData: any) {
    this.apiService.setLoading(true);
    this.isLoading = true;
    const { email, firstName, lastName, password } = formData;
      // For invite flow, directly save user and auto-login
      if (this.inviteDetails) {
        // Get location data
        const locationData = await this.userLogDataService.getLocationData();
        
        const userDetails = {
          username: email,
          password: password,
          tenantId: this.inviteDetails.tenantId,
          tenantName: this.inviteDetails.tenantName || "",
          email: email,
          enabled: true,
          firstName: firstName,
          lastName: lastName,
          role: "User",
          phoneNumber: "",
          status: "Active",
          address: locationData || ""
        };
        
        // Direct signup for invited users using addUserThroughInvite
        this.authService.addUserThroughInvite(userDetails).subscribe({
          next: (response: any) => {
            if (response?.data?.addUserThroughInvite?.success) {
              this.authService.login({ email, password }).subscribe({
                next: (loginResponse: any) => {
                  if (loginResponse?.data?.userLogin?.success) {
                    this.authService.setUserDataLocal(loginResponse.data.userLogin);
                    this.authStrategy.setAuthMode(AuthMode.MANUAL);
                    this.userLogDataService.setUserLogData();
                    this.router.navigate(['/probate']);
                    this.toastService.success('Account created and logged in successfully', 'Success');
                  } else {
                    this.toastService.warning('Account created but login failed. Please login manually.', 'Warning');
                  }
                  this.apiService.setLoading(false);
                  this.isLoading = false;
                },
                error: () => {
                  this.toastService.warning('Account created but login failed. Please login manually.', 'Warning');
                  this.router.navigate(['/login']);
                  this.apiService.setLoading(false);
                  this.isLoading = false;
                }
              });
            } else {
              this.toastService.error(response?.data?.addUserThroughInvite?.message || 'Signup failed', 'Error');
              this.apiService.setLoading(false);
              this.isLoading = false;
            }
          },
          error: () => {
            this.toastService.error('Something went wrong. Please try again.', 'Error');
            this.apiService.setLoading(false);
            this.isLoading = false;
          }
        });
      } else {
        // Regular signup flow with OTP
        this.userDetails = {
          email: email,
          firstName: firstName,
          lastName: lastName,
          password: password,
          matterId: "",
          otp: "",
          otpPurposeStatus: "SignUp",
          userId: email,
          userName: email,
          verificationId: "1"
        };
        this.authService.sendOtp(email, password, 'SignUp').subscribe({
          next: (response: any) => {
            if (response?.data?.sendOtpForVerification?.success) {
              this.authStrategy.setAuthMode(AuthMode.MANUAL);
              this.signupDataService.setDetails(this.userDetails);
              this.authService.setOtpEmail(this.userDetails?.email);
              this.router.navigate(['/otp-verify'], { queryParams: { email } });
              this.apiService.setLoading(false);
              this.isLoading = false;
            }
          },
          error: () => {
            this.toastService.error('Something went wrong. Please try again.', 'Error');
            this.apiService.setLoading(false);
            this.isLoading = false;
          }
        });
      }
  }
  // ==============================================
  // Invite Flow - Fetch and Pre-fill Invite Details
  // ==============================================
  private getInviteDetails(inviteId: string) {
    this.isLoading = true;
    this.apiService.setLoading(true);
    this.authService.getInviteById(inviteId).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        this.apiService.setLoading(false);
        
        if (response?.data?.inviteById) {
          this.inviteDetails = response.data.inviteById;
          
          // Check if success is false and show error message
          if (this.inviteDetails && this.inviteDetails.success === false) {
            this.toastService.error(this.inviteDetails.message || 'Your invitation link is no longer valid. Please contact your firm administrator', 'Error');
            this.router.navigate(['/register']);
            return;
          }

          console.log('Invite details:', this.inviteDetails);
          this.authService.setUserDataLocal(this.inviteDetails);
          // Patch form with invite data and disable only if data exists
          if (this.inviteDetails.firstName) {
            this.dataForm.patchValue({ firstName: this.inviteDetails.firstName });
            // this.dataForm.get('firstName')?.disable();
          }
          if (this.inviteDetails.lastName) {
            this.dataForm.patchValue({ lastName: this.inviteDetails.lastName });
            // this.dataForm.get('lastName')?.disable();
          }
          if (this.inviteDetails.emailId) {
            this.dataForm.patchValue({ email: this.inviteDetails.emailId });
            this.dataForm.get('email')?.disable();
          }
        } else {
          this.toastService.error('Your invitation link is no longer valid. Please contact your firm administrator', 'Error');
            this.router.navigate(['/register']);
        }
      },
      error: (error: any) => {
        this.isLoading = false;
        this.apiService.setLoading(false);
        this.toastService.error('Failed to load invite details', 'Error');
        console.error('Error fetching invite details:', error);
      }
    });
  }
  // ======================
  // Helper Methods
  // ======================
  passwordMatchValidator(formGroup: FormGroup) {
    const password = formGroup.get('password')?.value;
    const confirmPassword = formGroup.get('confirmPassword')?.value;
    if (password !== confirmPassword) {
      formGroup.get('confirmPassword')?.setErrors({ passwordMismatch: true });
    } else {
      formGroup.get('confirmPassword')?.setErrors(null);
    }
  }
  toggleShowPassword() {
    this.showPassword = !this.showPassword;
  }
  /**
   * Strict email validator that checks for proper email format.
   * @param control The form control to validate.
   * @returns Validation error object or null if valid.
   */
  strictEmailValidator(control: any) {
    const email = control.value;
    if (!email) return null;
    
    // Strict email regex pattern
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    
    // Additional checks for invalid characters and format
    const hasInvalidChars = /[#$%&*(){}\[\]\\|;:'"\,<>?/~`!^]/.test(email);
    const hasValidDomain = /@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
    
    if (!emailPattern.test(email) || hasInvalidChars || !hasValidDomain) {
      return { invalidEmail: true };
    }
    
    return null;
  }

  // Helper function to mark all form fields as touched
  private markAllFieldsAsTouched(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach(field => {
      const control = formGroup.get(field);
      if (control instanceof FormGroup) {
        this.markAllFieldsAsTouched(control); // recursive for nested groups
      } else {
        control?.markAsTouched();
      }
    });
  }
}