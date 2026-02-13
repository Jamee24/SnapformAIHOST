import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { IconsComponent } from '@kingprobate/modules/icons';
import { FooterComponent } from '@kingprobate/modules/shared/ui';
import { RemoveIfFeatureOffStandAloneDirective } from '../../../../../matter/src/lib/services/remove-if-feature-off-standalone';
import { FeatureFlagService } from 'modules/matter/src/lib/services/feature-flag.service';

@Component({
  selector: 'kingprobate-admin-setting-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, IconsComponent, FooterComponent, RemoveIfFeatureOffStandAloneDirective],
  templateUrl: './admin-setting-layout.component.html',
  styleUrls: ['./admin-setting-layout.component.scss'],
})
export class AdminSettingLayoutComponent {

  activeMenuItem: string = '';

  constructor(
    private router: Router, 
    private route: ActivatedRoute,
    public featureFlagService: FeatureFlagService
  ) {
    // Set initial active menu based on current URL
    const urlSegments = this.router.url.split('/');
    const lastSegment = urlSegments[urlSegments.length - 1];
    this.activeMenuItem = lastSegment || 'user-management';
  }

  setActiveMenuItem(item: string) {
    this.activeMenuItem = item;
    this.router.navigate([item], { relativeTo: this.route });
  }
}