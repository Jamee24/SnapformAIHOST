import { Injectable, Injector, signal, computed, effect, runInInjectionContext } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map, takeUntil, distinctUntilChanged, debounceTime } from 'rxjs/operators';
import { GET_CURRENT_USER_PROFILE, GET_USER_SUBSCRIPTION } from 'modules/matter/src/lib/GraphQL/queries';
import { EDIT_PROFILE_MUTATION, CHANGE_PASSWORD } from 'modules/matter/src/lib/GraphQL/mutation';
import { HttpClient } from '@angular/common/http';
import { ApiService } from 'src/services/apiService.service';
import { PublicClientApplication } from '@azure/msal-browser';
import { SsoResult } from 'src/app/core/types/auth.types';
import { normalizeMsalError } from 'src/app/core/utils/auth.errors';
import { validateAuthorityUrl } from 'src/app/core/utils/auth.utils';

export interface CurrentUser {
  role: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  name?: string;
  status?: string;
  userEmail?: string;
  userAddress?: string;
  userCity?: string;
  userState?: string;
  userZipCode?: string;
  userPhoneNumber?: string;
  tenantName?: string;
  tenantAddress?: string;
  registrationNo?: string;

  userId?: string;
  token?: string;
  isTokenSet?: boolean;
  manualLogin?: boolean;
  tenantId?: string;
  clientId?: string;
  isTrialExpired?: boolean;
  trialEndDate?: string;
  trialDaysRemaining?: number;
  activeUserCount?: number;
  subscription?: any;
  isReadOnlyMode?: boolean;
  isMatterClosed?: boolean;
  tenantUsersLogsUpsertInput?: any;
  tenantUsersLogsEditUpsertInput?: any;
  userLogData?: any;
}
@Injectable({
  providedIn: 'root'
})
// Exclude a block of code
/* sonar.ignore.start */
export class CurrentUserService {
  private userSubject = new BehaviorSubject<CurrentUser>(this.loadUserFromStorage());
  private isProfileLoaded = false;
  public user$ = this.userSubject.asObservable();
  private activeMsalInstance: PublicClientApplication | null = null;

  // Signals
  public userSignal = signal<CurrentUser>(this.loadUserFromStorage());
  public loggedInNameSignal = computed(() => {
    const user = this.userSignal();
    if (user.name) {
      return user.name;
    }
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    if (user.firstName) {
      return user.firstName;
    }
    return '';
  });

  constructor(
    private readonly http: HttpClient,
    private readonly apiService: ApiService,
    private readonly injector: Injector,
  ) {

  }

