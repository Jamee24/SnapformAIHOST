import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  OnInit,
  ViewChild,
  ViewContainerRef,
} from '@angular/core';
import {
  MsalBroadcastService,
  MsalService,
} from '@azure/msal-angular';
import { Router } from '@angular/router';
import { ApiService } from '../services/apiService.service';
import { SurveyEventHandlerService } from '../../modules/matter/src/lib/services/survey-event-handler.service';
import {
  CREATE_TENANT_USERS_FETCH,
  UPDATE_TENANT_USERS_FETCH,
} from '../../modules/matter/src/lib/GraphQL/mutation';
import { CHECK_FOR_TENANT_USER } from '../../modules/matter/src/lib/GraphQL/queries';
import {
  TenantUserLogsEditUpsertInput,
  TenantUsersLogsUpsertInput,
} from '../../modules/models/matter';
import { AccountInfo, InteractionStatus } from '@azure/msal-browser';
import { HttpClient } from '@angular/common/http';
import { filter, Subject, takeUntil } from 'rxjs';
import {
  AuthStrategyService,
  AuthMode,
} from '../services/auth-strategy.service';
import { AuthService } from '../../modules/auth/src/lib/services/auth.service';
import { CurrentUserService } from '../services/current-user.service';
import { LogoutLoaderService } from '../services/logout-loader.service';

declare global {
  interface Window {
    RTCPeerConnection: any;
    mozRTCPeerConnection: RTCPeerConnection;
    webkitRTCPeerConnection: RTCPeerConnection;
  }
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})

/* sonar.ignore.start */
export class AppComponent implements OnInit, AfterViewInit {
  toast: any;
  title = 'kingprobate';
  @ViewChild('surveyComponentRef', { read: ViewContainerRef })
  surveyComponentRef!: ViewContainerRef;
  isFromRefresh: boolean = false;
  isLoading: boolean = false;
  downloading: boolean = true;
  isInitializing: boolean = true;
  isLoggingOut: boolean = false;
  tenantUsersLogsUpsertInput: TenantUsersLogsUpsertInput;
  tenantUsersLogsEditUpsertInput: TenantUserLogsEditUpsertInput;
  localIp = sessionStorage.getItem('LOCAL_IP');
  private readonly ipInfoUrl = 'https://ipinfo.io/?token=0aa8df1021ce71';
  private readonly _destroying$ = new Subject<void>();
  constructor(
    private readonly _msalService: MsalService,
    private readonly _apiService: ApiService,
    private readonly cdr: ChangeDetectorRef,
    private readonly router: Router,
    private readonly http: HttpClient,
    private readonly authStrategy: AuthStrategyService,
    private readonly msalBroadcastService: MsalBroadcastService,
    private readonly authService: AuthService,
    private readonly logoutLoader: LogoutLoaderService,
    private readonly currentUserService: CurrentUserService,
    private readonly surveyEventHandler: SurveyEventHandlerService
  ) {
    this.isFromRefresh = true;
    _msalService.initialize();
   this.tenantUsersLogsUpsertInput = new TenantUsersLogsUpsertInput();
    this.tenantUsersLogsEditUpsertInput = new TenantUserLogsEditUpsertInput();
  }
  ngOnInit(): void {
    this.isFromRefresh = true;
    this.handleAppInitializerAuthentication();
    this.setupMsalBroadcastAndAuthCheck();

    // Global listener for survey events from remote app
    window.addEventListener('surveyEvent', (event: Event) => {
      const customEvent = event as CustomEvent;
      console.log('Appcomp Survey event detail:', customEvent.detail);
    });

    document.addEventListener('surveyEvent', (event: Event) => {
     const customEvent = event as CustomEvent;
    });

    window.addEventListener('storage', (event) => {
      if (event.key === 'logout-event') {
        localStorage.clear();
        sessionStorage.clear();
        this.router.navigate(['/login']);
      }
    });
  }
  ngAfterViewInit(): void {
    this._apiService.loading.subscribe((res: any) => {
      // Don't show loader during initial app load
      if (this.isInitializing) {
        this.isLoading = false;
      } else {
        this.isLoading = res;
      }
      this.cdr.detectChanges();
    });
    this._apiService.downloading.subscribe((res: any) => {
      // Don't show loader during initial app load
      if (this.isInitializing) {
        this.downloading = false;
      } else {
        this.downloading = res;
      }
      this.cdr.detectChanges();
    });
    this.logoutLoader.isLoggingOut$.subscribe((res: boolean) => {
      this.isLoggingOut = res;
      this.cdr.detectChanges();
    });
  }

