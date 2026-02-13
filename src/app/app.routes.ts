import { Route } from '@angular/router';
import { LayoutComponent } from './shared/components/layout/layout.component';
import { DownloadFilesComponent } from 'modules/matter/src/lib/download-files/download-files.component';
import { LoggedInGuard } from './../guards/logged-in.guard';
import { AuthGuard } from './../guards/auth.guard';
import { AdminRouteGuard } from './../guards/admin-route.guard';
import { HelpComponent } from './help/help.component';
export const appRoutes: Route[] = [
  { path: 'login', loadComponent: () => import('@kingprobate/modules/auth').then(m => m.LoginComponent), canActivate: [LoggedInGuard] },
  { path: 'login/sso', loadComponent: () => import('@kingprobate/modules/auth').then(m => m.SsoLoginComponent), canActivate: [LoggedInGuard] },
  { path: 'register', loadComponent: () => import('@kingprobate/modules/auth').then(m => m.RegisterComponent), canActivate: [LoggedInGuard] },
  { path: 'signup/sso', loadComponent: () => import('@kingprobate/modules/auth').then(m => m.SsoSignupComponent), canActivate: [LoggedInGuard] },
  { path: 'otp-verify', loadComponent: () => import('@kingprobate/modules/auth').then(m => m.OtpVerifyComponent), canActivate: [LoggedInGuard] },
  { path: 'complete-firm-details', loadComponent: () => import('@kingprobate/modules/auth').then(m => m.CompleteFirmDetailsComponent), canActivate: [LoggedInGuard] },
  { path: 'forgot-password', loadComponent: () => import('@kingprobate/modules/auth').then(m => m.ForgotPasswordComponent), canActivate: [LoggedInGuard] },
  { path: 'download', component: DownloadFilesComponent },
  {
    path: '', component: LayoutComponent, canActivate: [AuthGuard], children: [
      { path: 'help', component: HelpComponent },
      { path: 'admin', loadChildren: () => import('@kingprobate/admin').then(m => m.AdminModule), canActivate: [AdminRouteGuard] },
      { path: 'probate', loadChildren: () => import('@kingprobate/modules/matter').then(m => m.MatterModule), canActivate: [AdminRouteGuard] },
      { path: 'guardianship', loadChildren: () => import('@kingprobate/modules/guardianship').then(m => m.GuardianshipModule) },
      { path: '', redirectTo: 'probate', pathMatch: 'full' }
    ]
  }
];
