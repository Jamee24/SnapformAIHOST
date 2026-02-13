import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IconsComponent } from '@kingprobate/modules/icons';
import { FooterComponent, ToastService, AuthLeftScreenComponent } from '@kingprobate/modules/shared/ui';
import { MsalService } from '@azure/msal-angular';
import { ApiService } from 'src/services/apiService.service';
import { AuthService } from '../../services/auth.service';
import { AuthenticationResult, PublicClientApplication, RedirectRequest } from '@azure/msal-browser';
import { TrimInputDirective } from '../../dir/trimInput';
import { SidebarService } from '@kingprobate/modules/matter/src';
import { CurrentUserService } from 'src/services/current-user.service';
import { UserLogDataService } from 'src/services/userLogData.service';

@Component({
  selector: 'lib-sso-login',
  templateUrl: './sso-login.component.html',
  styleUrls: ['./sso-login.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    IconsComponent,
    FooterComponent,
    AuthLeftScreenComponent,
    TrimInputDirective
  ],
})
export class SsoLoginComponent implements OnInit, OnDestroy {
  emailForm: FormGroup;
  isLoading = false;
  private ssoInProgress = false;
  private abortController: AbortController | null = null;
  inviteDetails: any = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private msalService: MsalService,
    private toastService: ToastService,
    private apiService: ApiService,
    private authService: AuthService,
    private sidebarService: SidebarService,
    private currentUserService: CurrentUserService,
    private route: ActivatedRoute,
    private userLogDataService: UserLogDataService
  ) {
    this.emailForm = this.fb.group({
      email: ['', [Validators.required, Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/)]]
    });
  }

  ngOnInit(): void {
    this.apiService.setLoading(false);
    this.setupBackButtonDetection();
    
    // Check for invite ID in query params
    this.route.queryParams.subscribe(params => {
      if (params['inviteId']) {
        this.getInviteDetails(params['inviteId']);
      }
    });
  }

  async ngOnDestroy(): Promise<void> {
    if (this.ssoInProgress) {
      await this.cancelSSOProcess();
    }
  }

  // =============================
  // Back Button Handling
  // =============================
  private setupBackButtonDetection() {
    window.addEventListener('popstate', async () => {
      if (this.ssoInProgress) {
        await this.cancelSSOProcess();
      }
    });
  }

  @HostListener('window:beforeunload', ['$event'])
  async onBeforeUnload() {
    if (this.ssoInProgress) {
      await this.cancelSSOProcess();
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if ((event.altKey && event.key === 'ArrowLeft') ||
      (event.key === 'Backspace' && !this.isInputFocused())) {
      if (this.ssoInProgress) {
        event.preventDefault();
        this.cancelSSOProcess();
      }
    }
  }

  private isInputFocused(): boolean {
    const activeElement = document.activeElement;
    return activeElement?.tagName === 'INPUT' || activeElement?.tagName === 'TEXTAREA';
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
            this.router.navigate(['/signup/sso']);
            return;
          }

          
          // Pre-fill email from invite details
          if (this.inviteDetails.emailId) {
            this.emailForm.patchValue({ email: this.inviteDetails.emailId });
            this.emailForm.get('email')?.setValue(this.inviteDetails.emailId);
            this.emailForm.get('email')?.disable();
          }
        } else {
          this.toastService.error('Your invitation link is no longer valid. Please contact your firm administrator', 'Error');
          this.router.navigate(['/signup/sso']);
        }
      },
      error: (error: any) => {
        this.isLoading = false;
        this.apiService.setLoading(false);
        this.toastService.error('Failed to load invite details', 'Error');
        console.error('Error fetching SSO login invite details:', error);
        this.router.navigate(['/login']);
      }
    });
  }
  // ==============================================
  // Add User Through Invite
  // ==============================================
  private async addUserThroughInvite(): Promise<void> {
    // Get location data from UserLogDataService
    const locationData = await this.userLogDataService.getLocationData();
    
    const userDetails = {
      username: this.inviteDetails.emailId,
      password: '', // SSO users don't need password
      tenantId: this.inviteDetails.tenantId,
      tenantName: this.inviteDetails.tenantName || "",
      email: this.inviteDetails.emailId,
      enabled: true,
      firstName: this.inviteDetails.firstName,
      lastName: this.inviteDetails.lastName,
      role: "User",
      phoneNumber: "",
      status: "Active",
      location: locationData || "",
      sourceType: "SSO"
    };
    
    return new Promise((resolve, reject) => {
      this.authService.addUserThroughInvite(userDetails).subscribe({
        next: (response: any) => {
          if (response?.data?.addUserThroughInvite?.success) {
            resolve(response);
          } else {
            const errorMessage = response?.data?.addUserThroughInvite?.message || 'Failed to add user through invite';
            reject(new Error(errorMessage));
          }
        },
        error: (error) => {
          console.error('Error adding SSO user through invite:', error);
          reject(error);
        }
      });
    });
  }
  
  // =============================
  // Microsoft Login
  // =============================
  public async onSignInWithMicrosoft() {
    // For invite flow, skip form validation since email is disabled
    if (!this.inviteDetails && !this.emailForm.valid) {
      this.toastService.error('Please enter a valid email address.', 'Error', 5000);
      return;
    }

    this.abortController = new AbortController();
    this.isLoading = true;
    this.ssoInProgress = true;
    this.apiService.setLoading(true);

    try {
      const emailValue = this.inviteDetails ? this.inviteDetails.emailId : this.emailForm.get('email')?.value;
      
      // Step 0: Add user through invite if invite details are available
      if (this.inviteDetails) {
        try {
          await this.addUserThroughInvite();
        } catch (error: any) {
          this.toastService.error(error.message || 'Unable to create user. Please try again.', 'Error');
          this.isLoading = false;
          this.ssoInProgress = false;
          this.apiService.setLoading(false);
          return;
        }
      }
      
      // Step 1: Check if the tenant exists and authority URL is valid
      const tenant = await this.authService.getTenantByEmailWithAbort(
        emailValue,
        this.abortController.signal
      );
      if (!tenant?.authority) {
        this.toastService.error(
          'The email address entered is not associated with an approved organization. Please use your organization’s Microsoft account.',
          'Error',
          8000
        );
        await this.clearAllSessionsAndReset();
        return;
      }


      // Step 2: Validate the authority URL (check if the endpoint exists)
      const authorityValid = await this.validateAuthorityUrl(tenant.authority);
      if (!authorityValid) {
        this.toastService.error(
          'The specified Microsoft tenant is not reachable. Please verify the email address and try again.',
          'Error',
          8000
        );
        await this.clearAllSessionsAndReset();
        return;
      }

      // Step 3: Check if the user is active
      const userStatusResult = await this.checkUserStatus(emailValue);
      if (userStatusResult.status.toLowerCase() !== 'active') {
        this.toastService.error(
          'Your account is inactive. Contact your admin.',
          'Error',
          8000
        );
        await this.clearAllSessionsAndReset();
        return;
      }


      // Proceed with storing tenant data and initiating SSO
      this.authService.storeSSOTenantData(tenant, emailValue);

      // Set tenant auth config and initiate redirect flow
      this.currentUserService.setTenantAuthConfig({
        clientId: tenant.clientId,
        authority: tenant.authority,
        redirectUri: window.location.origin
      });

      await this.currentUserService.initRedirectFlow(emailValue);

      this.ssoInProgress = false;
    } catch (error: any) {
      if (error.name === 'AbortError') {
        return;
      }
      console.error('❌ Microsoft SSO error:', error);
      this.toastService.error('Unable to sign in with Microsoft. Please try again after realod page.', 'Error', 8000);
      await this.clearAllSessionsAndReset();
    }
  }
  // ==================
  // Cancel & Cleanup
  // ==================
  private async cancelSSOProcess() {
    if (!this.ssoInProgress) return;
    this.ssoInProgress = false;

    // console.log('🚫 Cancelling SSO process');

    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }

    this.resetState();

    try {
      await this.msalService.instance.logoutRedirect({
        postLogoutRedirectUri: `${window.location.origin}/login`
      });
    } catch (error) {
      console.warn('⚠️ Logout redirect failed:', error);
      this.router.navigate(['/login']);
    }
  }
  private resetState() {
    this.isLoading = false;
    this.ssoInProgress = false;
    this.apiService.setLoading(false);
    this.emailForm.reset();
  }
  private async clearAllSessionsAndReset() {
    try {
      // Reset component state
      this.resetState();

      // Enable email field if it was disabled
      this.emailForm.get('email')?.enable();

      // Clear all localStorage and sessionStorage
      localStorage.clear();
      sessionStorage.clear();

      // Clear all MSAL accounts and cache
      const accounts = this.msalService.instance.getAllAccounts();
      for (const account of accounts) {
        try {
          this.msalService.instance.logout({ account });
        } catch (error) {
          console.warn('Failed to logout account:', error);
        }
      }

      // Clear sidebar service
      this.sidebarService.loggedInName = '';

      // console.log('✅ All sessions cleared - ready for fresh login attempt');

    } catch (error) {
      console.warn('⚠️ Error during session cleanup:', error);
    }
  }
  // Function to validate authority URL 
  private async validateAuthorityUrl(authority: string): Promise<boolean> {
    try {
      const response = await fetch(`${authority}/.well-known/openid-configuration`);
      if (!response.ok) {
        console.error('❌ Failed to retrieve OpenID configuration from authority URL.');
        return false;
      }
      return true;
    } catch (err) {
      console.error('❌ Error reaching the authority URL:', err);
      return false;
    }
  }
  // ==================
  // Check User Status
  // ==================
  private async checkUserStatus(email: string): Promise<{ status: string; userData?: any }> {
    try {
      const userProfile = await this.currentUserService.getUserProfile(email).toPromise();
      const userData    = userProfile?.data?.userById;
      const status      = userData?.status || 'Inactive';
      
      // If user is active, store the user data in current user service
      if (status.toLowerCase() === 'active' && userData) {
        this.currentUserService.populateUserFromData(userData, email);
      }
      
      return { status, userData };
    } catch (error) {
      console.error('Error checking user status:', error);
      return { status: 'Inactive' };
    }
  }
  // ==================
  // Back to Login
  // ==================
  public async onBackToLogin() {
    this.router.navigate(['/login']);
    await this.cancelSSOProcess();
  }
  // ==================
  // Getter
  // ==================
  get email() {
    return this.emailForm.get('email');
  }
}
