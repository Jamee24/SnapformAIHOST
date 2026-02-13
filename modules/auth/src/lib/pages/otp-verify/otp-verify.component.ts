import { UserLogDataService } from 'src/services/userLogData.service';
import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { UserDetailsInSession } from '../../services/auth-model';
import { IconsComponent } from '@kingprobate/modules/icons';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '@kingprobate/modules/shared/ui';
import { SignupDataService } from '../../services/signup-data.service';
import { ApiService } from 'src/services/apiService.service';
import { AuthStrategyService, AuthMode } from './../../../../../../src/services/auth-strategy.service';

@Component({
  selector: 'kingprobate-otp-verify',
  templateUrl: './otp-verify.component.html',
  standalone: true,
  imports: [
    IconsComponent,
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
  ],
})

export class OtpVerifyComponent implements OnInit, OnDestroy {
  isLoading = false;
  userDetails: Partial<UserDetailsInSession> = {};
  otpForm: FormGroup;
  email: string = '';
  otpValues: string[] = ['', '', '', '', '', ''];
  timer: number = 0;
  resendCount!: number;
  showResend: boolean = false;
  timerInterval: any;
  isInviteFlow: boolean = false;

  constructor(
    private router: Router,
    private authService: AuthService,
    private toastService: ToastService,
    private signupDataService: SignupDataService,
    private fb: FormBuilder,
    private apiService: ApiService,
    private authStrategy: AuthStrategyService,
    private route: ActivatedRoute,
    private userLogDataService: UserLogDataService
  ) {
    this.otpForm = this.fb.group({
      otp: ['', [Validators.required]]
    });
    this.otpForm.get('otp')?.setErrors({ incomplete: true });
  }
  ngOnInit(): void {
    // Check if this is invite flow
    this.route.queryParams.subscribe(params => {
      this.isInviteFlow = params['isInvite'] === 'true';
    });
    
    // Get email from auth service (Login)
    this.email = this.authService.getOtpEmail();
    this.resendCount = this.authService.getOtpAttempt();
    if (this.resendCount < 3) {
      this.timer = 30;
      this.startTimer();
    }
  }
  
