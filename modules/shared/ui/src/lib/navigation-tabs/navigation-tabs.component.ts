import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

@Component({
    selector: 'app-navigation-tabs',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './navigation-tabs.component.html',
    styleUrls: ['./navigation-tabs.component.scss'],
})
export class NavigationTabsComponent {
    isShowAllButtonVisible: boolean;
    @Input() tabs: { label: string; route: string }[] = [];
    isShowAllClicked: boolean;
    constructor(private activatedRoute: ActivatedRoute, private router: Router) { this.isShowAllClicked = false; this.isShowAllButtonVisible = false; }

    isActiveTab(tabRoute: string): boolean {
        const currentRoute = this.router.url.split('?')[0]; // remove query params if any
        const endsWith = currentRoute.endsWith('legalForm');
        if (endsWith) {
            this.isShowAllButtonVisible = true;
        }
        else {
            this.isShowAllButtonVisible = false;
        }
        return currentRoute.endsWith(tabRoute.replace('./', ''));
    }
}