import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { LoginComponent } from './login.component';
import { AuthService } from '../../services/auth.service';
import { ApiService } from 'src/services/apiService.service';
import { AuthStrategyService, AuthMode } from './../../../../../../src/services/auth-strategy.service';

// Mock the problematic imports
jest.mock('@kingprobate/modules/shared/ui', () => ({
  ToastService: class MockToastService {
    error = jest.fn();
    success = jest.fn();
  },
  FooterComponent: jest.fn().mockImplementation(() => ({})),
  AuthLeftScreenComponent: jest.fn().mockImplementation(() => ({}))
}));

import { ToastService } from '@kingprobate/modules/shared/ui';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let mockAuthService: any;
  let mockRouter: any;
  let mockToastService: any;
  let mockApiService: any;
  let mockAuthStrategy: any;

  beforeEach(async () => {
    const authServiceSpy = {
      login: jest.fn(),
      sendOtp: jest.fn(),
      getOtpEmail: jest.fn(),
      setUserDataLocal: jest.fn(),
      setOtpEmail: jest.fn()
    };
    const routerSpy = { navigate: jest.fn() };
    const toastServiceSpy = { error: jest.fn(), success: jest.fn() };
    const apiServiceSpy = { setLoading: jest.fn() };
    const authStrategySpy = { setAuthMode: jest.fn() };

    TestBed.overrideComponent(LoginComponent, {
      set: {
        imports: [ReactiveFormsModule],
        providers: [
          { provide: AuthService, useValue: authServiceSpy },
          { provide: Router, useValue: routerSpy },
          { provide: ToastService, useValue: toastServiceSpy },
          { provide: ApiService, useValue: apiServiceSpy },
          { provide: AuthStrategyService, useValue: authStrategySpy }
        ]
      }
    });

    await TestBed.configureTestingModule({
      imports: [LoginComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    mockAuthService = TestBed.inject(AuthService);
    mockRouter = TestBed.inject(Router);
    mockToastService = TestBed.inject(ToastService) || toastServiceSpy;
    mockApiService = TestBed.inject(ApiService);
    mockAuthStrategy = TestBed.inject(AuthStrategyService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with email and password controls', () => {
    expect(component.loginForm.get('email')).toBeTruthy();
    expect(component.loginForm.get('password')).toBeTruthy();
  });

  it('should validate email format', () => {
    const emailControl = component.email;
    emailControl?.setValue('invalid-email');
    expect(emailControl?.invalid).toBeTruthy();
    
    emailControl?.setValue('test@example.com');
    expect(emailControl?.valid).toBeTruthy();
  });

  it('should show error when form is invalid on sign in', () => {
    component.loginForm.patchValue({ email: '', password: '' });
    component.onSignIn();
    
    expect(mockToastService.error).toHaveBeenCalledWith('Please fill out all required fields before submitting. Thank you!', 'Error');
  });

  it('should call login service on valid form submission', () => {
    const mockResponse = {
      data: {
        userLogin: {
          success: true
        }
      }
    };
    mockAuthService.login.mockReturnValue(of(mockResponse));
    mockRouter.navigate.mockReturnValue(Promise.resolve(true));

    component.loginForm.patchValue({ email: 'test@example.com', password: 'password123' });
    component.onSignIn();

    expect(mockAuthService.login).toHaveBeenCalledWith({ email: 'test@example.com', password: 'password123' });
  });

  it('should navigate to probate page on successful login', async () => {
    const mockResponse = {
      data: {
        userLogin: {
          success: true
        }
      }
    };
    mockAuthService.login.mockReturnValue(of(mockResponse));
    mockRouter.navigate.mockReturnValue(Promise.resolve(true));

    component.loginForm.patchValue({ email: 'test@example.com', password: 'password123' });
    component.onSignIn();

    expect(mockAuthStrategy.setAuthMode).toHaveBeenCalledWith(AuthMode.MANUAL);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/probate']);
  });

  it('should show error on login failure', () => {
    const mockResponse = {
      data: {
        userLogin: {
          success: false,
          message: 'Invalid credentials'
        }
      }
    };
    mockAuthService.login.mockReturnValue(of(mockResponse));

    component.loginForm.patchValue({ email: 'test@example.com', password: 'wrong' });
    component.onSignIn();

    expect(mockToastService.error).toHaveBeenCalledWith('Invalid credentials', 'Error');
  });

  it('should send OTP when email is valid', () => {
    const mockResponse = {
      data: {
        sendOtpForVerification: {
          success: true
        }
      }
    };
    mockAuthService.sendOtp.mockReturnValue(of(mockResponse));
    mockRouter.navigate.mockReturnValue(Promise.resolve(true));

    component.loginForm.patchValue({ email: 'test@example.com' });
    component.onOtpSignIn();

    expect(mockAuthService.sendOtp).toHaveBeenCalledWith('test@example.com');
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/otp-verify']);
    expect(mockToastService.success).toHaveBeenCalledWith('OTP sent successfully', 'Success');
  });

  it('should toggle password visibility', () => {
    expect(component.showPassword).toBeFalsy();
    
    component.toggleShowPassword();
    expect(component.showPassword).toBeTruthy();
    
    component.toggleShowPassword();
    expect(component.showPassword).toBeFalsy();
  });

  it('should navigate to SSO login', () => {
    mockRouter.navigate.mockReturnValue(Promise.resolve(true));
    
    component.loginWithMicrosoft();
    
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/login/sso']);
  });

  it('should handle login service error', () => {
    mockAuthService.login.mockReturnValue(throwError('Network error'));

    component.loginForm.patchValue({ email: 'test@example.com', password: 'password123' });
    component.onSignIn();

    expect(mockToastService.error).toHaveBeenCalledWith('Some Error Occurred', 'Error');
    expect(mockApiService.setLoading).toHaveBeenCalledWith(false);
  });
});