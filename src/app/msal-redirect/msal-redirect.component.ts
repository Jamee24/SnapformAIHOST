import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MsalService } from '@azure/msal-angular';
import { AuthService } from '../../../modules/auth/src/lib/services/auth.service';
import { ApiService } from '../../services/apiService.service';

@Component({
  selector: 'app-msal-redirect',
  template: '<p>Signing you in...</p>',
  standalone: true
})
export class MsalRedirectComponent implements OnInit {
  constructor(
    private msal: MsalService, 
    private router: Router,
    private authService: AuthService,
    private apiService: ApiService
  ) {}

  async ngOnInit() {
    try {
      console.log('🔍 MSAL Redirect Handler - Processing redirect...');
      
      const result = await this.msal.instance.handleRedirectPromise();
      console.log('🔍 MSAL Redirect Result:', result);
      
      if (result?.account && result?.accessToken) {
        console.log('✅ SSO Login Success - Account and token found');
        this.msal.instance.setActiveAccount(result.account);
        
        // Save access token to localStorage
        localStorage.setItem('token', result.accessToken);
        localStorage.setItem('isTokenSet', 'true');
        
        // Store SSO user data with tenant info from localStorage
        const storedTenantData = {
          tenantId: localStorage.getItem('tenantId') || result.account.tenantId,
          clientId: localStorage.getItem('clientId') || result.account.idTokenClaims?.aud,
          tenantName: localStorage.getItem('tenantName'),
          authority: localStorage.getItem('authority')
        };
        this.authService.setUserDataLocalSSO(result.account, storedTenantData);
        
        console.log('✅ Redirecting to /probate');
        this.router.navigate(['/probate']);
      } else if (this.msal.instance.getAllAccounts().length > 0) {
        console.log('✅ Existing account found, using it');
        const account = this.msal.instance.getAllAccounts()[0];
        this.msal.instance.setActiveAccount(account);
        
        // Try to get token silently for existing account
        try {
          const tokenResponse = await this.msal.instance.acquireTokenSilent({
            scopes: ['openid', 'profile', 'User.Read', 'email'],
            account: account
          });
          localStorage.setItem('token', tokenResponse.accessToken);
          localStorage.setItem('isTokenSet', 'true');
        } catch (tokenError) {
          console.log('Could not get token silently:', tokenError);
        }
        
        this.router.navigate(['/probate']);
      } else {
        console.log('❌ No account found, redirecting to login');
        this.router.navigate(['/login']);
      }
    } catch (err) {
      console.error('❌ Redirect error:', err);
      this.router.navigate(['/login']);
    } finally {
      this.apiService.setLoading(false);
    }
  }
}