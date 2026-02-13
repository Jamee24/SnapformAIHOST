import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IconsComponent } from '@kingprobate/modules/icons';
import { NotificationService, NotificationConfig } from './notification-banner.service';

@Component({
  selector: 'app-notification-banner',
  standalone: true,
  imports: [CommonModule, IconsComponent],
  template: `
    <div *ngIf="notification.visible" 
         class="w-full px-4 py-2 flex items-center justify-between rounded-[8px]"
         [ngClass]="{
           'bg-[#FFF3DA]': notification.type === 'warning',
           'bg-[#FFE8DA]': notification.type === 'light-danger', 
           'bg-[#FEECEC]': notification.type === 'danger'
         }">
      
      <!-- Left side with icon and content -->
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-full  flex items-center justify-center"
         [ngClass]="{
           'bg-[#FFAD0A]': notification.type === 'warning',
           'bg-[#FF840A]': notification.type === 'light-danger', 
           'bg-[#EA0F0B]': notification.type === 'danger'
         }">
          <i-icon [name]="notification.icon" class="w-4 h-4 text-white"></i-icon>
        </div>
        
        <div>
          <h4 class="text-sm font-semibold text-gray-800 font-sans leading-6">{{ notification.heading }}</h4>
          <p class="text-sm text-typo-800 font-sans leading-6" [innerHTML]="notification.message"></p>
        </div>
      </div>

      <!-- Right side with buttons -->
      <div class="flex items-center gap-4">
        <button *ngIf="notification.showUpgrade" 
                disabled
                class="px-4 py-2 bg-gray-400 text-white text-sm font-sans font-medium rounded-[8px] cursor-not-allowed opacity-50">
          Upgrade Now
        </button>
        
        <button *ngIf="notification.showClose !== false" 
                (click)="onClose()" 
                class="w-6 h-6 flex items-center justify-center text-secondary-900 hover:text-gray-700 transition-colors">
          <i-icon [name]="'close'" class="w-4 h-4"></i-icon>
        </button>
      </div>
    </div>
  `
})
export class NotificationBannerComponent {
  notification: NotificationConfig = {
    type: 'warning',
    icon: 'speaker',
    heading: '',
    message: '',
    showUpgrade: false,
    visible: false
  };

  constructor(
    private notificationService: NotificationService,
    private router: Router
  ) {
    this.notificationService.notification$.subscribe(config => {
      this.notification = config;
    });
  }

  onClose() {
    this.notificationService.dismiss();
  }

  onUpgrade() {
    this.router.navigate(['/admin/subscription-billing']);
  }
}