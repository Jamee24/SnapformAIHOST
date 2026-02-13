import { TrimInputDirective } from './../../dir/trimInput';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IconsComponent } from '@kingprobate/modules/icons';
import { ToastrService } from 'ngx-toastr';
import { SignupDataService } from '../../services/signup-data.service';
import { UserDetailsInSession } from '../../services/auth-model';
import { AuthService } from '../../services/auth.service';
import { ConfirmationPopupComponent } from '../confirmation-popup/app-confirmation-popup';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { DropdownComponent } from 'modules/shared/ui/src/lib/dropdown/dropdown.component';
import { ApiService } from 'modules/services/apiService.service';
import { UserLogDataService } from 'src/services/userLogData.service';
import { CurrentUserService } from 'src/services/current-user.service';

@Component({
  selector: 'complete-firm-details',
  templateUrl: './complete-firm-details.component.html',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IconsComponent,
    ConfirmationPopupComponent,
    NgxMaskDirective,
    TrimInputDirective,
    DropdownComponent
  ],
  providers: [provideNgxMask()],
})
export class CompleteFirmDetailsComponent implements OnInit {
  dataForm!: FormGroup;
  isLoading = false;
  showModal = false;
  userDetails!: Partial<UserDetailsInSession>;

  get firmName() {
    return this.dataForm.get('firmName');
  }

  get address() {
    return this.dataForm.get('address');
  }

