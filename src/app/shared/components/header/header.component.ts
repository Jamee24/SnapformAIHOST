/* eslint-disable @nx/enforce-module-boundaries */
import { Component, OnInit, OnDestroy, ViewEncapsulation, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TabMenuComponent } from '@kingprobate/modules/shared/ui';

import { MatMenuModule } from '@angular/material/menu';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { IconsComponent } from '@kingprobate/modules/icons';
import { MsalService } from '@azure/msal-angular';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { ApiService } from 'src/services/apiService.service';
import { AuthService } from 'modules/auth/src/lib/services/auth.service';
import { CurrentUserService } from 'src/services/current-user.service';
import { Subject, takeUntil, filter } from 'rxjs';
import { ChangePasswordComponent } from '../change-password/change-password.component';
import { EditProfileComponent } from '../edit-profile/edit-profile.component';
import { RemoveIfFeatureOffStandAloneDirective } from 'modules/matter/src/lib/services/remove-if-feature-off-standalone';

@Component({
    selector: 'app-header',
    standalone: true,
    imports: [CommonModule, TabMenuComponent, MatMenuModule, MatDialogModule, IconsComponent, RouterModule, RemoveIfFeatureOffStandAloneDirective],
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.scss'],
    encapsulation: ViewEncapsulation.None // To allow global styles to apply
})
export class HeaderComponent implements OnInit, OnDestroy {
    loggedInName: string = "";
    initials!: string;
    public tabItems: any[] = [];
    private destroy$ = new Subject<void>();
    isSSO: boolean = false;
    private currentRoute: string = '';
    
    // Signals
    loggedInNameSignal = this.currentUserService.loggedInNameSignal;
    initialsSignal = computed(() => {
        const name = this.loggedInNameSignal();
        if (name) {
            const nameParts = name.split(" ");
            const firstName = nameParts[0];
            const lastName = nameParts[nameParts.length - 1];
            return `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.toUpperCase();
        }
        return '';
    });
    constructor(
        private router: Router,
        private apiService: ApiService,
        private authService: AuthService,
        private currentUserService: CurrentUserService,
        private dialog: MatDialog
    ) {
        this.loggedInName = this.currentUserService.loggedInName;
        this.initializeTabs();
        
        // Use signals for reactive updates in constructor (injection context)
        effect(() => {
            const user = this.currentUserService.userSignal();
            this.isSSO = !this.currentUserService.isManualLogin();
            this.updateTabsBasedOnRole(user.role);
            
            // Update legacy properties for backward compatibility
            this.loggedInName = this.loggedInNameSignal();
        });
    }
    ngOnInit() {
        this.isSSO = !this.currentUserService.isManualLogin();
        this.currentUserService.loadCurrentUserProfile();

        // Listen to route changes and update tab active state
        this.router.events
            .pipe(
                filter(event => event instanceof NavigationEnd),
                takeUntil(this.destroy$)
            )
            .subscribe((event: any) => {
                this.currentRoute = event.urlAfterRedirects || event.url;
                this.updateTabsActiveState();
            });

        // Set initial route
        this.currentRoute = this.router.url;
        this.updateTabsActiveState();
    }
    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
    }
    // ==============
    // Default Load
    // ==============

    private initializeTabs() {
        const userRole = this.currentUserService.getProperty('role');
        this.updateTabsBasedOnRole(userRole || '');
    }
    private updateTabsBasedOnRole(userRole: string) {
        const isSSO = !this.currentUserService.isManualLogin();

        this.tabItems = [
            {
                name: 'Matters',
                navLink: '/probate',
                icon: 'list-filled',
                isActiveTab: false
            }
        ];

        // Show Admin tab for SSO users or users with Admin role
        if (isSSO || userRole === 'Admin') {
            this.tabItems.push({
                name: 'Admin',
                // navLink: isSSO ? '/matter/admin' : '/admin',
                navLink: '/admin',
                icon: 'organization-profile',
                isActiveTab: false
            });
        }

        // Update active state based on current route
        this.updateTabsActiveState();

        // console.log('📋 Header tabs updated:', this.tabItems.map(t => t.name));
    }

    private updateTabsActiveState() {
        this.tabItems.forEach(tab => {
            tab.isActiveTab = this.currentRoute.startsWith(tab.navLink);
        });
    }
    // =================
    // Helping Functions
    // =================
    public myProfile() {
        const dialogRef = this.dialog.open(EditProfileComponent, {
            width: '600px',
            disableClose: true
        });

        dialogRef.componentInstance.profileUpdated.subscribe((data: any) => {
            // console.log('Profile updated:', data);
        });

        dialogRef.componentInstance.cancelled.subscribe(() => {
            dialogRef.close();
        });

        dialogRef.componentInstance.closed.subscribe(() => {
            dialogRef.close();
        });
    }
    public changePassword() {
        const dialogRef = this.dialog.open(ChangePasswordComponent, {
            width: '500px',
            disableClose: true,
            autoFocus: false
        });

        dialogRef.componentInstance.passwordUpdated.subscribe((data: any) => {
            console.log('Password updated:', data);
        });

        dialogRef.componentInstance.cancelled.subscribe(() => {
            dialogRef.close();
        });

        dialogRef.componentInstance.closed.subscribe(() => {
            dialogRef.close();
        });
    }

    public logout() {
        this.apiService.setLoading(true);
        // AuthService will handle clearing user data and MSAL instance
        this.authService.logout();
        // this.apiService.setLoading(false);
    }
    public navigateToProbate() {
        this.router.navigate(["/probate"]);
        this.tabItems[0].isActiveTab = true;
        this.tabItems[1].isActiveTab = false;
    }
     public openHelpCenter() {
        this.router.navigate(['/help']);
    }
}