  // =============================================
  // Setup MSAL Broadcast and Authentication Check
  // =============================================
  /**
   * Sets up MSAL broadcast service monitoring and performs initial authentication check.
   * This handles ongoing MSAL interactions and ensures proper authentication state.
   * 
   * Flow:
   * 1. Subscribes to MSAL broadcast service for interaction status
   * 2. Filters for 'None' status (no ongoing MSAL interactions)
   * 3. Calls handleAuthenticationStatus() when interactions complete
   * 4. Performs initial authentication status check immediately
   */
  private setupMsalBroadcastAndAuthCheck(): void {
    // Subscribe to MSAL broadcast service
    this.msalBroadcastService.inProgress$
      .pipe(
        filter((status: InteractionStatus) => status === InteractionStatus.None),
        takeUntil(this._destroying$)
      )
      .subscribe(() => {
        this.handleAuthenticationStatus();
      });

    // Check authentication status
    this.handleAuthenticationStatus();
  }
  // =====================================
  // Handle APP_INITIALIZER Authentication
  // =====================================
  /**
   * Handles SSO authentication that was already processed by APP_INITIALIZER.
   * This function runs when the app loads and checks if MSAL has already
   * completed the SSO redirect flow before Angular routing started.
   * 
   * Flow:
   * 1. Gets the active MSAL instance from CurrentUserService
   * 2. Checks if there are authenticated Microsoft accounts
   * 3. Fetches complete user profile from userById API
   * 4. Populates CurrentUserService with all user data
   * 5. Navigates directly to /probate page
   */
  private handleAppInitializerAuthentication(): void {
    const msalInstance = this.currentUserService.getActiveMsalInstance();
    if (msalInstance) {
      const accounts = msalInstance.getAllAccounts();
      if (accounts.length > 0) {
        // Fetch complete user profile from API
        const emailId = accounts[0]?.username;
        if (emailId) {
          this.currentUserService.getUserProfile(emailId).subscribe({
            next: (response: any) => {
              if(response?.data?.userById.success) {
                const userData = response.data.userById;
                this.currentUserService.populateUserFromData(userData, emailId);
              } else {
                // this._apiService.setLoading(true);
                this.authService.logout();
              }
            },
            error: (error) => {
              console.error('Error fetching user profile:', error);
            }
          });
        }
        // Only redirect to matter if not on public pages or protected routes
        if (!window.location.pathname.includes('/help') && 
            !window.location.pathname.includes('/download') &&
            !window.location.pathname.includes('/admin') &&
            !window.location.pathname.includes('/guardianship')) {
          this.router.navigate(['/probate']);
        }
        return;
      }
    }
  }
  // ============================
  // Handle Authentication Status
  // ============================
  /**
   * Core authentication handler that determines user's current auth state and takes appropriate action.
   * This is the main decision-making function for routing authenticated and unauthenticated users.
   * 
   * Flow:
   * 1. Checks current URL and existing auth data (token, tenantId)
   * 2. Skips processing for special auth pages
   * 3. For authenticated users: syncs data and navigates to /probate
   * 4. For MSAL accounts without stored data: processes the account
   * 5. For unauthenticated users: allows public pages or redirects to login
   */

