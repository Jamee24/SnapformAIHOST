import { Router } from '@angular/router';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { CHECK_EMAIL_QUERY, GET_INVITE_BY_ID, Get_TENANT_BY_ID, USERS_FORGOT_LOGIN_DETAILS, GET_USER_BY_ID } from 'modules/matter/src/lib/GraphQL/queries';
import { ADD_TENANT_MUTATION, CHECK_OTP_FOR_VERIFICATION, CHECK_OTP_FOR_VERIFICATION_FOR_SIGNUP, FORGET_PASSWORD, SEND_OTP_FOR_VERIFICATION, USER_LOGIN, CHECK_FORGET_PASSWORD, CREATE_S3_BUCKET_MUTATION, START_TRIAL_MUTATION } from 'modules/matter/src/lib/GraphQL/mutation';
import { catchError, map, switchMap } from 'rxjs/operators';
import { ToastService } from '@kingprobate/modules/shared/ui';
import { ApiService } from 'src/services/apiService.service';
import { AbstractControl, ValidationErrors } from '@angular/forms';
import { LogoutLoaderService } from '../../../../../src/services/logout-loader.service';
import { CurrentUserService } from '../../../../../src/services/current-user.service';
import { MatterService } from '../../../../../modules/matter/src/lib/services/matter.service';
import { Store } from '@ngrx/store';
import { AppState } from 'src/app/store/app.state';
import * as MatterActions from 'src/app/store/matter/matter.actions';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private otpEmail: string = '';
  private otpAttempt: number = 0;
  constructor(
    private http: HttpClient,
    private toastService: ToastService,
    private apiService: ApiService,
    private logoutLoader: LogoutLoaderService,
    private router: Router,
    private currentUserService: CurrentUserService,
    private matterService: MatterService,
    private store: Store<AppState>
  ) { }
  // ============================
  // Helping Functions
  // ============================
  public setUserDataLocal(result: any): void {
    if (result) {
      // Update CurrentUserService with all user data
      const updates: any = {
        manualLogin: true
      };

      if (result.tokenGenerated) {
        updates.token = result.tokenGenerated;
        updates.isTokenSet = true;
      }
      if (result.tenantId) updates.tenantId = result.tenantId;
      if (result.name) updates.name = result.name;
      if (result.emailId) updates.email = result.emailId;
      if (result.tenantName) updates.tenantName = result.tenantName;
      if (result.userId) updates.userId = result.userId;
      if (result.role) updates.role = result.role;

      this.currentUserService.updateUserProfile(updates);

      // Load complete user profile on manual login (not registration)
      if (result.emailId && result.tokenGenerated) {
        this.currentUserService.loadCurrentUserProfile();
      }

      // Update ApiService ConfigurationModel with new values
      this.apiService.updateFromLocalStorage();
    }
  }
  // Store tenant data during SSO login
  public storeSSOTenantData(tenantData: any, emailId: string): void {
    if (tenantData) {
      const updates: any = {
        manualLogin: false,
        email: emailId
      };

      if (tenantData.tenantId) updates.tenantId = tenantData.tenantId;
      if (tenantData.tenantName) updates.tenantName = tenantData.tenantName;
      if (tenantData.clientId) updates.clientId = tenantData.clientId;

      this.currentUserService.updateUserProfile(updates);

      // Store SSO-specific data in localStorage for post-redirect recreation
      localStorage.setItem('tenantIdNotNull', tenantData.tenantId);
      if (tenantData.clientId) {
        localStorage.setItem('clientId', tenantData.clientId);
      }
      localStorage.setItem('authority', tenantData.authority);
      localStorage.setItem('redirectURI', window.location.origin);

      // Store complete MSAL config for post-redirect recreation
      localStorage.setItem('msalConfig', JSON.stringify({
        clientId: tenantData.clientId,
        authority: tenantData.authority,
        redirectUri: window.location.origin
      }));
    }
  }
  // Store token and user data after SSO redirect
  public storeSSOTokenAndUserData(accountInfo: any, token: string): void {
    // Update token in CurrentUserService
    this.currentUserService.updateToken(token, true);
    // Store user data from MSAL account
    this.setUserDataLocalSSO(accountInfo);
    // Load user profile to get actual role from database
    if (accountInfo?.username) {
      this.loadUserProfileAndRole(accountInfo.username);
    }
  }
  public setUserDataLocalSSO(accountInfo: any, tenantData?: any): void {
    if (accountInfo || tenantData) {
      const updates: any = {
        manualLogin: false
      };

      // Store tenant data from API if provided
      if (tenantData) {
        if (tenantData.tenantId) {
          localStorage.setItem('tenantIdNotNull', tenantData.tenantId);
          updates.tenantId = tenantData.tenantId;
        }
        if (tenantData.clientId) {
          localStorage.setItem('clientId', tenantData.clientId);
          updates.clientId = tenantData.clientId;
        }
        if (tenantData.tenantName) updates.tenantName = tenantData.tenantName;
        if (tenantData.authority) localStorage.setItem('authority', tenantData.authority);
      }

      // Store account info - only basic data, no name handling
      if (accountInfo.tenantId) {
        updates.tenantId = accountInfo.tenantId;
        localStorage.setItem('tenantIdNotNull', accountInfo.tenantId);
      }
      if (accountInfo.username) updates.email = accountInfo.username;
      if (accountInfo.idTokenClaims?.aud) localStorage.setItem('clientId', accountInfo.idTokenClaims.aud);

      // Only update non-name properties to avoid overwriting CurrentUserService data
      this.currentUserService.updateUserProfile(updates);

      // Update ApiService ConfigurationModel with new values
      this.apiService.updateFromLocalStorage();
    }
  }
  public alphanumericAndSpacesValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (value === null || value === '') {
      return null; // Don't validate if empty, as Validators.required handles this
    }
    const regex = /^[a-zA-Z0-9\s]*$/;
    return regex.test(value) ? null : { 'invalidCharacters': true };
  }
  public setOtpEmail(email: string) {
    this.otpEmail = email;
    sessionStorage.setItem('otpEmail', email);
  }
  public getOtpEmail(): string {
    return this.otpEmail || sessionStorage.getItem('otpEmail') || '';
  }
  public setOtpAttempt(attempt: number) {
    this.otpAttempt = attempt;
  }
  public getOtpAttempt(): number {
    return this.otpAttempt;
  }
  private get apiUrl(): string {
    return this.apiService.ConfigurationModel?.apiGateWayUrl || "";
  }
  // ===========
  // Auth Login
  // ===========
  login(credentials: { email: string; password: string }): Observable<any> {
    const body = {
      query: USER_LOGIN,
      variables: {
        user: {
          emailId: credentials.email,
          password: credentials.password,
          teantId: ""
        }
      }
    };

    return this.http.post(this.apiUrl, body).pipe(
      catchError((error) => {
        // this.toastService.error('Something went wrong', 'Error');
        return of(null);
      })
    );
  }
  forgotPassword(email: string): Observable<any> {
    const body = {
      query: FORGET_PASSWORD,
      variables: {
        user: {
          emailId: email,
          otpPurposeStatus: "ForgotPassword",
          matterId: "",
          verificationId: "Email",
          otp: ""
        }
      }
    };

    return this.http.post(this.apiUrl, body).pipe(
      catchError((error) => {
        this.toastService.error('Failed to process forgot password request', 'Error');
        return of(null);
      })
    );
  }
  // ===========
  // Auth OTP
  // ===========
  sendOtp(email: string, password?: string, otpPurposeStatus: string = "SignIn"): Observable<any> {
    const body = {
      query: SEND_OTP_FOR_VERIFICATION,
      variables: {
        user: {
          emailId: email,
          matterId: "",
          otp: "",
          otpPurposeStatus: otpPurposeStatus,
          password: password,
          userId: "",
          userName: email,
          verificationId: "Email"
        }
      }
    };
    return this.http.post(this.apiUrl, body).pipe(
      catchError((error) => {
        return throwError(() => new Error(error));
      })
    );
  }
  verifyOtp(email: string, otp: string, otpPurposeStatus: string = "SignIn"): Observable<any> {
    let query;
    let variables;

    // Choose the correct mutation based on the OTP purpose
    if (otpPurposeStatus === 'SignUp') {
      query = CHECK_OTP_FOR_VERIFICATION_FOR_SIGNUP?.loc?.source?.body;
      variables = {
        user: {
          emailId: email,
          otp: otp,
          matterId: '',
          otpPurposeStatus: otpPurposeStatus,
          password: '',
          userId: email,
          userName: email,
          verificationId: 'Email'
        }
      };
    } else { // Default to SignIn
      query = CHECK_OTP_FOR_VERIFICATION
      variables = {
        user: {
          emailId: email,
          otp: otp,
          matterId: '',
          otpPurposeStatus: otpPurposeStatus,
          password: '',
          userId: '',
          userName: email,
          verificationId: 'Email'
        }
      };
    }

    const body = {
      query: query,
      variables: variables,
    };
    return this.http.post(this.apiUrl, body).pipe(
      catchError((error) => {
        return throwError(() => new Error(error));
      })
    );
  }
  resendOtp(email: string, otpPurposeStatus?: string): Observable<any> {
    return this.sendOtp(email, '', otpPurposeStatus);
  }
  setNewPassword(data: any): Observable<any> {
    const body = {
      query: CHECK_FORGET_PASSWORD,
      variables: {
        user: {
          password: data.password,
          matterId: "",
          otp: "",
          verificationId: "",
          ...data,
        }
      }
    };

    return this.http.post(this.apiUrl, body).pipe(
      catchError((error) => {
        this.toastService.error('Failed to reset password');
        return of(null);
      })
    );
  }
  getUserForgotLoginDetails(inviteId: string): Observable<any> {
    const body = {
      query: USERS_FORGOT_LOGIN_DETAILS,
      variables: {
        inviteId: inviteId
      }
    };

    return this.http.post(this.apiUrl, body).pipe(
      catchError((error) => {
        this.toastService.error('Failed to fetch user details', 'Error');
        return of(null);
      })
    );
  }
  // =============
  // Auth Register
  // =============
  checkEmailExists(email: string): Observable<boolean> {
    const body = {
      query: CHECK_EMAIL_QUERY?.loc?.source?.body,
      variables: {
        id: email
      }
    };
    return this.http.post(this.apiUrl, body).pipe(
      map((result: any) => {
        // Return true if userById is not null, indicating the email exists
        return !!result.data.userById?.username;
      }),
      catchError(() => of(false)) // On error, assume email doesn't exist to not block user
    );
  }
  addFirmDetails(variables: any): Observable<any> {
    const body = {
      query: ADD_TENANT_MUTATION?.loc?.source?.body,
      variables
    };
    return this.http.post(this.apiUrl, body).pipe(
      catchError((error) => {
        console.log("Error", 'Failed to add tenant');
        return of(null);
      })
    );
  }

  startTrial(planId: number): Observable<any> {
    const body = {
      query: START_TRIAL_MUTATION?.loc?.source?.body,
      variables: {
        planId,
      },
    };
    return this.http.post(this.apiUrl, body).pipe(
      catchError((error) => {
        // console.log("Error", 'Failed to start trial');
        return of(null);
      })
    );
  }
  // =============
  // Auth SSO
  // =============
  async getTenantByEmail(emailId: string): Promise<any> {
    const encodedText = btoa("getListOfTenant");
    const response = await fetch(this.apiService.ConfigurationModel?.apiGateWayUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        tenantId: "",
        Authorization: 'Bearer ' + encodedText
      },
      body: JSON.stringify({
        query: Get_TENANT_BY_ID,
        variables: {
          id: emailId,
        },
      }),
    });
    const tenantResponse = await response.json();
    return tenantResponse?.data?.getTenantById?.tenant;
  }
  async getTenantByEmailWithAbort(emailId: string, signal: AbortSignal): Promise<any> {
    const encodedText = btoa("getListOfTenant");
    const response = await fetch(this.apiService.ConfigurationModel?.apiGateWayUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        tenantId: "",
        Authorization: 'Bearer ' + encodedText
      },
      body: JSON.stringify({
        query: Get_TENANT_BY_ID,
        variables: {
          id: emailId,
        },
      }),
      signal: signal // Add abort signal
    });
    const tenantResponse = await response.json();
    return tenantResponse?.data?.getTenantById?.tenant;
  }
  public getInviteById(id: string): Observable<any> {
    const body = {
      query: GET_INVITE_BY_ID,
      variables: {
        id: id
      }
    };

    return this.http.post(this.apiUrl, body).pipe(
      catchError((error) => {
        console.error('Failed to fetch invite details:', error);
        return of(null);
      })
    );
  }
  public addUserThroughInvite(userDetails: any): Observable<any> {
    const body = {
      query: `mutation addUserThroughInvite($user: UserModelInput!) {
        addUserThroughInvite(user: $user) {
          success
          message
        }
      }`,
      variables: {
        user: userDetails
      }
    };

    return this.http.post(this.apiUrl, body).pipe(
      catchError((error) => {
        console.error('Failed to add user through invite:', error);
        return of(null);
      })
    );
  }
  // ===========
  // Auth Logout
  // ===========
  logout(): void {
    // Show global loader
    this.logoutLoader.setLoggingOut(true);

    const isSSO = !this.currentUserService.isManualLogin();
    const activeMsalInstance = this.currentUserService.getActiveMsalInstance();

    // Broadcast logout to other tabs
    localStorage.setItem('logout-event', Date.now().toString());

    // Clear token first to allow navigation to login
    localStorage.removeItem('token');
    
    // Clear NgRx store - ensures tenant-scoped data is cleared
    this.store.dispatch(MatterActions.clearMatters());
    
    // Clear matter service data
    this.matterService.clearAllData();
    
    // Clear MSAL for SSO users
    // if (isSSO && activeMsalInstance) {
    //   try {
    //     const accounts = activeMsalInstance.getAllAccounts();
    //     accounts.forEach(account => {
    //       activeMsalInstance.logout({ account });
    //     });
    //   } catch (error) {
    //     console.warn('MSAL logout error:', error);
    //   }
    // }
    
    // Clear user service data
    this.currentUserService.clearUser();
    
    // Clear all browser storage
    localStorage.clear();
    sessionStorage.clear();
    
    // Navigate to login page
    this.router.navigate(['/login'], { replaceUrl: true }).then(() => {
      // Hide loader after navigation
      this.logoutLoader.setLoggingOut(false);
      this.apiService.setLoading(false);
    });
  }


  private clearLocalData(): void {
    // Clear NgRx store - ensures tenant-scoped data is cleared
    this.store.dispatch(MatterActions.clearMatters());
    // Clear matter service data
    this.matterService.clearAllData();
    // Clear user service data
    this.currentUserService.clearUser();
    // Clear ALL browser storage
    localStorage.clear();
    sessionStorage.clear();

    // Clear browser history and disable back navigation
    history.replaceState(null, '', '/login');
    // Hide loader after cleanup
    this.logoutLoader.setLoggingOut(false);
  }

  /**
   * Loads user profile from API and updates role in CurrentUserService
   * @param email User email to fetch profile for
   */
  private loadUserProfileAndRole(email: string): void {
    const body = {
      query: GET_USER_BY_ID?.loc?.source?.body,
      variables: { id: email }
    };
    
    this.http.post(this.apiUrl, body).pipe(
      catchError(() => of(null))
    ).subscribe((response: any) => {
      if (response?.data?.userById) {
        const userData = response.data.userById;
        // Update CurrentUserService with data from API, including role
        this.currentUserService.populateUserFromData(userData, email);
      }
    });
  }

  /**
  * Creates an S3 bucket for the specified environment
  * @param environment The environment for which to create the S3 bucket (e.g., "QA", "PROD")
  * @returns An Observable with the GraphQL response containing accessKeyID
  */
  createS3Bucket(environment: string | null): Observable<any> {
    const body = {
      query: CREATE_S3_BUCKET_MUTATION,
      variables: {
        environment: environment
      }
    };
    return this.http.post(this.apiUrl, body).pipe(
      catchError((error) => {
        console.error("Error creating S3 bucket:", error);
        return of(null);
      })
    );
  }

}