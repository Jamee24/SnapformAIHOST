import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconsComponent } from '@kingprobate/modules/icons';
import { CurrentUserService } from 'src/services/current-user.service';
import { AuthService } from '../../../../../auth/src/lib/services/auth.service';
import { ToastService } from '@kingprobate/modules/shared/ui';

@Component({
  selector: 'kingprobate-subscription-billing',
  standalone: true,
  imports: [CommonModule, IconsComponent],
  templateUrl: './subscription-billing.component.html',
  styleUrls: ['./subscription-billing.component.scss'],
})
export class SubscriptionBillingComponent implements OnInit {
  trialEndDate: string = '';
  trialDaysRemaining: number = 0;
  activeUserCount:number = 0;
  isStartingTrial: boolean = false;

  constructor(
    private currentUserService: CurrentUserService,
    private authService: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    const user = this.currentUserService.getCurrentUser();
    if (user.trialEndDate) {
      this.trialEndDate = this.formatDate(new Date(user.trialEndDate));
    }
    this.trialDaysRemaining = user.trialDaysRemaining || 0;
    this.activeUserCount = user.activeUserCount || 0;
  }

  startTrial(): void {
    this.isStartingTrial = true;
    
    this.authService.startTrial(1).subscribe({
      next: (response: any) => {
        this.isStartingTrial = false;
        if (response?.data?.startTrial?.success) {
          this.toastService.success('Trial started successfully!', 'Success');
          // Refresh subscription data
          this.currentUserService.getUserSubscription().subscribe();
          // Refresh component data
          setTimeout(() => {
            const user = this.currentUserService.getCurrentUser();
            if (user.trialEndDate) {
              this.trialEndDate = this.formatDate(new Date(user.trialEndDate));
            }
            this.trialDaysRemaining = user.trialDaysRemaining || 0;
            this.activeUserCount = user.activeUserCount || 0;
          }, 1000);
        } else {
          this.toastService.error(response?.data?.startTrial?.message || 'Failed to start trial', 'Error');
        }
      },
      error: () => {
        this.isStartingTrial = false;
        this.toastService.error('Something went wrong. Please try again.', 'Error');
      }
    });
  }

  private formatDate(date: Date): string {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }
}