  private startTimer(): void {
    if(this.resendCount >= 3) {
      return;
    }
    this.timer = 30;
    this.showResend = false;
    
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }

    
    this.timerInterval = setInterval(() => {
      if (this.timer > 0) {
        this.timer--;
      } else {
        clearInterval(this.timerInterval);
        if (this.resendCount <= 3) {
          this.showResend = true;
        }
      }
    }, 1000);
    // Get user Details from auth service (Register)
    this.userDetails = this.signupDataService.getDetails();
  }
  // ===========
  // Form Submit
  // ===========
  public onSubmit() {
    this.isLoading = true;
    this.apiService.setLoading(true);
    if (this.otpForm.valid) {
      let email = this.email ?? this.userDetails?.email;
      this.authService.verifyOtp(email, this.otpForm.value.otp, this.userDetails?.otpPurposeStatus).subscribe({
        next: (response) => {
          this.isLoading = false;
           this.apiService.setLoading(false);
          // Check the purpose of the OTP to handle the correct response
          if (this.userDetails?.otpPurposeStatus === 'SignUp') {
            if (response?.data?.checkOtpForVerification?.success) {
              // For invite flow, auto-login after successful OTP verification
              if (this.isInviteFlow && this.userDetails?.email && this.userDetails?.password) {
                this.authService.login({ 
                  email: this.userDetails.email, 
                  password: this.userDetails.password 
                }).subscribe({
                  next: (loginResponse: any) => {
                    if (loginResponse?.data?.userLogin?.success) {
                      this.authService.setUserDataLocal(loginResponse.data.userLogin);
                      this.authStrategy.setAuthMode(AuthMode.MANUAL);
                      this.userLogDataService.setUserLogData();
                      this.router.navigate(['/probate']);
                      this.toastService.success('Account created and logged in successfully', 'Success');
                    } else {
                      this.toastService.warning('Account created but login failed. Please login manually.', 'Warning');
                      this.router.navigate(['/login']);
                    }
                    this.apiService.setLoading(false);
                  },
                  error: () => {
                    this.toastService.warning('Account created but login failed. Please login manually.', 'Warning');
                    this.router.navigate(['/login']);
                    this.apiService.setLoading(false);
                  }
                });
              } else {
                // Regular signup flow
                this.router.navigate(['/complete-firm-details'], { queryParamsHandling: 'preserve' });
              }
            } else {
              this.toastService.error(response?.data?.checkOtpForVerification?.message || 'Invalid OTP', 'Error');
            }
          } else {
            // Default to 'SignIn'
            if (response?.data?.checkOtpForVerificationForLogin?.success) {
              const data = response.data.checkOtpForVerificationForLogin;
              this.authService.setUserDataLocal(data);
              this.authStrategy.setAuthMode(AuthMode.MANUAL);
              this.userLogDataService.setUserLogData();
              // Keep loading until navigation completes
              this.router.navigate(['/probate']);
            } else {
              this.apiService.setLoading(false);
              this.toastService.error(response?.data?.checkOtpForVerificationForLogin?.message || 'Invalid OTP', 'Error');
            }
          }
        },
        error: (err) => {
          this.isLoading = false;
          this.apiService.setLoading(false);
          this.toastService.error('Failed to verify OTP', 'Error');
          this.OnBackToPage();
        },
      });
    }
  }

  ngOnDestroy(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  resendOtp() {
    this.resendCount++;
    if (this.resendCount > 3) {
      this.toastService.info('Please try signing in with password', 'Info');
      this.router.navigate(['/login']);
      return;
    }

    let email = this.email ?? this.userDetails?.email;
    // this.authService.resendOtp(this.email).subscribe({
    this.authService.resendOtp(email, this.userDetails?.otpPurposeStatus).subscribe({
      next: (response) => {
        if (response?.data?.sendOtpForVerification?.success) {
          this.resendCount = response?.data?.sendOtpForVerification?.otpAttempt || this.resendCount;
          this.authService.setOtpAttempt(this.resendCount);
          this.startTimer(); // Restart the timer after successful resend
          this.toastService.success('OTP resent successfully', 'Success');
        } else {
          const message = response?.data?.sendOtpForVerification?.message || 'Failed to resend OTP';
          this.toastService.error(message, 'Error');
        }
      }
    });
  }
  // =====================
  // Helping Functions
  // =====================
  public OnBackToPage() {
    if (this.userDetails) {
      this.router.navigate(['/register'], { queryParams: { isSignUpWithEmail: 'true' } });
      this.signupDataService.clearDetails();
    } else {
      this.router.navigate(['/login']);
    }
  }
   public OnEditBackToPage() {
    if (this.userDetails) {
      this.router.navigate(['/register'], { queryParams: { isSignUpWithEmail: 'true' } });
    } else {
      this.router.navigate(['/login']);
    }
  }


  public onOtpInput(event: any, index: number) {
    const input = event.target;
    let value = input.value;

    // Only allow numbers and take the last digit if multiple digits are entered
    value = value.replace(/[^0-9]/g, '').slice(-1);
    input.value = value;

    if (value) {
      this.otpValues[index] = value;
      // Move to next input
      if (index < 5) {
        const nextInput = document.getElementById(`otp-${index + 1}`);
        if (nextInput) {
          nextInput.focus();
        }
      }
    } else {
      this.otpValues[index] = '';
    }

    // Update form control with validation for 6 digits
    const otpValue = this.otpValues.join('');
    this.otpForm.patchValue({ otp: otpValue });

    // Only mark as valid if all 6 digits are present
    if (this.otpValues.filter(val => val !== '').length === 6) {
      this.otpForm.get('otp')?.setErrors(null);
    } else {
      this.otpForm.get('otp')?.setErrors({ incomplete: true });
    }
  }
  public onKeyDown(event: KeyboardEvent, index: number) {
    // Handle backspace
    if (event.key === 'Backspace') {
      event.preventDefault(); // Prevent default backspace behavior

      if (!this.otpValues[index] && index > 0) {
        // If current input is empty and not first box, move to previous input
        const prevInput = document.getElementById(`otp-${index - 1}`) as HTMLInputElement;
        if (prevInput) {
          prevInput.focus();
          this.otpValues[index - 1] = '';
          prevInput.value = '';
        }
      } else {
        // Clear current input
        this.otpValues[index] = '';
        const currentInput = document.getElementById(`otp-${index}`) as HTMLInputElement;
        if (currentInput) {
          currentInput.value = '';
        }
      }

      // Update form control with validation for 6 digits
      const otpValue = this.otpValues.join('');
      this.otpForm.patchValue({ otp: otpValue });

      // Only mark as valid if all 6 digits are present
      if (this.otpValues.filter(val => val !== '').length === 6) {
        this.otpForm.get('otp')?.setErrors(null);
      } else {
        this.otpForm.get('otp')?.setErrors({ incomplete: true });
      }
    }
  }
  public handlePaste(event: ClipboardEvent) {
    event.preventDefault();
    const clipboardData = event.clipboardData;
    if (clipboardData) {
      // Get pasted data and clean it to only include numbers
      const pastedData = clipboardData.getData('text');
      const numbers = pastedData.replace(/[^0-9]/g, '').split('').slice(0, 6);

      // Fill in the OTP boxes
      numbers.forEach((num, index) => {
        this.otpValues[index] = num;
        const input = document.getElementById(`otp-${index}`) as HTMLInputElement;
        if (input) {
          input.value = num;
        }
      });

      // Move focus to the next empty input or the last input if all are filled
      const nextEmptyIndex = this.otpValues.findIndex(val => !val);
      const focusIndex = nextEmptyIndex === -1 ? 5 : nextEmptyIndex;
      const inputToFocus = document.getElementById(`otp-${focusIndex}`);
      if (inputToFocus) {
        inputToFocus.focus();
      }

      // Update form control with validation for 6 digits
      const otpValue = this.otpValues.join('');
      this.otpForm.patchValue({ otp: otpValue });

      // Only mark as valid if all 6 digits are present
      if (this.otpValues.filter(val => val !== '').length === 6) {
        this.otpForm.get('otp')?.setErrors(null);
      } else {
        this.otpForm.get('otp')?.setErrors({ incomplete: true });
      }
    }
  }
}
