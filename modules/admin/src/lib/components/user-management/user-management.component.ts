import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconsComponent } from '@kingprobate/modules/icons';
import { AssetListingComponent, ToastService, TooltipDirective } from '@kingprobate/modules/shared/ui';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { EditUserDetailsComponent } from '../../common/edit-user-modal/edit-user-details-component';
import { InviteUserModalComponent } from '../../common/invite-user-modal/invite-user-modal.component';
import { AccountInformationService } from '../../services/accountInformation.service';
import { NotificationBannerComponent } from '../../../../../../src/app/shared/components/notification-banner/notification-banner.component';
import { NotificationService } from '../../../../../../src/app/shared/components/notification-banner/notification-banner.service';
import { CurrentUserService } from '../../../../../../src/services/current-user.service';
import { Subject } from 'rxjs';

@Component({
  selector: 'kingprobate-user-management',
  standalone: true,
  imports: [CommonModule, IconsComponent, AssetListingComponent, TooltipDirective, MatDialogModule, NotificationBannerComponent],
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss'],
})
export class UserManagementComponent implements OnInit, OnDestroy {
  users: any[] = [];
  bannerVisible: boolean = false;
  isInviteDisabled: boolean = false;
  private secondaryActionTimestamps = new Map<string, number>();
  private destroy$ = new Subject<void>();
  activeUsers: number = 0;

  constructor(
    private dialog: MatDialog,
    private accountInformationService: AccountInformationService,
    private toastService: ToastService,
    private notificationService: NotificationService,
    private currentUserService: CurrentUserService
  ) { }

  ngOnInit(): void {
    this.loadData();
    // Check subscription status and show appropriate banner
    this.currentUserService.getUserSubscription().subscribe();
    
    // Subscribe to banner visibility changes
    this.notificationService.notification$.subscribe((config: any) => {
      this.bannerVisible = config.visible;
    });
    
    // Subscribe to read-only mode changes
    this.currentUserService.user$.subscribe(user => {
      this.isInviteDisabled = user.isReadOnlyMode || user.isTrialExpired || false;
    });

    // Sync user data changes with table refresh using signals
    this.currentUserService.syncOnUserChangeSignal(() => this.loadData());
  }

  loadData(): void {
    const tenantName = localStorage.getItem('tenantName');
    if (!tenantName) {
      this.users = [];
      return;
    }
    
    this.accountInformationService.getUsers(tenantName).subscribe({
      next: (response) => {
        if (response?.data?.users) {
          this.users = this.sortUsers(response.data.users);
          this.activeUsers = this.users.filter(user => user.status === 'Active').length
        } else {
          this.users = [];
        }
      },
      error: () => {
        this.users = [];
      }
    });
  }

  private sortUsers(users: any[]): any[] {
    return users.sort((a, b) => {
      // Priority 1: Role comparison (Admin before User)
      const roleOrder = { 'Admin': 0, 'User': 1 };
      const roleComparison = roleOrder[a.role as keyof typeof roleOrder] - roleOrder[b.role as keyof typeof roleOrder];
      if (roleComparison !== 0) {
        return roleComparison;
      }

      // Priority 2: Status comparison
      const statusOrder = { 'Active': 0, 'Inactive': 1, 'Invited': 2, 'Approval Pending': 3 };
      const statusComparison = statusOrder[a.status as keyof typeof statusOrder] - statusOrder[b.status as keyof typeof statusOrder];
      if (statusComparison !== 0) {
        return statusComparison;
      }

      // Priority 3: Username comparison (case-sensitive alphabetical)
      // Using localeCompare for proper string comparison
      return a.username.localeCompare(b.username, undefined, { sensitivity: 'case' });
    });
  }

  onInviteUser() {
    if (this.isInviteDisabled) {
      return;
    }
    // Logic to open the invite user modal
    const dialogRef = this.dialog.open(InviteUserModalComponent, {
      width: '900px',
      autoFocus: false,
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result.send) {
        this.loadData();
      }
    });
  }

  onPrimaryAction(user: any) {
    const dialogRef = this.dialog.open(EditUserDetailsComponent, {
      width: '900px',
      data: {
        data: user.item,
        users: this.users
      },
      autoFocus: false,
      disableClose: true
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result?.updated) {
        this.loadData();
      }
    });
  }

  onSecondaryAction(user: any) {
    const email = user.item.userEmail;
    const lastCalled = this.secondaryActionTimestamps.get(email);
    if (lastCalled && (Date.now() - lastCalled < 60000)) {
      this.toastService.info('Please wait 60 seconds before trying again.', 'Info');
      return;
    }
    
    // Logic for secondary action, e.g., undo transfer
    if(user.item.otpCount > 20) {
      this.toastService.error('Maximum re-send attempts reached. Please contact Snapform AI Support.', 'Error');
      return;
    }
    const tenantName = localStorage.getItem('tenantName');
    const emailId = email;
    const usersData = [{
      email: email,
      firstName: user.item.firstName,
      lastName: user.item.lastName,
    }];
    // Determine source type based on authentication method
    const sourceType = this.currentUserService.isManualLogin() ? 'NonSSO' : 'SSO';
    
    this.accountInformationService.inviteBulkUsers(tenantName, usersData, emailId, sourceType).subscribe({
      next: (response) => {
        if (response && response?.data?.addBulkUserInvites) {
          const inviteResults = response.data.addBulkUserInvites;
          let success = false;
          // Process each invite result
          inviteResults.forEach((result: any) => {
            if (result.success) {
              this.toastService.success('Invitation re-sent successfully.', 'Success');
              success = true;
            } else {
              this.toastService.error(result.message || 'Failed to send invite', 'Error');
            }
          });
          if (success) {
            this.secondaryActionTimestamps.set(email, Date.now());
            this.loadData();
          }
        } else {
          this.toastService.error('Failed to send invites', 'Error');
        }
      },
      error: (error) => {
        this.toastService.error('Failed to send invites', 'Error');
        console.error('Error sending invites:', error);
      }
    });
  }

  onTernaryAction(user: any) {
    console.log('Tertiary action clicked for user:', user);
    const variables = {
      user: {
        firstName: "",
        lastName: user.item.lastName,
        userPhoneNumber: user.item.userPhoneNumber,
        userEmail: user.item.userEmail,
        role: user.item.role,
        attorneyId: user.item.attorneyId,
        userAddress: user.item.userAddress,
        userCity: user.item.userCity,
        userState: user.item.userState,
        userZipCode: user.item.userZipCode,
        status: user.item.status,
        tenantLocationId: user.item.tenantLocationId,
        tenantLocationName: user.item.tenantLocationName,
        isApproved: false
      }
    }
    this.accountInformationService.updateUserDetails(variables).subscribe({
      next: () => {
        this.toastService.success('User details updated successfully', 'Success');
        this.loadData();
      },
      error: () => {
        this.toastService.error('Failed to update user details', 'Error');
      }
    });

  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
