import { Route } from '@angular/router';
import { AdminSettingLayoutComponent } from './components/admin-setting-layout/admin-setting-layout.component';
import { AccountInformationComponent } from './components/account-information/account-information.component';
import { UserManagementComponent } from './components/user-management/user-management.component';
import { SubscriptionBillingComponent } from './components/subscription-billing/subscription-billing.component';

export const adminRoutes: Route[] = [
  { path: '', component: AdminSettingLayoutComponent, 
    children: [
      { path: '', redirectTo: 'user-management', pathMatch: 'full' },
      { path: 'user-management', component: UserManagementComponent },
      { path: 'subscription-billing', component: SubscriptionBillingComponent },
      { path: 'account-information', component: AccountInformationComponent },
    ]
  }
];
