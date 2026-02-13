import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { CurrentUserService } from '../services/current-user.service';

@Injectable({
  providedIn: 'root'
})
export class AdminRouteGuard implements CanActivate {
  
  constructor(
    private router: Router,
    private currentUserService: CurrentUserService
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const targetUrl = state.url;
    const userRole = this.currentUserService.getCurrentRole();

    // Redirect /probate/admin to /admin for both SSO and non-SSO users
    if (targetUrl.includes('/probate/admin')) {
      this.router.navigate(['/admin']);
      return false;
    }
    
    // Check role for /admin routes - only allow admin users
    if (targetUrl.includes('/admin') && userRole !== 'admin') {
      this.router.navigate(['/probate']);
      return false;
    }
    
    return true;
  }
}