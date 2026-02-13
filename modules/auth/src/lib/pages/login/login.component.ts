import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';
import { SignupFormComponent } from '../../components/signup-form/signup-form.component';
import { Router, RouterModule } from '@angular/router';
import { IconsComponent } from '@kingprobate/modules/icons';
import { FooterComponent, ToastService, AuthLeftScreenComponent } from '@kingprobate/modules/shared/ui';
import { ApiService } from 'src/services/apiService.service';
import { AuthStrategyService,AuthMode } from './../../../../../../src/services/auth-strategy.service';
import { TrimInputDirective } from './../../dir/trimInput';
import { SignupDataService } from '../../services/signup-data.service';
import { UserLogDataService } from './../../../../../../src/services/userLogData.service';

@Component({
  selector: 'lib-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    SignupFormComponent,
    IconsComponent,
    FooterComponent,
    AuthLeftScreenComponent,
    TrimInputDirective
  ],
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  isSignUpWithEmail: boolean = false;
  showPassword: boolean = false;

  constructor(
    private fb: FormBuilder, 
    private authService: AuthService,
    private router: Router,
    private toastService: ToastService,
    private apiService: ApiService,
    private authStrategy: AuthStrategyService,
    private signupDataService: SignupDataService,
    private userLogDataService: UserLogDataService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/)]],
      password: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    // Clear signup data when navigating to login
    this.signupDataService.clearDetails();
    
    // Ensure loading is stopped to prevent page blocking
    this.apiService.setLoading(false);
    
    // Pre-fill email if user is coming back from OTP
    const otpEmail = this.authService.getOtpEmail();
    if (otpEmail) {
      this.loginForm.patchValue({ email: otpEmail });
    }
  }

  get password() {
    return this.loginForm.get('password');
  }

  get email() {
    return this.loginForm.get('email');
  }

  onSignIn() {
    if (this.loginForm.valid) {
      this.apiService.setLoading(true);
      this.authService.login(this.loginForm.value).subscribe({
        next: async (response: any) => {
          if (response?.data?.userLogin?.success) {
            const data = response?.data?.userLogin;
            this.authService.setUserDataLocal(data);
            this.authStrategy.setAuthMode(AuthMode.MANUAL);
            this.userLogDataService.setUserLogData();
            await this.router.navigate(['/probate']);
            this.apiService.setLoading(false);
          } else {
            this.apiService.setLoading(false);
            this.toastService.error(response?.data?.userLogin?.message || 'Invalid login details', 'Error');
          }
        },
        error: (error) => {
          this.toastService.error('Some Error Occurred', 'Error');
          this.loginForm.reset();
          this.apiService.setLoading(false);
        }
      });
    } else {
      this.toastService.error('Please fill out all required fields before submitting. Thank you!', 'Error');
    }
  }
  
  toggleShowPassword() {
    this.showPassword = !this.showPassword;
  }

  // OTP Sign-In
  onOtpSignIn() {
    if (this.email?.valid) {
      this.apiService.setLoading(true);
      this.authService.sendOtp(this.email.value).subscribe({
        next: (response) => {
          if (response?.data?.sendOtpForVerification?.success) {
            this.authStrategy.setAuthMode(AuthMode.MANUAL); // Set manual auth mode for OTP
            this.authService.setOtpEmail(this.email?.value);
            this.router.navigate(['/otp-verify']);
            this.toastService.success('OTP sent successfully', 'Success');
          } else {
            // Handle error from API
             this.apiService.setLoading(false);
            this.toastService.error(response?.data?.sendOtpForVerification?.message || 'Failed to send OTP', 'Error');
          }
          this.apiService.setLoading(false);
        },
        error: (error) => {
          this.apiService.setLoading(false);
          // console.log("Error", error);
          this.toastService.error('Failed to send OTP', 'Error');
        }
      });
    }
  }

  loginWithMicrosoft() {
    this.router.navigate(['/login/sso']);
  }
}