  private handleAuthenticationStatus() {
    const currentUrl = window.location.pathname + window.location.search;
    const existingToken = localStorage.getItem('token');
    const existingTenantId = localStorage.getItem('tenantId');
    const accounts = this.getMsalAccounts();

    if (this.shouldSkipAuthProcessing(currentUrl)) {
      this._apiService.setLoading(false);
      this.completeInitialization();
      return;
    }

    if (existingToken && existingTenantId) {
      this.handleAuthenticatedUser(currentUrl, accounts);
      return;
    }

    if (accounts.length > 0 && (!existingToken || !existingTenantId)) {
      this.checkAndSetActiveAccount();
      return;
    }

    if (this.isPublicPage(currentUrl)) {
      this._apiService.setLoading(false);
      this.completeInitialization();
      return;
    }

    if (this.shouldRedirectToLogin(existingToken, existingTenantId, accounts, currentUrl)) {
      this._apiService.setLoading(false);
      this.completeInitialization();
      this.router.navigate(['/login']);
      return;
    }

    this._apiService.setLoading(false);
    this.completeInitialization();
  }
  private getMsalAccounts() {
    const activeMsalInstance = this.currentUserService.getActiveMsalInstance();
    const msalInstance = activeMsalInstance || this._msalService.instance;
    return msalInstance.getAllAccounts();
  }
  private shouldSkipAuthProcessing(currentUrl: string): boolean {
    return (currentUrl.includes('/register') && currentUrl.includes('inviteId=')) ||
           (currentUrl.includes('/forgot-password') && currentUrl.includes('resetId='));
  }
  private completeInitialization(): void {
    // Mark initialization as complete after a delay to ensure all initial HTTP calls are done
    setTimeout(() => {
      this.isInitializing = false;
      this.cdr.detectChanges();
    }, 1000);
  }
  private handleAuthenticatedUser(currentUrl: string, accounts: any[]) {
    this.currentUserService.updateToken(localStorage.getItem('token')!, true);
    const authMode = this.authStrategy.getCurrentAuthMode();
    const emailId = localStorage.getItem('emailId');

    if (authMode === AuthMode.MANUAL && emailId) {
      this.handleManualAuthUser(currentUrl);
    } else if (authMode === AuthMode.SSO && accounts.length > 0) {
      this.handleSSOAuthUser(currentUrl, accounts);
    } else {
      this.handleFallbackAuth(currentUrl, accounts);
    }
  }
  private handleManualAuthUser(currentUrl: string) {
    this._apiService.setLoading(false);
    this.completeInitialization();
    if (this.shouldNavigateToProbate(currentUrl)) {
      this.router.navigate(['/probate']);
    }
  }
  private handleSSOAuthUser(currentUrl: string, accounts: any[]) {
    const emailId = accounts[0]?.username;
    if (emailId) {
      this.fetchUserProfile(emailId);
    }
    this._apiService.setLoading(false);
    this.completeInitialization();
    if (this.shouldNavigateToProbate(currentUrl)) {
      this.router.navigate(['/probate']);
    }
  }
  private handleFallbackAuth(currentUrl: string, accounts: any[]) {
    this._apiService.setLoading(false);
    this.completeInitialization();
    if (accounts.length > 0 && !currentUrl.includes('/probate')) {
      this.router.navigate(['/probate']);
    }
  }
  private fetchUserProfile(emailId: string) {
    this.currentUserService.getUserProfile(emailId).subscribe({
      next: (response: any) => {
        if (response?.data?.userById) {
          const userData = response.data.userById;
          this.currentUserService.populateUserFromData(userData, emailId);
        }
      },
      error: (error) => {
        console.error('Error fetching user profile:', error);
      }
    });
  }
  private shouldNavigateToProbate(currentUrl: string): boolean {
    return !currentUrl.includes('/probate') && 
           !currentUrl.includes('/admin') &&
           !currentUrl.includes('/guardianship') &&
           !currentUrl.includes('/help') && 
           !currentUrl.includes('/download');
  }
  private isPublicPage(currentUrl: string): boolean {
    return currentUrl.includes('/register') || 
           currentUrl.includes('/forgot-password') || 
           currentUrl.includes('/login') || 
           currentUrl.includes('/help') || 
           currentUrl.includes('/download');
  }
  private shouldRedirectToLogin(existingToken: string | null, existingTenantId: string | null, accounts: any[], currentUrl: string): boolean {
    return !existingToken && !existingTenantId && accounts.length === 0 && currentUrl === '/';
  }
  // ======================================
  // Process New SSO Account Setup
  // ======================================
  /**
   * Processes a new SSO user who has MSAL accounts but no stored authentication data.
   * This handles the complete setup flow for users who just completed SSO login.
   * 
   * Flow:
   * 1. Sets active MSAL account for token operations
   * 2. Acquires fresh access token from Microsoft
   * 3. Stores token in localStorage, API service, and CurrentUserService
   * 4. Fetches complete user profile from userById API
   * 5. Sets SSO auth mode and navigates to /probate
   * 6. Logs user activity for analytics
   */
  async checkAndSetActiveAccount() {
    const activeMsalInstance = this.currentUserService.getActiveMsalInstance();
    const msalInstance = activeMsalInstance || this._msalService.instance;
    const accounts = msalInstance.getAllAccounts();
    const currentUrl = window.location.pathname + window.location.search;

    // Don't process SSO accounts if user is on specific auth pages (but allow login page for SSO)
    if (
      currentUrl.includes('/forgot-password') ||
      currentUrl.includes('resetId=') ||
      currentUrl.includes('/register')
    ) {
      this._apiService.setLoading(false);
      return;
    }




    if (accounts.length > 0) {
      msalInstance.setActiveAccount(accounts[0]);

      // Get token from MSAL and store it
      try {
        // Always try to get a fresh token for API calls
        const tokenResponse = await msalInstance.acquireTokenSilent({
          scopes: ['openid', 'profile', 'User.Read', 'email'],
          account: accounts[0]
        });

        localStorage.setItem('token', tokenResponse.accessToken);
        localStorage.setItem('isTokenSet', 'true');
        this._apiService.ConfigurationModel.token = tokenResponse.accessToken;

        // Store token in CurrentUserService
        this.currentUserService.updateToken(tokenResponse.accessToken, true);
      } catch (tokenError) {
        console.warn('Failed to acquire MSAL token silently:', tokenError);
        const existingToken = localStorage.getItem('token');
        if (existingToken) {
          this._apiService.ConfigurationModel.token = existingToken;
        }
      }
      // Store minimal required data for immediate use
      if (accounts[0]?.tenantId) {
        localStorage.setItem('tenantIdNotNull', accounts[0]?.tenantId);
      }
      const currentToken = localStorage.getItem('token');
      if (currentToken) {
        this.authService.storeSSOTokenAndUserData(accounts[0], currentToken);
      } else {
        this.authService.setUserDataLocalSSO(accounts[0]);
      }

      // Fetch complete user profile from API
      const emailId = accounts[0]?.username;
      if (emailId) {
        this.currentUserService.getUserProfile(emailId).subscribe({
          next: (response: any) => {
            if (response?.data?.userById.success) {
              const userData = response.data.userById;
              this.currentUserService.populateUserFromData(userData, emailId);
            } else {
              // this._apiService.setLoading(true);
              this.authService.logout();
            }
          },
          error: (error) => {
            console.error('Error fetching user profile:', error);
          }
        });
      }

      // Add delay to ensure user data is fully processed before other operations
      setTimeout(() => {
        if (
          localStorage.getItem('token') != null &&
          this._apiService.ConfigurationModel
        ) {
          this._apiService.ConfigurationModel.token = localStorage
            .getItem('token')
            ?.toString();
        }
        this.authStrategy.setAuthMode(AuthMode.SSO);
        this.isFromRefresh = false;
        this._apiService.setLoading(false);
        this.completeInitialization();
        // Only redirect to matter if not on public pages or protected routes
        if (!window.location.pathname.includes('/help') && 
            !window.location.pathname.includes('/download') &&
            !window.location.pathname.includes('/admin') &&
            !window.location.pathname.includes('/guardianship')) {
          this.router.navigate(['/probate']);
        }
        this.checkForUserLogin(
          accounts[0]?.tenantId,
          accounts[0]?.username,
          accounts[0]
        );
      }, 200);
    } else {
      this.isFromRefresh = false;
      this._apiService.setLoading(false);
      this.completeInitialization();
    }
  }
  // This function checks if a user is logged in for a specific tenant
  async checkForUserLogin(
    tenantId: string,
    emailId: string,
    accountInfo: AccountInfo
  ) {

    if (!this._apiService.ConfigurationModel?.apiGateWayUrl) {
      return;
    }

    const response = await fetch(
      this._apiService.ConfigurationModel.apiGateWayUrl,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          tenantId: this._apiService.ConfigurationModel.tenantId || tenantId,
          Authorization:
            'Bearer ' + (this._apiService.ConfigurationModel.token || ''),
        },
        body: JSON.stringify({
          query: CHECK_FOR_TENANT_USER,
          variables: {
            emailId: emailId,
            tenantId: tenantId,
          },
        }),
      }
    );
    const rsponseBody = await response.json();
    if (rsponseBody.data.checkForTenantsUsersByEmail != null) {
      if (rsponseBody.data.checkForTenantsUsersByEmail) {
        this.createModelForEditUpsertInput(accountInfo);
        this.getBrowserInfoEdit();
        this.getTimeZoneEdit();
        this.getOSEdit();
        this.getIPAddressEdit();
      } else {
        this.createModelForUpsertInput(accountInfo);
        this.getBrowserInfo();
        this.getTimeZone();
        this.getOS();
        this.getIPAddress();
      }
    }
  }
  async createTenantUser() {
    await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        tenantId: this._apiService.ConfigurationModel.tenantId,
        Authorization: 'Bearer ' + this._apiService.ConfigurationModel.token,
      },
      body: JSON.stringify({
        query: CREATE_TENANT_USERS_FETCH,
        variables: {
          model: this.tenantUsersLogsUpsertInput,
        },
      }),
    });
  }
  async updateTenantUser() {
    await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        tenantId: this._apiService.ConfigurationModel.tenantId,
        Authorization: 'Bearer ' + this._apiService.ConfigurationModel.token,
      },
      body: JSON.stringify({
        query: UPDATE_TENANT_USERS_FETCH,
        variables: {
          model: this.tenantUsersLogsEditUpsertInput,
        },
      }),
    });
  }
  async createModelForUpsertInput(accountInfo: AccountInfo) {
    this.tenantUsersLogsUpsertInput = new TenantUsersLogsUpsertInput();
    this.tenantUsersLogsUpsertInput.loginEmail = accountInfo.username;
    this.tenantUsersLogsUpsertInput.loginUserName = accountInfo.name!;
    this.tenantUsersLogsUpsertInput.tenantId = accountInfo.tenantId;
    this.tenantUsersLogsUpsertInput.loginDate = new Date().toString();
    this.tenantUsersLogsUpsertInput.tenantName = '';
    localStorage.setItem('tenantIdNotNull', accountInfo.tenantId);
  }
  async createModelForEditUpsertInput(accountInfo: AccountInfo) {
    this.tenantUsersLogsEditUpsertInput = new TenantUserLogsEditUpsertInput();
    this.tenantUsersLogsEditUpsertInput.loginEmail = accountInfo.username;
    this.tenantUsersLogsEditUpsertInput.tenantName = '';
    this.tenantUsersLogsEditUpsertInput.loginUserName = accountInfo.name!;
    this.tenantUsersLogsEditUpsertInput.tenantId = accountInfo.tenantId;
    this.tenantUsersLogsEditUpsertInput.loginDate = new Date().toLocaleString();
    this.tenantUsersLogsEditUpsertInput.lastLoginDate =
      new Date().toLocaleString();
    localStorage.setItem('tenantIdNotNull', accountInfo.tenantId);
  }
  getIPAddress() {
    return new Promise((resolve, reject) => {
      this.http.get(this.ipInfoUrl).subscribe({
        next: (response: any) => {
          this.tenantUsersLogsUpsertInput.ipAddress = response.ip;
          this.tenantUsersLogsUpsertInput.location = '{ ' + response.loc + ' }';
          this.tenantUsersLogsUpsertInput.address =
            response.region +
            ' , ' +
            response.city +
            ' , ' +
            response.country +
            ' , ' +
            response.postal;
          this.createTenantUser();
          resolve(response);
        },
        error: (err) => {
          this.tenantUsersLogsUpsertInput.ipAddress = '';
          this.tenantUsersLogsUpsertInput.location = '';
          this.tenantUsersLogsUpsertInput.address = '';
          this.createTenantUser();
          reject(new Error(err));
        },
      });
    });
  }
  getOS() {
    let os = 'Unknown';
    const userAgent = navigator.userAgent;
    if (userAgent.indexOf('Win') !== -1) {
      os = 'Windows';
    } else if (userAgent.indexOf('Mac') !== -1) {
      os = 'MacOS';
    } else if (userAgent.indexOf('X11') !== -1) {
      os = 'UNIX';
    } else if (userAgent.indexOf('Linux') !== -1) {
      os = 'Linux';
    } else if (userAgent.indexOf('Android') !== -1) {
      os = 'Android';
    } else if (userAgent.indexOf('like Mac') !== -1) {
      os = 'iOS';
    }
    this.tenantUsersLogsUpsertInput.os = os;
  }
  getOSEdit() {
    let os = 'Unknown';
    const userAgent = navigator.userAgent;
    if (userAgent.indexOf('Win') !== -1) {
      os = 'Windows';
    } else if (userAgent.indexOf('Mac') !== -1) {
      os = 'MacOS';
    } else if (userAgent.indexOf('X11') !== -1) {
      os = 'UNIX';
    } else if (userAgent.indexOf('Linux') !== -1) {
      os = 'Linux';
    } else if (userAgent.indexOf('Android') !== -1) {
      os = 'Android';
    } else if (userAgent.indexOf('like Mac') !== -1) {
      os = 'iOS';
    }
    this.tenantUsersLogsEditUpsertInput.os = os;
  }
  getTimeZoneEdit() {
    const date = new Date();
    const timezone = date.getTimezoneOffset();
    this.tenantUsersLogsEditUpsertInput.timeZone = timezone.toString();
  }
  getTimeZone() {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    this.tenantUsersLogsUpsertInput.timeZone = timezone.toString();
  }
  getBrowserInfoEdit(): void {
    this.parseBrowserNameAndVersionEdit();
  }
  getBrowserInfo(): void {
    this.parseBrowserNameAndVersion();
  }
  parseBrowserNameAndVersion(): void {
    const userAgent = navigator.userAgent;
    let browserName = 'Unknown';
    let version = 'Unknown';

    if (userAgent.includes('Chrome')) {
      browserName = 'Google Chrome';
      version = userAgent.split('Chrome/')[1].split(' ')[0];
    } else if (userAgent.includes('Firefox')) {
      browserName = 'Mozilla Firefox';
      version = userAgent.split('Firefox/')[1];
    } else if (userAgent.includes('Safari')) {
      browserName = 'Safari';
      version = userAgent.split('Version/')[1].split(' ')[0];
    } else if (userAgent.includes('Edge')) {
      browserName = 'Microsoft Edge';
      version = userAgent.split('Edge/')[1];
    } else if (userAgent.includes('MSIE') || userAgent.includes('Trident')) {
      browserName = 'Internet Explorer';
      version = userAgent.split('MSIE ')[1].split(';')[0];
    }

    this.tenantUsersLogsUpsertInput.browser = browserName;
    this.tenantUsersLogsUpsertInput.browserVersion = version;
  }
  parseBrowserNameAndVersionEdit(): void {
    const userAgent = navigator.userAgent;
    let browserName = 'Unknown';
    let version = 'Unknown';

    if (userAgent.includes('Chrome')) {
      browserName = 'Google Chrome';
      version = userAgent.split('Chrome/')[1].split(' ')[0];
    } else if (userAgent.includes('Firefox')) {
      browserName = 'Mozilla Firefox';
      version = userAgent.split('Firefox/')[1];
    } else if (userAgent.includes('Safari')) {
      browserName = 'Safari';
      version = userAgent.split('Version/')[1].split(' ')[0];
    } else if (userAgent.includes('Edge')) {
      browserName = 'Microsoft Edge';
      version = userAgent.split('Edge/')[1];
    } else if (userAgent.includes('MSIE') || userAgent.includes('Trident')) {
      browserName = 'Internet Explorer';
      version = userAgent.split('MSIE ')[1].split(';')[0];
    }

    this.tenantUsersLogsEditUpsertInput.browser = browserName;
    this.tenantUsersLogsEditUpsertInput.browserVersion = version;
  }
  async getIPAddressEdit(): Promise<any> {
    return new Promise((resolve, reject) => {
      this.http.get(this.ipInfoUrl).subscribe({
        next: (response: any) => {
          this.tenantUsersLogsEditUpsertInput.ipAddress = response.ip;
          this.tenantUsersLogsEditUpsertInput.location =
            '{ ' + response.loc + ' }';
          this.tenantUsersLogsEditUpsertInput.address =
            response.region +
            ' , ' +
            response.city +
            ' , ' +
            response.country +
            ' , ' +
            response.postal;
          this.updateTenantUser();
          resolve(response);
        },
        error: (err) => {
          this.tenantUsersLogsEditUpsertInput.ipAddress = '';
          this.tenantUsersLogsEditUpsertInput.location = '';
          this.updateTenantUser();
          reject(new Error(err));
        },
      });
    });
  }
}
/* sonar.ignore.end */
