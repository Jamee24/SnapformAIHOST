import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { FeatureFlagService } from './../../../../../modules/matter/src/lib/services/feature-flag.service';

export interface NotificationConfig {
  type: 'warning' | 'light-danger' | 'danger';
  icon: string;
  heading: string;
  message: string;
  showUpgrade?: boolean;
  showClose?: boolean;
  visible: boolean;
  dismissKey?: string; // Unique key for tracking dismissal
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private static instance: NotificationService;

  constructor(private featureFlagService: FeatureFlagService) {
    NotificationService.instance = this;
  }

  static getInstance(): NotificationService {
    return NotificationService.instance;
  }
  private notificationSubject = new BehaviorSubject<NotificationConfig>({
    type: 'warning',
    icon: 'warning',
    heading: '',
    message: '',
    showUpgrade: false,
    visible: false
  });

  notification$ = this.notificationSubject.asObservable();

  show(config?: Partial<NotificationConfig>) {
    // Check if this banner was previously dismissed
    if (config?.dismissKey && this.isDismissed(config.dismissKey)) {
      console.log('Banner was previously dismissed:', config.dismissKey);
      return; // Don't show dismissed banners
    }

    // Check feature flag for subscription billing related banners
    if (this.featureFlagService.isFeatureOn('subscriptionbilling_tab')) {
      return; // Don't show banner if feature flag is On
    }

    const currentConfig = this.notificationSubject.value;
    this.notificationSubject.next({
      ...currentConfig,
      ...config,
      visible: true
    });
  }

  hide() {
    const currentConfig = this.notificationSubject.value;
    this.notificationSubject.next({
      ...currentConfig,
      visible: false
    });
  }

  dismiss() {
    const currentConfig = this.notificationSubject.value;
    
    // Mark as dismissed if it has a dismiss key
    if (currentConfig.dismissKey) {
      this.markAsDismissed(currentConfig.dismissKey);
    }
    
    this.hide();
  }

  private isDismissed(dismissKey: string): boolean {
    const dismissed = localStorage.getItem('dismissedBanners');
    if (!dismissed) return false;
    
    try {
      const dismissedBanners = JSON.parse(dismissed);
      return dismissedBanners.includes(dismissKey);
    } catch {
      return false;
    }
  }

  private markAsDismissed(dismissKey: string): void {
    const dismissed = localStorage.getItem('dismissedBanners');
    let dismissedBanners: string[] = [];
    
    if (dismissed) {
      try {
        dismissedBanners = JSON.parse(dismissed);
      } catch {
        dismissedBanners = [];
      }
    }
    
    if (!dismissedBanners.includes(dismissKey)) {
      dismissedBanners.push(dismissKey);
      localStorage.setItem('dismissedBanners', JSON.stringify(dismissedBanners));
    }
  }

  clearDismissedBanners(): void {
    localStorage.removeItem('dismissedBanners');
  }

  static showBanner(config: Partial<NotificationConfig>): void {
    if (NotificationService.instance) {
      NotificationService.instance.show(config);
    }
  }

  updateConfig(config: Partial<NotificationConfig>) {
    const currentConfig = this.notificationSubject.value;
    this.notificationSubject.next({
      ...currentConfig,
      ...config
    });
  }
}