  get phoneNumber() {
    return this.dataForm.get('phoneNumber');
  }

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private toastr: ToastrService,
    private signupDataService: SignupDataService,
    private apiService: AuthService,
    private configApiService: ApiService,
    private userLogDataService: UserLogDataService,
    private currentUserService: CurrentUserService
  ) {
    this.initForm();
  }
  ngOnInit(): void {
    // Retrieve the full user details from the service
    this.userDetails = this.signupDataService.getDetails();
    // If user details are not found (e.g., page refresh), navigate back to signup
    if (
      !this.userDetails ||
      !this.userDetails.email ||
      !this.userDetails.password
    ) {
      this.toastr.error(
        'Session expired or incomplete details. Please register again.',
        'Error'
      );
      this.router.navigate(['/register'], {
        queryParams: { isSignUpWithEmail: 'true' },
      });
      return;
    }

    // Pre-fill form if user is coming back from a previous attempt
    const existingFirmData = this.signupDataService.getFirmDetails();
    if (existingFirmData) {
      this.dataForm.patchValue(existingFirmData);
    }
  }

  initForm(): void {
    this.dataForm = this.fb.group({
      firmName: ['', [Validators.required]],
      address: ['', Validators.required],
      phoneNumber: ['', [Validators.required, Validators.minLength(10)]],
      firmSize: [''],
    });
  }

  /**
   * Handles the form submission.
   * If the form is invalid, it marks all controls as touched to show errors.
   */
  onSubmit(): void {
    if (this.dataForm.valid && this.userDetails) {
      this.isLoading = true;
      const formValues = this.dataForm.value;
      // Construct the mutation variables
      const variables = {
        user: {
          address: formValues.address,
          email: this.userDetails.email,
          firstName: this.userDetails.firstName || '',
          lastName: this.userDetails.lastName || '',
          password: this.userDetails.password,
          phoneNumber: formValues.phoneNumber,
          tenantName: formValues.firmName,
          username: this.userDetails.email,
          tenantSize: formValues.firmSize,
          enabled: true,
          role: 'Admin',
          status: 'approved',
          sourceType: "NonSSO"
        },
      };
      // Call the new service function to perform the mutation
      this.apiService.addFirmDetails(variables).subscribe({
        next: (response) => {
          this.isLoading = false;
          const result = response?.data?.addTenant;
          const errors = response?.errors;
          if (result?.success) {
            this.apiService.setUserDataLocal(result);
            this.currentUserService.currentUser = { tenantAddress: formValues.address };


            // Call createS3Bucket API after successful firm details creation
            this.createS3Bucket();
            // Start trial for new tenant
            setTimeout(() => {
              this.apiService.startTrial(1).subscribe({
                // next: (res) => console.log('Trial started after 5s:', res),
                error: (err) => console.error(err)
              });
            }, 5000);
            this.userLogDataService.setUserLogData();
          } else if (errors && errors.length > 0) {
            // Handle GraphQL errors returned in the response body
            const errorMessage =
              errors[0]?.message ||
              'An error occurred. Please check your connection.';
            this.toastr.error(errorMessage, 'Error');
          } else {
            this.toastr.error(
              result?.message ||
              'Failed to complete firm details. Please try again.',
              'Error'
            );
          }
        },
        error: (error) => {
          this.isLoading = false;
          console.error('HTTP Error:', error);
          this.toastr.error(
            'An HTTP error occurred. Please check your connection.',
            'Error'
          );
        },
      });
    } else {
      this.dataForm.markAllAsTouched();
      this.toastr.error(
        'Please fill in all required fields.',
        'Validation Error'
      );
      console.log('Form is invalid. Please correct the errors.');
      this.isLoading = false;
    }
  }
  // =====================
  // Helping Functions
  // =====================

  createS3Bucket() {
    // Call the createS3Bucket API
    let environmentName = localStorage.getItem('environmenrName');
    
    // If environmentName is null, try multiple fallback methods
    if (!environmentName) {
      // Try to get from the configuration model
      if (this.configApiService.ConfigurationModel?.environmentName) {
        environmentName = this.configApiService.ConfigurationModel.environmentName;
      } 
      // Try alternative localStorage key
      else if (localStorage.getItem('env')) {
        environmentName = localStorage.getItem('env');
      }
      // Determine environment from current URL as last resort
      else {
        environmentName = this.getEnvironmentFromUrl();
      }
    }
    this.apiService.createS3Bucket(environmentName).subscribe({
      next: (s3Response) => {
        const s3Result = s3Response?.data?.createS3Bucket;
        if (s3Result?.accessKeyID) {
          console.log(
            'S3 Bucket created successfully with accessKeyID:',
            s3Result.accessKeyID
          );
          // You can store the accessKeyID if needed
          // localStorage.setItem('s3AccessKeyID', s3Result.accessKeyID);
        } else {
          console.warn(
            'S3 Bucket creation succeeded but no accessKeyID returned'
          );
        }
        this.showModal = true;
      },
      error: (s3Error) => {
        console.error('S3 Bucket creation failed:', s3Error);
        // Still show success modal even if S3 creation fails
        this.showModal = true;
      },
    });
  }

  public OnBackRegisterPage() {
    // Store current firm form data before navigating back
    if (this.dataForm.value) {
      this.signupDataService.setFirmDetails(this.dataForm.value);
    }
    this.router.navigate(['/register'], {
      queryParams: { isSignUpWithEmail: 'true' },
    });
    // Don't clear details - keep them for pre-filling
  }
  onGoToHomepage(): void {
    this.signupDataService.clearDetails();
    this.router.navigate(['/probate']);
  }

  onSelectDropdown(selectedValue: string): void {
    this.dataForm.get('firmSize')?.setValue(selectedValue);
  }

  /**
   * Determines the environment based on the current URL
   * @returns The environment name (DEV, QA, STAGE, PROD, etc.)
   */
  private getEnvironmentFromUrl(): string {
    switch (location.origin) {
      case 'http://localhost:5500':
        return 'DEV';
      case 'https://qa-kps-lawfirm.taazaahost.com':
      case 'https://kps-law-firm.taazaahost.com':
      case 'https://kps-law-firm.taazaahost.com/':
        return 'QA';
      case 'https://kps-dev-law-firm.taazaahost.com':
      case 'https://kps-dev-law-firm.taazaahost.com/':
        return 'DEV';
      case 'https://app.pkesq.com':
      case 'https://app.pkesq.com/':
        return 'PROD';
      case 'https://app.snapformai.com':
      case 'https://app.snapformai.com/':
        return 'PROD';
      case 'https://kps-stage-law-firm.taazaahost.com':
      case 'https://kps-stage-law-firm.taazaahost.com/':
      case 'https://kps-stage-client-survey.taazaahost.com':
      case 'https://kps-stage-client-survey.taazaahost.com/':
        return 'STAGE';
      default:
        console.warn('Unknown environment, defaulting to DEV');
        return 'DEV';
    }
  }

}
