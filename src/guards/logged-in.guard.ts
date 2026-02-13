import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthStrategyService, AuthMode } from '../services/auth-strategy.service';
import { MsalService } from '@azure/msal-angular';

@Injectable({
  providedIn: 'root'
})
export class LoggedInGuard implements CanActivate {
  
  constructor(
    private router: Router,
    private authStrategy: AuthStrategyService,
    private msalService: MsalService
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const isLoggedIn = this.isUserLoggedIn();
    const currentUrl = this.router.url;
    
    if (isLoggedIn) {
      // Allow access to forgot password with resetId (password reset link)
      if (route.routeConfig?.path === 'forgot-password' && route.queryParams['resetId']) {
        return true;
      }
      if (route.routeConfig?.path === 'register' && route.queryParams['inviteId']) {
        return true;
      }
      
      // Prevent redirect loop - only redirect if not already on matter page
      if (!currentUrl.includes('/probate')) {
        this.router.navigate(['/probate']);
      }
      return false;
    }
    
    return true;
  }

  private isUserLoggedIn(): boolean {
    const authMode = this.authStrategy.getCurrentAuthMode();
    
    if (authMode === AuthMode.MANUAL) {
      // Check if manual login token exists
      return !!localStorage.getItem('token');
    } else {
      // For SSO, check if token exists OR if MSAL has accounts
      const hasToken = !!localStorage.getItem('token');
      const hasAccounts = this.msalService.instance.getAllAccounts().length > 0;
      return hasToken || hasAccounts;
    }
  }
}