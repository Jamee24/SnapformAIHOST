import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { IconsComponent } from '@kingprobate/modules/icons';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '@kingprobate/modules/shared/ui';
import { ApiService } from 'src/services/apiService.service';
import { passwordValidator } from 'src/app/shared/validators/password-validator';
import { SignupDataService } from '../../services/signup-data.service';

@Component({
  selector: 'kingprobate-forgot-password',
  standalone: true,
  imports: [CommonModule, RouterModule, IconsComponent, ReactiveFormsModule],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
})
export class ForgotPasswordComponent implements OnInit {
  showReset: boolean = false;
  forgotPasswordForm: FormGroup;
  resetPasswordForm!: FormGroup;
  resetId: string | null = null;
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  payload:any = {}
  forgotEmail: string = '';
  
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private toastService: ToastService,
    private apiService: ApiService,
    private signupDataService: SignupDataService
  ) {
    this.forgotPasswordForm = this.fb.group({
      email: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/),
        ],
      ]
    });
  }

  ngOnInit() {
    // Clear signup data when navigating to forgot password
    this.signupDataService.clearDetails();
    
    // Get resetId from URL query parameters
    this.route.queryParams.subscribe((params) => {
      this.resetId = params['resetId'];
      if (this.resetId) {
        // Clear any existing authentication state to prevent auto-login
        localStorage.removeItem('token');
        localStorage.removeItem('isTokenSet');
        localStorage.removeItem('manualLogin');
        
        this.resetPasswordForm = this.fb.group(
          {
            password: [
              '',
              [
                Validators.required,
                passwordValidator()
              ]
            ],
            confirmPassword: ['', Validators.required],
          },
          {
            validator: this.passwordMatchValidator,
          }
        );
        
        // Call API to get user details for password reset only
        this.apiService.setLoading(true);
        this.authService.getUserForgotLoginDetails(this.resetId).subscribe({
          next: (response) => {
            if (response && response?.data?.usersForgotLoginDetails) {
              if (response.data.usersForgotLoginDetails.message === 'Success') {
                this.payload['emailId'] = response.data.usersForgotLoginDetails.email;
                this.payload['userId'] = response.data.usersForgotLoginDetails.email;
                this.payload['tenantName'] = response.data.usersForgotLoginDetails.tenantName;
  
                const { tenantName } = response.data.usersForgotLoginDetails;
                // Only store tenant name temporarily for password reset
                if (tenantName) {
                  localStorage.setItem('selectedTenant', tenantName);
                }
              } else {
                this.toastService.error(
                  response.data.usersForgotLoginDetails.message ||
                    'Invalid or expired reset link',
                  'Error'
                );
                this.router.navigate(['/login']);
              }
              // Only store data needed for password reset, don't set any auth tokens
            }
            this.apiService.setLoading(false);
          },
          error: (error) => {
            this.toastService.error('Failed to fetch user details', 'Error');
            this.apiService.setLoading(false);
          }
        });
      }
    });
  }

  get email() {
    return this.forgotPasswordForm.get('email');
  }

  OnEditBackToPage() {
    this.showReset = false;
    // this.forgotPasswordForm.get('email')?.enable();
  }

  onForgotPassword() {
    if (this.forgotPasswordForm.valid) {
      const email = this.forgotPasswordForm.value.email;
      this.apiService.setLoading(true);
      this.authService.forgotPassword(email).subscribe({
        next: (response) => {
          if (response?.data?.forgetPassword?.success) {
            this.toastService.success(
              'Password reset email sent successfully',
              'Success'
            );
            this.showReset = true;
            this.forgotEmail = email;
          } else {
            this.toastService.error(
              response?.data?.forgetPassword?.message ||
                'Failed to send reset email',
              'Error'
            );
          }
          this.apiService.setLoading(false);
        },
        error: (error) => {
          this.toastService.error('Failed to send reset email', 'Error');
          this.apiService.setLoading(false);
        },
      });
    }
  }

  navigateToSignIn() {
    // Logic to navigate back to the sign-in page
    this.router.navigate(['/login']);
  }

  toggleShowPassword() {
    this.showPassword = !this.showPassword;
  }

  toggleShowConfirmPassword() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onSetNewPassword() {
    if (this.resetPasswordForm.valid) {
      this.apiService.setLoading(true);
      const formValue = this.resetPasswordForm.value;
      
      this.payload['password'] = formValue.password;
      this.authService.setNewPassword(this.payload).subscribe({
        next: (response) => {
          if (response?.data?.checkForForgetPassword?.success) {
            this.toastService.success('Password reset successfully', 'Success');
            // Clear any temporary data and navigate to login
            localStorage.removeItem('selectedTenant');
            this.router.navigate(['/login']);
          } else {
            this.toastService.error(
              response?.data?.checkForForgetPassword?.message || 
              'Failed to reset password', 'Error'
            );
          }
          this.apiService.setLoading(false);
        },
        error: (error) => {
          this.toastService.error('Failed to reset password', 'Error');
          this.apiService.setLoading(false);
        }
      });
    }
  }

  // Custom validator to check if passwords match
  private passwordMatchValidator(group: FormGroup) {
    const password = group.get('password');
    const confirmPassword = group.get('confirmPassword');

    if (!password || !confirmPassword) {
      return null;
    }

    return password.value === confirmPassword.value
      ? null
      : { passwordMismatch: true };
  }

  // Getter methods for form controls
  get password() {
    return this.resetPasswordForm.get('password');
  }

  get confirmPassword() {
    return this.resetPasswordForm.get('confirmPassword');
  }
}
