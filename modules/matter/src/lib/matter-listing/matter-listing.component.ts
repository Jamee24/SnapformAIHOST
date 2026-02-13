import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';

import { MatterService } from '../services/matter.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MSAL_GUARD_CONFIG, MsalBroadcastService, MsalGuardConfiguration, MsalService } from '@azure/msal-angular';
@Component({
    selector: 'app-matter-listing',
    templateUrl: './matter-listing.component.html',
    styleUrls: ['./matter-listing.component.scss'],
})


export class MatterListingComponent implements OnInit, OnChanges {

    @Input() data: any[] = [];
    
    private _searchText: string = '';
    @Input() 
    get searchText(): string {
        return this._searchText;
    }
    set searchText(value: string) {
        this._searchText = value;
        this.updateNoDataFoundState();
    }
    
    public hasNoDataFound = false;

    constructor(
        private _matterService: MatterService,
        private activateRoute: ActivatedRoute,
        private router: Router,
        private authService: MsalService,
    ) { }

    ngOnInit(): void {
        
        const url = this.router.url;
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes) {
            this.updateNoDataFoundState();
        }
    }

    updateNoDataFoundState(): void {
        // Check if original data is empty
        const originalDataEmpty = this.data == undefined || this.data.length == 0;
        
        // If there's no search text, just check original data
        if (!this.searchText) {
            this.hasNoDataFound = originalDataEmpty;
            return;
        }
        
        // If there's search text, check if filtered results are empty
        if (originalDataEmpty) {
            this.hasNoDataFound = true;
            return;
        }
        
        // Check if any item matches the search criteria
        const hasMatchingResults = this.data.some(item => 
            this.matchesSearchCriteria(item, this.searchText)
        );
        
        this.hasNoDataFound = !hasMatchingResults;
    }

    private matchesSearchCriteria(item: any, searchText: string): boolean {
        if (!searchText) return true;
        
        const searchLower = searchText.toLowerCase();
        
        // Check matterId
        if (item.matterId && item.matterId.toLowerCase().includes(searchLower)) {
            return true;
        }
        
        // Check matterName
        if (item.matterName && item.matterName.toLowerCase().includes(searchLower)) {
            return true;
        }
        
        // Check client email
        if (item.client?.emailAddress && item.client.emailAddress.toLowerCase().includes(searchLower)) {
            return true;
        }
        
        // Check client phone
        if (item.client?.primaryPhoneNumber && item.client.primaryPhoneNumber.includes(searchText)) {
            return true;
        }
        
        return false;
    }

    redirectToDetailPage(id: string): void {
        this.router.navigate([`/probate/${id}/v2/detail`]);
    }

    formatPhoneNumber(phone: string): string {
        if (!phone) return '';
        const cleaned = ('' + phone).replace(/\D/g, '');
        const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
        if (match) {
          return `(${match[1]}) ${match[2]}-${match[3]}`;
        }
        return phone;
    }

    getRelativeTime(dateString: string): string {
        if (!dateString) return '-';
        const date = new Date(dateString);
        const now = new Date();
        const diffInTime = now.getTime() - date.getTime();
        const diffInDays = Math.floor(diffInTime / (1000 * 3600 * 24));  
      
        if (diffInDays === 0 || diffInDays < 0) { // Handle small negative values
          return 'Today';
        } else if (diffInDays === 1) {
          return 'Yesterday';
        } else {
          return `${diffInDays} days ago`;
        }
      }

    highlightText(text: string, search: string): string {
        if (!text || !search) {
            return text || '';
        }
        
        // Escape special regex characters in search query
        const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(${escapedSearch})`, 'gi');
        
        return text.toString().replace(regex, '<mark class="bg-yellow-200">$1</mark>');
    }
  
    sortData(column: string, order: 'asc' | 'desc'): void {
        this.data = this.data.sort((a, b) => {
            let valueA: any;
            let valueB: any;

            // Handle nested properties
            if (column === 'primaryPhoneNumber' || column === 'emailAddress' || column === 'clientName') {
                valueA = column === 'clientName' 
                    ? a.client?.firstName?.toLowerCase() || '' 
                    : a.client?.[column] || '';
                valueB = column === 'clientName' 
                    ? b.client?.firstName?.toLowerCase() || '' 
                    : b.client?.[column] || '';
            } else {
                valueA = a[column];
                valueB = b[column];
            }

            // Handle numeric sorting for phone numbers
            if (column === 'primaryPhoneNumber') {
                valueA = parseInt(valueA.replace(/\D/g, ''), 10) || 0;
                valueB = parseInt(valueB.replace(/\D/g, ''), 10) || 0;
            }

            // Handle alphabetical sorting
            if (typeof valueA === 'string' && typeof valueB === 'string') {
                valueA = valueA.toLowerCase();
                valueB = valueB.toLowerCase();
            }

            if (order === 'asc') {
                return valueA > valueB ? 1 : valueA < valueB ? -1 : 0;
            } else {
                return valueA < valueB ? 1 : valueA > valueB ? -1 : 0;
            }
        });
    }
}
