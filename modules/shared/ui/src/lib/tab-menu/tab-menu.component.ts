import { Component, EventEmitter, Input, OnInit, Output, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ITabButton } from '../interfaces/ui';
import { Router, RouterModule } from '@angular/router';
import { IconsComponent } from '@kingprobate/modules/icons';
import { AuthStrategyService, AuthMode } from '../../../../../../src/services/auth-strategy.service';
import { CurrentUserService } from '../../../../../../src/services/current-user.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
    selector: 'app-tab-menu',
    standalone: true,
    imports: [CommonModule, RouterModule, IconsComponent],
    templateUrl: './tab-menu.component.html',
    styleUrls: ['./tab-menu.component.scss'],
})
export class TabMenuComponent implements OnInit, OnDestroy {

    @Output() emitActiveTab = new EventEmitter<number>();
    @Input() tabItems: ITabButton[] = [];
    @Input() showCounts = true;
    @Input() selectedTab = 1;
    @Input() tabTypeCase = 1;
    @Input() tabType = 'tab';
    role = localStorage.getItem('role');
    authMode = '';
    private destroy$ = new Subject<void>();

    constructor(
        private router: Router,
        private authStrategy: AuthStrategyService,
        private currentUserService: CurrentUserService
    ) { }

    ngOnInit(): void {
        this.authMode = this.authStrategy.getCurrentAuthMode();
        
        // Subscribe to role changes for real-time updates
        this.currentUserService.user$.pipe(
            takeUntil(this.destroy$)
        ).subscribe(user => {
            this.role = user.role;
        });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    navRedirectTo(item?: ITabButton, index?: number): void {
        if (this.tabType === 'navigation') {
            this.router.navigate([item?.navLink]);
            if (index != undefined)
                this.onTabChange(index);
        }
    }

    public isActive(base: string, index: number): boolean {

        if (this.router.url.includes(`admin`) && this.tabItems.length > 1) {
            this.tabItems[1].isActiveTab = true;
            this.tabItems[0].isActiveTab = false;
        }
        if (this.tabItems[index] && this.tabItems[index].isActiveTab != undefined)
            return this.tabItems[index].isActiveTab!
        else
            return false;
    }

    onTabChange(index: number): void {
        this.tabItems.map(x => x.isActiveTab = false);
        this.emitActiveTab.emit(index);
        this.tabItems[index].isActiveTab = true;
    }

    isAdminRole(): boolean {
        return this.currentUserService.getCurrentRole() === 'admin';
    }
}