  private loadUserFromStorage(): CurrentUser {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        return parsed;
      } catch {
        // Fall back to individual items
      }
    }

    const fallbackUser = {
      role: localStorage.getItem('role') || '',
      email: localStorage.getItem('emailId') || '',
      status: localStorage.getItem('status') || '',
      name: localStorage.getItem('userName') || '',
      tenantId: localStorage.getItem('tenantId') || '',
      firstName: localStorage.getItem('firstName') || '',
      lastName: localStorage.getItem('lastName') || '',
      userEmail: localStorage.getItem('emailId') || '',
      userAddress: localStorage.getItem('userAddress') || '',
      userCity: localStorage.getItem('userCity') || '',
      userState: localStorage.getItem('userState') || '',
      userZipCode: localStorage.getItem('userZipCode') || '',
      userPhoneNumber: localStorage.getItem('userPhoneNumber') || '',
      tenantName: localStorage.getItem('tenantName') || '',
      tenantAddress: localStorage.getItem('tenantAddress') || '',
      registrationNo: localStorage.getItem('registrationNo') || '',
      userId: localStorage.getItem('userId') || '',
      token: localStorage.getItem('token') || '',
      isTokenSet: localStorage.getItem('isTokenSet') === 'true',
      manualLogin: localStorage.getItem('manualLogin') === 'true',
      isTrialExpired: localStorage.getItem('isTrialExpired') === 'true',
      trialEndDate: localStorage.getItem('trialEndDate') || '',
      trialDaysRemaining: parseInt(localStorage.getItem('trialDaysRemaining') || '0'),
      activeUserCount: parseInt(localStorage.getItem('activeUserCount') || '0'),
      subscription: localStorage.getItem('subscription') ? JSON.parse(localStorage.getItem('subscription')!) : null,
      isReadOnlyMode: localStorage.getItem('isReadOnlyMode') === 'true',
      tenantUsersLogsUpsertInput: localStorage.getItem('tenantUsersLogsUpsertInput') ? JSON.parse(localStorage.getItem('tenantUsersLogsUpsertInput')!) : null,
      tenantUsersLogsEditUpsertInput: localStorage.getItem('tenantUsersLogsEditUpsertInput') ? JSON.parse(localStorage.getItem('tenantUsersLogsEditUpsertInput')!) : null,
      userLogData: localStorage.getItem('userLogData') ? JSON.parse(localStorage.getItem('userLogData')!) : null
    };
    return fallbackUser;
  }

  private syncToLocalStorage(user: CurrentUser): void {
    localStorage.setItem('currentUser', JSON.stringify(user));

    if (user.role) localStorage.setItem('role', user.role);
    if (user.email) localStorage.setItem('emailId', user.email);
    if (user.status) localStorage.setItem('status', user.status);
    if (user.firstName) localStorage.setItem('firstName', user.firstName);
    if (user.lastName) localStorage.setItem('lastName', user.lastName);
    if (user.name) {
      localStorage.setItem('userName', user.name);
      localStorage.setItem('loggedInName', user.name);
    }
    if (user.userAddress) localStorage.setItem('userAddress', user.userAddress);
    if (user.userCity) localStorage.setItem('userCity', user.userCity);
    if (user.userState) localStorage.setItem('userState', user.userState);
    if (user.userZipCode) localStorage.setItem('userZipCode', user.userZipCode);
    if (user.userPhoneNumber) localStorage.setItem('userPhoneNumber', user.userPhoneNumber);
    if (user.tenantId) localStorage.setItem('tenantId', user.tenantId);
    if (user.tenantName) localStorage.setItem('tenantName', user.tenantName);
    if (user.tenantAddress) localStorage.setItem('tenantAddress', user.tenantAddress);
    if (user.registrationNo) localStorage.setItem('registrationNo', user.registrationNo);
    if (user.userId) localStorage.setItem('userId', user.userId);
    if (user.token) localStorage.setItem('token', user.token);
    if (user.isTokenSet !== undefined) localStorage.setItem('isTokenSet', user.isTokenSet.toString());
    if (user.manualLogin !== undefined) localStorage.setItem('manualLogin', user.manualLogin.toString());
    if (user.isTrialExpired !== undefined) localStorage.setItem('isTrialExpired', user.isTrialExpired.toString());
    if (user.trialEndDate) localStorage.setItem('trialEndDate', user.trialEndDate);
    if (user.trialDaysRemaining !== undefined) localStorage.setItem('trialDaysRemaining', user.trialDaysRemaining.toString());
    if (user.activeUserCount !== undefined) localStorage.setItem('activeUserCount', user.activeUserCount.toString());
    if (user.subscription !== undefined) localStorage.setItem('subscription', JSON.stringify(user.subscription));
    if (user.isReadOnlyMode !== undefined) localStorage.setItem('isReadOnlyMode', user.isReadOnlyMode.toString());
    if (user.isMatterClosed !== undefined) localStorage.setItem('isMatterClosed', user.isMatterClosed.toString());
    if (user.tenantUsersLogsUpsertInput !== undefined) localStorage.setItem('tenantUsersLogsUpsertInput', JSON.stringify(user.tenantUsersLogsUpsertInput));
    if (user.tenantUsersLogsEditUpsertInput !== undefined) localStorage.setItem('tenantUsersLogsEditUpsertInput', JSON.stringify(user.tenantUsersLogsEditUpsertInput));
    if (user.userLogData !== undefined) localStorage.setItem('userLogData', JSON.stringify(user.userLogData));
  }

  get currentUser(): CurrentUser {
    return this.userSubject.value;
  }

  set currentUser(updates: Partial<CurrentUser>) {
    this.updateUser(updates);
  }

  get loggedInName(): string {
    const user = this.userSubject.value;
    if (user.name) {
      return user.name;
    }
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    if (user.firstName) {
      return user.firstName;
    }
    return localStorage.getItem('loggedInName') || '';
  }

  set loggedInName(name: string) {
    this.updateUser({ name });
  }

  /** Updates user data in both service state and localStorage */
  private updateUser(updates: Partial<CurrentUser>): void {
    const currentUser = this.userSubject.value;
    const updatedUser = { ...currentUser, ...updates };
    this.syncToLocalStorage(updatedUser);
    this.userSubject.next(updatedUser);
    this.userSignal.set(updatedUser);
  }

  /** Gets user property with fallback to localStorage if service value is empty */
  getProperty<K extends keyof CurrentUser>(key: K): CurrentUser[K] {
    const serviceValue = this.userSubject.value[key];
    if (serviceValue !== undefined && serviceValue !== '') return serviceValue;

    const localStorageKey = this.getLocalStorageKey(key);
    const localValue = localStorage.getItem(localStorageKey);

    if (key === 'isTokenSet' || key === 'manualLogin' || key === 'isTrialExpired' || key === 'isReadOnlyMode' || key === 'isMatterClosed') {
      return (localValue === 'true') as CurrentUser[K];
    }

    if (key === 'trialDaysRemaining' || key === 'activeUserCount') {
      return (parseInt(localValue || '0')) as CurrentUser[K];
    }
    
    if (key === 'tenantUsersLogsUpsertInput' || key === 'tenantUsersLogsEditUpsertInput' || key === 'subscription' || key === 'userLogData') {
      return (localValue ? JSON.parse(localValue) : null) as CurrentUser[K];
    }

    return (localValue || '') as CurrentUser[K];
  }

  /** Sets a single user property and syncs to localStorage */
  setProperty<K extends keyof CurrentUser>(key: K, value: CurrentUser[K]): void {
    this.updateUser({ [key]: value } as Partial<CurrentUser>);
  }

  /** Maps service property names to localStorage keys for backward compatibility */
  private getLocalStorageKey(key: keyof CurrentUser): string {
    const keyMap: Record<string, string> = {
      email: 'emailId',
      name: 'userName',
      userEmail: 'emailId'
    };
    return keyMap[key as string] || key as string;
  }

  /** Loads complete user profile from API for manual login users */
  loadCurrentUserProfile(): void {
    const emailId = localStorage.getItem('emailId');

    if (!this.getProperty('manualLogin')) {
      return;
    }

    if (!emailId) return;

    this.getUserProfile(emailId).subscribe({
      next: (response: any) => {
        if (response?.data?.userById) {
          if (response.data.userById.success) {
            const userData = response.data.userById;
            this.populateUserFromData(userData, emailId);
          } else {
            this.apiService.setLoading(true);
            this.logoutUser();
          }
        }
      },
      error: () => {
        // Handle error silently
      }
    });
  }

  /** Populates user data from Microsoft SSO API response */
  populateUserFromMicrosoftSSO(microsoftUserData: any): void {
    if (!microsoftUserData) {
      return;
    }

    if (!microsoftUserData.firstName && !microsoftUserData.lastName && microsoftUserData.name) {
      const nameParts = microsoftUserData.name.split(' ');
      microsoftUserData.firstName = nameParts[0] || '';
      microsoftUserData.lastName = nameParts.slice(1).join(' ') || '';
    }

    microsoftUserData.manualLogin = false;

    const emailId = microsoftUserData.userEmail || microsoftUserData.email;
    this.populateUserFromData(microsoftUserData, emailId);
  }

  /** Common method to populate user data from any source */
  public populateUserFromData(userData: any, emailId: string): void {
    if (!userData) {
      return;
    }

    // Handle case where API returns full name in firstName field
    let firstName = userData.firstName || '';
    let lastName = userData.lastName || '';
    let fullName = '';

    if (firstName && !lastName && firstName.includes(' ')) {
      // Split firstName if it contains full name
      const nameParts = firstName.split(' ');
      firstName = nameParts[0] || '';
      lastName = nameParts.slice(1).join(' ') || '';
      fullName = `${firstName} ${lastName}`.trim();
    } else if (firstName && lastName) {
      fullName = `${firstName} ${lastName}`.trim();
    } else if (firstName) {
      fullName = firstName;
    } else {
      fullName = userData.name || '';
    }

    const updatedUser: CurrentUser = {
      ...this.userSubject.value,
      firstName: firstName,
      lastName: lastName,
      name: fullName,
      email: userData.userEmail || emailId,
      status: userData.status || '',
      userEmail: userData.userEmail || emailId,
      userAddress: userData.userAddress || '',
      userCity: userData.userCity || '',
      userState: userData.userState || '',
      userZipCode: userData.userZipCode || '',
      userPhoneNumber: userData.userPhoneNumber || '',
      tenantId: userData.tenantId || localStorage.getItem('tenantId') || '',
      tenantName: userData.tenantName || localStorage.getItem('tenantName') || '',
      tenantAddress: userData.tenantAddress || localStorage.getItem('tenantAddress') || '',
      userId: userData.userId || localStorage.getItem('userId') || '',
      role: userData.role || '',
      registrationNo: userData.registrationNo || '',
      manualLogin: userData.manualLogin !== undefined ? userData.manualLogin : this.userSubject.value.manualLogin
    };

    if (fullName) {
      localStorage.setItem('loggedInName', fullName);
      localStorage.setItem('userName', fullName);
    }

    this.syncToLocalStorage(updatedUser);
    this.userSubject.next(updatedUser);
    this.userSignal.set(updatedUser);
    this.isProfileLoaded = true;

    setTimeout(() => {
      const reloadedUser = this.loadUserFromStorage();
      this.userSubject.next(reloadedUser);
      this.userSignal.set(reloadedUser);
    }, 100);
  }

  /** Updates multiple user properties at once */
  updateUserProfile(updates: Partial<CurrentUser>): void {
    const currentUser = this.userSubject.value;

    const filteredUpdates: any = {};
    Object.keys(updates).forEach(key => {
      const value = updates[key as keyof CurrentUser];
      if (value !== '' && value !== undefined && value !== null) {
        filteredUpdates[key] = value;
      } else if (typeof value === 'boolean') {
        filteredUpdates[key] = value;
      }
    });

    const updatedUser = { ...currentUser, ...filteredUpdates };
    this.syncToLocalStorage(updatedUser);
    this.userSubject.next(updatedUser);
    this.userSignal.set(updatedUser);
  }

  // Legacy methods for backward compatibility
  /** Updates user role */
  updateRole(newRole: string): void {
    this.setProperty('role', newRole);
  }

  /** Updates user email */
  updateEmail(newEmail: string): void {
    this.setProperty('email', newEmail);
  }

  /** Updates user name */
  updateName(newName: string): void {
    this.setProperty('name', newName);
  }

  /** Returns current user object */
  getCurrentUser(): CurrentUser {
    return this.currentUser;
  }

  /** Returns current user role */
  getCurrentRole(): string {
    return (this.getProperty('role') || '').toLowerCase();
  }

  /** Updates authentication token and its validity status */
  updateToken(token: string, isTokenSet: boolean = true): void {
    this.updateUser({ token, isTokenSet });
  }

  /** Sets whether user logged in manually (vs SSO) */
  updateManualLogin(manualLogin: boolean): void {
    this.setProperty('manualLogin', manualLogin);
  }

  /** Returns current authentication token */
  getToken(): string {
    return this.getProperty('token') || '';
  }

  /** Checks if authentication token is valid */
  isTokenValid(): boolean {
    return this.getProperty('isTokenSet') || false;
  }

  /** Checks if user logged in manually (not SSO) */
  isManualLogin(): boolean {
    return this.getProperty('manualLogin') || false;
  }

  /** Returns complete user profile */
  getFullUserProfile(): CurrentUser {
    return this.currentUser;
  }

  /** Clears all user data and MSAL instance on logout */
  clearUser(): void {
    const emptyUser: CurrentUser = {
      role: '',
      email: '',
      name: '',
      status: '',
      firstName: '',
      lastName: '',
      userEmail: '',
      userAddress: '',
      userCity: '',
      userState: '',
      userZipCode: '',
      userPhoneNumber: '',
      tenantName: '',
      tenantAddress: '',
      registrationNo: '',
      userId: '',
      token: '',
      isTokenSet: false,
      manualLogin: false,
      tenantId: '',
      clientId: '',
      isTrialExpired: false,
      trialEndDate: '',
      trialDaysRemaining: 0,
      activeUserCount: 0,
      subscription: null,
      isReadOnlyMode: false,
      tenantUsersLogsUpsertInput: null,
      tenantUsersLogsEditUpsertInput: null,
      userLogData: null
    };

    this.userSubject.next(emptyUser);
    this.userSignal.set(emptyUser);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('dismissedBanners');
    localStorage.removeItem('adminReadOnlyMode');
    localStorage.removeItem('modalShown');
    this.isProfileLoaded = false;
    this.activeMsalInstance = null;
    localStorage.removeItem('msalConfig');

    import('../app/shared/components/notification-banner/notification-banner.service').then(({ NotificationService }) => {
      const notificationService = this.injector.get(NotificationService);
      notificationService.hide();
    });
  }

  /** Logout user by dynamically injecting AuthService to avoid circular dependency */
  private logoutUser(): void {
    // Use dynamic import and injector to avoid circular dependency
    import('../../modules/auth/src/lib/services/auth.service').then(({ AuthService }) => {
      const authService = this.injector.get(AuthService);
      authService.logout();
    }).catch((error) => {
      console.error('Failed to import AuthService for logout:', error);
      // Fallback: navigate to login manually
      this.clearUser();
      window.location.href = '/login';
    });
  }

  // =======================================
  // MSAL Instance Management
  // =======================================
  /** Creates and configures MSAL instance for tenant-specific SSO authentication */
  setTenantAuthConfig(config: { clientId: string; authority: string; redirectUri: string }): void {
    const redirectUri = window.location.origin;

    this.activeMsalInstance = new PublicClientApplication({
      auth: {
        clientId: config.clientId,
        authority: config.authority,
        redirectUri: redirectUri,
        postLogoutRedirectUri: `${window.location.origin}/login`,
        navigateToLoginRequestUrl: false
      },
      cache: {
        cacheLocation: 'localStorage',
        storeAuthStateInCookie: false,
      }
    });

    const correctedConfig = { ...config, redirectUri };
    localStorage.setItem('msalConfig', JSON.stringify(correctedConfig));
  }
  // Login SSO
  /** Initiates Microsoft SSO login redirect flow */
  async initRedirectFlow(email: string): Promise<SsoResult> {
    if (!this.activeMsalInstance) {
      return {
        ok: false,
        code: 'MSAL_NOT_CONFIGURED',
        reason: 'msal_instance_missing',
        message: 'MSAL instance not configured.'
      };
    }

    try {
      await this.activeMsalInstance.initialize();
      const authority = this.activeMsalInstance.getConfiguration().auth.authority;

      // 1) Validate authority BEFORE redirect
      const v = await validateAuthorityUrl(authority);
      if (!('ok' in v) || !v.ok) {
        return v; // already a structured SsoErr
      }

      // 2) Try starting the redirect
      await this.activeMsalInstance.loginRedirect({
        scopes: ['openid', 'profile', 'User.Read', 'email'],
        loginHint: email
      });

      // If no throw, redirect navigation has been initiated
      return { ok: true, action: 'redirect_initiated', authority };

    } catch (e: any) {
      return normalizeMsalError(e);
    }
  }


  // SSO Signup
  /** Initiates Microsoft SSO Signup redirect flow */
  async validateSsoAuthority(
    authority: string
  ): Promise<{ ok: boolean; message?: string; reason?: string; code?: string; raw?: any }> {
    try {
      const r = await fetch(`${authority}/v2.0/.well-known/openid-configuration`, { method: 'GET' });

      if (!r.ok) {
        // Try to make the response human-friendly
        const contentType = r.headers.get('content-type') || '';
        let body: any = null;

        try {
          if (contentType.includes('application/json')) {
            body = await r.json();
          } else {
            const text = await r.text();
            // Some tenants return JSON with wrong content-type; try parse anyway
            try { body = JSON.parse(text); } catch { body = { error_description: text }; }
          }
        } catch {
          // ignore parse error; fall through with null body
        }

        // Extract AADSTS code if present
        const desc: string = body?.error_description || '';
        const codeMatch = /\bAADSTS(\d{5})\b/.exec(desc);
        const code = codeMatch ? `AADSTS${codeMatch[1]}` : undefined;

        // Map to friendly reason
        const reason =
          body?.error ||
          (code === 'AADSTS90002' ? 'invalid_tenant' :
            code === 'AADSTS700016' ? 'invalid_client' :
              code === 'AADSTS50011' ? 'redirect_uri_mismatch' :
                'authority_unreachable');

        // Friendly text map
        const map: Record<string, string> = {
          invalid_tenant: 'The specified Microsoft tenant was not found. Please verify the Tenant ID.',
          invalid_client: 'The Client ID or app registration is not valid for this tenant.',
          redirect_uri_mismatch: 'Redirect URI does not match your Azure app registration.',
          authority_unreachable: 'Microsoft tenant is not reachable. Please check the Tenant ID.'
        };

        const message = map[reason] || 'Unable to reach Microsoft login.';
        return { ok: false, reason, message, code, raw: body ?? null };
      }

      const meta = await r.json();
      if (!meta?.authorization_endpoint || !meta?.issuer) {
        return { ok: false, reason: 'invalid_tenant', message: 'Invalid Microsoft tenant (missing endpoints).' };
      }
      return { ok: true };
    } catch (e: any) {
      return {
        ok: false,
        reason: 'network_error',
        message: 'Unable to connect to Microsoft login service. Check your connection.',
        raw: e
      };
    }
  }
  async startMsalRedirect(email: string): Promise<{ ok: boolean; message?: string; reason?: string; raw?: any; }> {
    if (!this.activeMsalInstance) {
      return { ok: false, reason: 'msal_instance_missing', message: 'MSAL instance not configured.' };
    }

    try {
      await this.activeMsalInstance.initialize();

      // Optional: sanity—ensure authority was set earlier
      const authority = this.activeMsalInstance.getConfiguration()?.auth?.authority;
      if (!authority) {
        return { ok: false, reason: 'authority_missing', message: 'Authority was not set.' };
      }

      await this.activeMsalInstance.loginRedirect({
        scopes: ['openid', 'profile', 'User.Read', 'email'],
        loginHint: email
      });

      // If no throw, the browser is navigating away now.
      return { ok: true };
    } catch (e: any) {
      return this.normalizeMsalError(e);
    }
  }
  private normalizeMsalError(e: any): { ok: false; reason: string; message: string; raw: any } {
    // Try to pull a canonical code
    const match = /\bAADSTS(\d{5})\b/.exec(e?.message || e?.error_description || '');
    const code = match ? `AADSTS${match[1]}` : (e?.errorCode || e?.error || 'MSAL_ERROR');

    // Reason mapping
    const reason =
      e?.error ||
      (code === 'AADSTS90002' ? 'invalid_tenant' :
        code === 'AADSTS700016' ? 'invalid_client' :
          code === 'AADSTS50011' ? 'redirect_uri_mismatch' :
            code === 'AADSTS65001' ? 'consent_required' :
              'msal_error');

    // Friendly text
    const map: Record<string, string> = {
      invalid_tenant: 'Tenant not found. Please verify the Tenant ID.',
      invalid_client: 'Client ID/app registration is not valid for this tenant.',
      redirect_uri_mismatch: 'Redirect URI does not match your Azure app registration.',
      consent_required: 'Admin consent is required in your tenant for this application.',
      msal_error: 'Unable to start Microsoft login. Please try again.'
    };

    const message = e?.error_description || e?.message || map[reason] || map['msal_error'];
    return { ok: false as const, reason, message, raw: e };
  }


  /** Handles Microsoft SSO redirect callback and extracts authentication result */
  async completeRedirect(): Promise<any> {
    if (!this.activeMsalInstance) {
      const storedConfig = localStorage.getItem('msalConfig');
      if (storedConfig) {
        const config = JSON.parse(storedConfig);
        this.activeMsalInstance = new PublicClientApplication({
          auth: {
            clientId: config.clientId,
            authority: config.authority,
            redirectUri: window.location.origin,
            postLogoutRedirectUri: `${window.location.origin}/login`,
            navigateToLoginRequestUrl: false
          },
          cache: {
            cacheLocation: 'localStorage',
            storeAuthStateInCookie: false,
          }
        });
      }
    }

    if (!this.activeMsalInstance) return null;

    await this.activeMsalInstance.initialize();
    const result = await this.activeMsalInstance.handleRedirectPromise();

    if (!result) {
      const accounts = this.activeMsalInstance.getAllAccounts();
      if (accounts.length > 0) {
        try {
          const tokenResponse = await this.activeMsalInstance.acquireTokenSilent({
            scopes: ['openid', 'profile', 'User.Read', 'email'],
            account: accounts[0]
          });
          return { account: accounts[0], accessToken: tokenResponse.accessToken };
        } catch (error) {
          // Silent token acquisition failed
        }
      }
    }

    return result;
  }
  /** Call this method with Microsoft user data after SSO authentication */
  handleMicrosoftSSOSuccess(microsoftUserData: any): void {
    this.populateUserFromMicrosoftSSO(microsoftUserData);
  }
  /** Returns the active MSAL instance for SSO operations */
  getActiveMsalInstance(): PublicClientApplication | null {
    return this.activeMsalInstance;
  }
  /** Checks if MSAL instance is available */
  hasActiveMsalInstance(): boolean {
    return this.activeMsalInstance !== null;
  }
  /** APP_INITIALIZER factory - handles SSO redirect before Angular routing */
  static initializeApp(currentUserService: CurrentUserService): () => Promise<void> {
    return async () => {
      const urlParams = window.location.hash + window.location.search;
      const isCallback = urlParams.includes('code=') || urlParams.includes('id_token=') || urlParams.includes('access_token=') || urlParams.includes('error=');

      if (isCallback) {
        await currentUserService.completeRedirect();
      }
    };
  }
  // =======================================
  // API Methods
  // =======================================
  /** Fetches user profile data from API by email */
  getUserProfile(email: string): Observable<any> {
    const URL = this.apiService.ConfigurationModel?.apiGateWayUrl || "";
    const body = {
      query: GET_CURRENT_USER_PROFILE?.loc?.source?.body,
      variables: { id: email }
    };
    return this.http.post(URL, body).pipe(
      catchError(() => of(null))
    );
  }
  /** Saves user profile changes to API */
  saveUserProfile(profileModel: any): Observable<any> {
    const URL = this.apiService.ConfigurationModel?.apiGateWayUrl || "";
    const body = {
      query: EDIT_PROFILE_MUTATION?.loc?.source?.body,
      variables: { profileModel }
    };
    return this.http.post(URL, body).pipe(
      catchError(() => of(null))
    );
  }
  /** Changes user password via API */
  changePassword(profileModel: any): Observable<any> {
    const URL = this.apiService.ConfigurationModel?.apiGateWayUrl || "";
    const body = {
      query: CHANGE_PASSWORD?.loc?.source?.body,
      variables: { profileModel }
    };
    return this.http.post(URL, body).pipe(
      catchError(() => of(null))
    );
  }
  // ======================
  // Gets user subscription
  // ======================
  /** Gets user subscription status and shows appropriate banner based on role */
  public getUserSubscription(): Observable<any> {
    const URL = this.apiService.ConfigurationModel?.apiGateWayUrl || "";
    const body = {
      query: GET_USER_SUBSCRIPTION?.loc?.source?.body
    };
    return this.http.post(URL, body).pipe(
      map((response: any) => {
        if (response?.data?.getSubscription) {
          this.handleSubscriptionResponse(response.data.getSubscription);
        }
        return response;
      }),
      catchError(() => of(null))
    );
  }
  /** Handles subscription response and shows appropriate banner based on role */
  private handleSubscriptionResponse(subscription: any): void {
    const currentRole = this.getCurrentRole().toLowerCase();

    if (currentRole !== 'admin' && currentRole !== 'user') {
      return; // Only show to Admin and User roles
    }

    setTimeout(() => {
      import('../app/shared/components/notification-banner/notification-banner.service').then(({ NotificationService }) => {
        if (!subscription.success || !subscription.item) {
          return;
        }


        const item = subscription.item;
        const daysRemaining = item.trialEndDate ? this.calculateDaysRemainingInOhio(item.trialEndDate) : 0;
        const isActuallyExpired = item.isTrialExpired || (item.trialEndDate && daysRemaining <= 0);

        // Update CurrentUser with trial data
        this.updateUser({
          isTrialExpired: isActuallyExpired,
          trialEndDate: item.trialEndDate,
          trialDaysRemaining: daysRemaining,
          activeUserCount: item.activeUserCount,
          subscription: item
        });

        if (item.planId > 1) {
          return; // No banner for paid plans
        }

        const notificationService = this.injector.get(NotificationService);

        if (isActuallyExpired) {
          const expiredDate = this.formatDateInOhioTimezone(new Date(item.trialEndDate));

          if (currentRole === 'admin') {
            // Check if admin chose read-only mode
            const isReadOnlyMode = localStorage.getItem('adminReadOnlyMode') === 'true';

            // Check if banner was dismissed
            const dismissedBanners = localStorage.getItem('dismissedBanners');
            const isDismissed = dismissedBanners && JSON.parse(dismissedBanners).includes('trial-expired-admin');

            if (!isReadOnlyMode && !isDismissed) {
              // Show modal for Admin users who haven't chosen read-only mode or dismissed banner
              this.showTrialExpiredModal(expiredDate);
            }

            // Always show banner for expired admin
            notificationService.show({
              type: 'danger',
              icon: 'danger-white',
              heading: 'Trial Expired',
              message: `Your trial expired on <b>${expiredDate}</b>. Upgrade to restore full access.`,
              showUpgrade: true,
              visible: true,
              dismissKey: `trial-expired-admin`
            });
          } else if (currentRole === 'user') {
            // User expired banner without buttons
            notificationService.show({
              type: 'danger',
              icon: 'danger-white',
              heading: 'Trial Expired',
              message: `Your trial expired on <b>${expiredDate}</b>. You're now in read-only mode, contact your admin for full access.`,
              showUpgrade: false,
              showClose: false,
              visible: true,
              dismissKey: `trial-expired-user`
            });
          }
        } else if (item.trialEndDate && currentRole === 'admin') {
          // Only show day-based banners to Admin users
          if (daysRemaining >= 4 && daysRemaining <= 9) {
            // Light Danger Banner - 9-4 days remaining
            const expireDate = this.formatDateInOhioTimezone(new Date(item.trialEndDate));
            notificationService.show({
              type: 'light-danger',
              icon: 'speaker',
              heading: `Expiring in ${daysRemaining} Days`,
              message: `Your trial will expire on <b>${expireDate}</b>. Upgrade now to continue enjoying uninterrupted access.`,
              showUpgrade: true,
              visible: true,
              dismissKey: `trial-light-danger-${daysRemaining}`
            });
          } else if (daysRemaining >= 1 && daysRemaining <= 3) {
            // Danger Banner - 3-1 days remaining
            const expireDate = this.formatDateInOhioTimezone(new Date(item.trialEndDate));
            notificationService.show({
              type: 'danger',
              icon: 'speaker',
              heading: `Expiring in ${daysRemaining} Days`,
              message: `Your trial will expire on <b>${expireDate}</b>. Upgrade now to continue enjoying uninterrupted access.`,
              showUpgrade: true,
              visible: true,
              dismissKey: `trial-danger-${daysRemaining}`
            });
          }
        }
      });
    }, 100);
  }
  /** Calculates days remaining until trial end in Ohio timezone */
  private calculateDaysRemainingInOhio(trialEndDate: string): number {
    const endDate = new Date(trialEndDate);
    const nowInOhio = new Date().toLocaleString("en-US", { timeZone: "America/New_York" });
    const todayInOhio = new Date(nowInOhio);

    // Set to start of day for accurate day calculation
    todayInOhio.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);

    const diffTime = endDate.getTime() - todayInOhio.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
  /** Formats date in Ohio timezone (July 2, 2025) */
  private formatDateInOhioTimezone(date: Date): string {
    return date.toLocaleDateString("en-US", {
      timeZone: "America/New_York",
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  }
  /** Shows trial expired modal for Admin users on every login */
  private showTrialExpiredModal(expiredDate: string): void {
    // Prevent multiple modals
    if (localStorage.getItem('modalShown') === 'true') {
      return;
    }

    localStorage.setItem('modalShown', 'true');
    localStorage.setItem('showTrialExpiredModal', JSON.stringify({ expiredDate }));

    // Dispatch custom event to notify components
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('showTrialExpiredModal', {
        detail: { expiredDate }
      }));
    }, 500);
  }

  /** Sets read-only mode when user chooses to continue */
  public setReadOnlyMode(): void {
    this.setProperty('isReadOnlyMode', true);
    localStorage.setItem('adminReadOnlyMode', 'true');
  }

  /** Checks if user is in read-only mode */
  public isReadOnlyMode(): boolean {
    const user = this.currentUser;
    return user.isReadOnlyMode || user.isTrialExpired || false;
  }

  // =======================================
  // User Data Sync Methods
  // =======================================
  /** Creates observable that emits only on meaningful user data changes */
  onUserDataChange(destroy$: any, fields: string[] = ['firstName', 'lastName', 'email', 'userEmail', 'userPhoneNumber', 'name']): any {
    let lastHash = '';
    return this.user$.pipe(
      takeUntil(destroy$),
      debounceTime(300),
      distinctUntilChanged((prev, curr) => {
        const currHash = fields.map(field => curr[field as keyof typeof curr] || '').join('-');
        const hasChanged = lastHash !== currHash;
        lastHash = currHash;
        return !hasChanged;
      })
    );
  }

  /** Simple method to refresh data when user profile changes */
  syncOnUserChange(destroy$: any, refreshCallback: () => void, fields: string[] = ['firstName', 'lastName', 'email', 'userEmail', 'userPhoneNumber', 'name']): void {
    this.onUserDataChange(destroy$, fields).subscribe(() => {
      refreshCallback();
    });
  }

  /** Signal-based sync - cleaner and more performant */
  syncOnUserChangeSignal(refreshCallback: () => void, fields: string[] = ['firstName', 'lastName', 'email', 'userEmail', 'userPhoneNumber', 'name']): void {
    let lastHash = '';

    runInInjectionContext(this.injector, () => {
      effect(() => {
        const user = this.userSignal();
        const currHash = fields.map(field => user[field as keyof typeof user] || '').join('-');
        if (lastHash && lastHash !== currHash) {
          refreshCallback();
        }
        lastHash = currHash;
      });
    });
  }
}
/* sonar.ignore.end */



