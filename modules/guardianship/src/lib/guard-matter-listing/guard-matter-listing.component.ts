import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { GuardMatterModalComponent } from '../guard-matter-modal/guard-matter-modal.component';
import { GuardianshipService } from '../guardianship.service';
import { FilterDropdownComponent, FilterPipe, ToastService } from '@kingprobate/modules/shared/ui';
import { GET_GUARDIANSHIP_FETCH } from 'modules/matter/src/lib/GraphQL/queries';
import { ApiService } from 'src/services/apiService.service';
import { SubHeaderComponent } from 'modules/matter/src/lib/sub-header/sub-header.component';
import { MatterService } from 'modules/matter/src/lib/services/matter.service';
import { CurrentUserService } from 'src/services/current-user.service';

@Component({
  selector: 'kingprobate-guard-matter-listing',
  standalone: true,
  imports: [ CommonModule, MatDialogModule, SubHeaderComponent, FilterPipe, FilterDropdownComponent ],
  templateUrl: './guard-matter-listing.component.html',
  styleUrls: ['./guard-matter-listing.component.scss'],
})
export class GuardMatterListingComponent implements OnInit {

  subHeaderConfig = {
    placeholder: 'Search by ID, Name, Email ,Phone...',
    hasSearch: true,
    hasViewToggle: false,
  }
  filters = [
    {
      label: 'Matter Status',
      options: [
        { label: 'Active', value: 'active', checked: false },
        { label: 'Closed', value: 'closed', checked: false },
      ]
    },
    {
      label: 'Guardianship Type',
      options: [
        { label: 'Estate', value: 'estate', checked: false },
        { label: 'Person', value: 'person', checked: false },
        { label: 'Both', value: 'both', checked: false },
      ]
    }
  ];
  filteredGuardianshipMatters: any = [];
  searchText: string = '';
  currentTab: string = 'guardianship';
  probateMatters: any;
  isDropdownOpen = false;
  options = ['Estate', 'Person', 'Both'];
  guardianshipMatters: any = [];
  isReadOnlyMode: boolean = false;

  constructor(
    private router: Router,
    private dialog: MatDialog,
    private guardianService: GuardianshipService,
    private toastService: ToastService,
    private _apiService: ApiService,
    private _matterService: MatterService,
    private currentUserService: CurrentUserService
  ) {}

  ngOnInit(): void {
    // Subscribe to probate matters count from service
    this._matterService.getProbateMattersCount().subscribe(count => {
      this.probateMatters = count;
    });
    
    // Subscribe to guardianship data updates
    this._matterService.getGuardianshipDataUpdates().subscribe(data => {
      if (data.length >= 0) {
        this.guardianshipMatters = data;
        this.filteredGuardianshipMatters = this.guardianshipMatters;
      }
    });
    
    // Subscribe to read-only mode changes
    this.currentUserService.user$.subscribe(user => {
      this.isReadOnlyMode = user.isReadOnlyMode || user.isTrialExpired || false;
    });
    
    // Use cached data first, fallback to API if needed
    this.loadCachedGuardianshipData();
  }

  loadCachedGuardianshipData() {
    const cachedData = this._matterService.getGuardianshipMattersData();
    if (cachedData.length >= 0) {
      this.guardianshipMatters = cachedData;
      this.filteredGuardianshipMatters = this.guardianshipMatters;
    } else {
      // Fallback to API call if no cached data
      this.getGuardianshipMatters();
    }
  }

  getGuardianshipMatters() {
    this._apiService.setLoading(true);
    this.guardianService.getMatters(GET_GUARDIANSHIP_FETCH).subscribe({
      next: (response) => {
        if(response.data.guardianshipList) {
          this.guardianshipMatters = response.data.guardianshipList.nodes;
          this.filteredGuardianshipMatters = this.guardianshipMatters;
          // Use service to set count
          this._matterService.setGuardianshipMattersCount(this.guardianshipMatters.length);
        }
        this._apiService.setLoading(false);
      },
      error: (error) => {
        this._apiService.setLoading(false);
        this.toastService.error('Something went wrong', 'Error');
      }
    });
  }

  selectTab(tab: string) {
    this.currentTab = tab;
    if (this.currentTab === 'probate') {
      this.router.navigate(['/probate']);
    }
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

  formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    const options = { month: '2-digit', day: '2-digit', year: 'numeric' } as const;
    return date.toLocaleDateString('en-US', options).replace(/,/g, '');
  }

  getRelativeTime(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffInTime = now.getTime() - date.getTime();
    const diffInDays = Math.floor(diffInTime / (1000 * 3600 * 24));  
    if (diffInDays === 0) {
      return 'Today';
    } else if (diffInDays === 1) {
      return 'Yesterday';
    } else {
      return `${diffInDays} days ago`;
    }
  }
  
  toggleDropdown() {
    if (this.isReadOnlyMode) {
      return;
    }
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  selectOption(option: string) {
    this.isDropdownOpen = false;
    this.openModal(option);
  }

  getChipClass(status: string): string {
    switch (status) {
      case 'Pending':
        return 'chip pending';
      case 'Survey':
        return 'chip survey';
      case 'In Progress':
        return 'chip in-progress';
      case 'Completed':
        return 'chip completed';
      case 'Review':
        return 'chip review';
      default:
        return 'chip';
    }
  }

  openModal(data: any) {
    const dialogRef = this.dialog.open(GuardMatterModalComponent, {
      width: '900px',
      data: {
        guardianshipType: data,
        guardList: this.guardianshipMatters
      },
      autoFocus: false,
      disableClose: true
    });
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result.added || result.updated) {
        // Force network refresh after adding/updating guardianship matter
        this._matterService.forceNetworkRefresh().then(() => {
          this.loadCachedGuardianshipData();
        });
      }
    });
  }

  handleInputChange(value: any) {
    // filter logic here
    this.searchText = value;
  }

  onFiltersChanged(updatedFilters: any) {
    this.applyFilters(updatedFilters);
  }

  applyFilters(updatedFilters: any) {
    const selectedTypes = updatedFilters.find((filter: any) => filter.label === 'Guardianship Type')?.options
      .filter((option: any) => option.checked)
      .map((option: any) => option.value) || [];
    const selectedStatuses = updatedFilters.find((filter: any) => filter.label === 'Matter Status')?.options
      .filter((option: any) => option.checked)
      .map((option: any) => option.value) || [];
    this.filteredGuardianshipMatters = this.guardianshipMatters.filter((listing: any) => {
      const typeMatch = selectedTypes.length === 0 || selectedTypes.includes(listing.guardianshipType.toLowerCase());
      const statusMatch = selectedStatuses.length === 0 || selectedStatuses.includes(listing.status.toLowerCase());
      return typeMatch && statusMatch;
    });
  }

  selectMatter(id: string) {
    this.router.navigate([`/guardianship/${id}/detail`]);
  }

  @HostListener('document:click', ['$event'])
  onClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
  
    if (!target.closest('.relative')) {
      this.isDropdownOpen = false;
    }
  }

}