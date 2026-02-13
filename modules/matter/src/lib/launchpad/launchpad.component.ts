import { Component, OnInit, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import { Subject, takeUntil, combineLatest } from 'rxjs';
import { CommonModule } from '@angular/common';
import { AppState } from 'src/app/store/app.state';
import { selectMattersForTenant, selectMatterTenantId } from 'src/app/store/matter/matter.selectors';
import * as MatterActions from 'src/app/store/matter/matter.actions';
import { NotificationService } from 'src/app/shared/components/notification-banner/notification-banner.service';
import { NotificationBannerComponent } from 'src/app/shared/components/notification-banner/notification-banner.component';
import { TabsComponent } from 'src/app/shared/components/tabs/tabs.component';
import { Router } from '@angular/router';
import { SubHeaderComponent } from '../sub-header/sub-header.component';
import { FilterDropdownComponent, FooterComponent } from '@kingprobate/modules/shared/ui';
import { ButtonComponent } from 'src/app/shared/components/button/button.component';
import { CurrentUserService } from 'src/services/current-user.service';
import { IconsComponent } from '@kingprobate/modules/icons';
import { TableViewComponent } from 'src/app/shared/components/table-view/table-view.component';
import { AddMatterComponent } from '@kingprobate/modules/add-matter';
import { MatDialog } from '@angular/material/dialog';
import { Guid } from 'guid-typescript';
import { MatterService } from '../services/matter.service';
import { SidebarService } from '../services/sidebar.service';

@Component({
  selector: 'app-launchpad',
  standalone: true,
  imports: [ 
    CommonModule,
    NotificationBannerComponent,
    TabsComponent,
    SubHeaderComponent,
    FilterDropdownComponent,
    ButtonComponent,
    IconsComponent,
    TableViewComponent,
    FooterComponent
  ],
  templateUrl: './launchpad.component.html',
  styleUrls: ['./launchpad.component.scss']
})

export class LaunchpadComponent implements OnInit, OnDestroy {
  bannerVisible: boolean = false;
  matters: any[] = [];
  mattersCopy: any[] = [];
  isLoading: boolean = true;
  tabItems: any[] = [
    { label: 'Probate', key: 'probate', count: 0 },
    // { label: 'Guardianship', key: 'guardianship', count: 0 }
  ];
  currentTab: string = 'probate';
  subHeaderConfig = {
    placeholder: 'Search by ID, Name...',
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
      label: 'Stages',
      options: [
        { label: 'Opening', value: 'opening', checked: false },
        { label: 'Inventory', value: 'inventory', checked: false },
        { label: 'Asset Transfer', value: 'asset transfer', checked: false },
        { label: 'Accounting', value: 'accounting', checked: false },
      ]
    }
  ];
  isReadOnlyMode: boolean = false;
  tableConfig = {
    headers: ['Matter ID', 'Matter Name', 'Client Name', 'Assigned Attorney', 'Stage', 'Stage Status', 'Created On', 'Updated On'],
    columns: ['matterId', 'matterName', 'clientName', 'attorneyName', 'stage', 'stageStatus', 'createdOn', 'uploadedOn'],
    columnWidths: ['w-32', 'w-48', 'w-48', 'w-48', 'w-32', 'w-32', 'w-32', 'w-32'],
    data: this.matters,
    searchQuery: '',
    searchedItems: ['matterId', 'matterName', 'clientName', 'client.firstName', 'client.lastName', 'client.middleName'],
    sortingItems: ['Matter Name', 'Client Name', 'Created On', 'Assigned Attorney', 'Stage', 'Updated On'],
    clickableItems: ['matterName'],
    badgeColumn: {
      columnName: 'stageStatus',
      styleConfig: {
        'Survey': 'primary',
        'Review': 'yellow',
        'Pending': 'danger',
        'In-progress': 'warning',
        'Completed': 'success',
        'Filed On': 'orange',
        'Filing': 'orange',
        'Document Signing': 'pink'
      }
    },
    // Configuration for object columns that need to be formatted
    objectColumns: {
      'clientName': {
        objectKey: 'client',
        keys: ['firstName', 'middleName', 'lastName'],
        separator: ' '
      }
    },
    // Configuration for date formatting by column
    dateFormatConfig: {
      'createdOn': 'date-only',            // Shows as YYYY-MM-DD
      'uploadedOn': 'relative-format'      // Shows as "Today", "Yesterday", "n days ago", etc.
    }
  };

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly store: Store<AppState>,
    private readonly notificationService: NotificationService,
    private readonly router: Router,
    private readonly currentUserService: CurrentUserService,
    public dialog: MatDialog,
    private readonly matterService: MatterService,
    private readonly _sideBaseService: SidebarService
  ) {}

  ngOnInit(): void {
    // Fetch S3 bucket configuration
    this._sideBaseService.getS3BucketConfiguration();
    
    // Subscribe to notification banner visibility
    this.notificationService.notification$.subscribe((config: any) => {
        this.bannerVisible = config.visible;
    });
    
    this.currentUserService.user$.subscribe(user => {
        this.isReadOnlyMode = user.isReadOnlyMode || user.isTrialExpired || false;
    });

    // Subscribe to both matters and stored tenantId to prevent infinite loops
    const currentTenantId = this.currentUserService.currentUser.tenantId;
    
    combineLatest([
      this.store.select(selectMattersForTenant(currentTenantId)),
      this.store.select(selectMatterTenantId)
    ])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([matters, storedTenantId]) => {
        this.matters = matters;
        this.mattersCopy = matters;
        // Create new reference to trigger change detection in table-view component
        this.tableConfig = { ...this.tableConfig, data: matters };
        this.tabItems.forEach(tab => {
          if (tab.key === 'probate') {
            tab.count = matters.length;
          } else if (tab.key === 'guardianship') {
            tab.count = 0; // Update with guardianship matters count when available
          }
        });
        
        // Only fetch if store doesn't have data for current tenant yet
        // If storedTenantId matches currentTenantId, store already has data (even if empty array)
        // This prevents infinite loops when a new tenant legitimately has no matters
        if (!storedTenantId || storedTenantId !== currentTenantId) {
          this.store.dispatch(MatterActions.loadMatters());
        } else {
          // Store has data for current tenant (even if empty array)
          this.isLoading = false;
        }
      });
  }

  
  onTabChange(tab: any): void {
    this.currentTab = tab.key;
    if (this.currentTab === 'guardianship') {
      this.router.navigate(['guardianship']);
    }
  }

  handleInputChange(value: string): void {
    // Create new reference to trigger change detection in table-view component
    this.tableConfig = { ...this.tableConfig, searchQuery: value };
  }

  onFiltersChanged(updatedFilters: any) {
    const selectedStages = updatedFilters.find((filter: any) => filter.label === 'Stages')?.options
      .filter((option: any) => option.checked)
      .map((option: any) => option.value) || [];
    const selectedStatus = updatedFilters.find((filter: any) => filter.label === 'Matter Status')?.options
      .filter((option: any) => option.checked)
      .map((option: any) => option.value) || [];
    
    const filteredData = this.mattersCopy.filter((listing: any) => {
      const stageMatch = selectedStages.length === 0 || selectedStages.includes(listing.stage.toLowerCase());
      let statusMatch = true;
      if (selectedStatus.length === 1) {
        if (selectedStatus.includes('active')) {
          statusMatch = listing.isArchive === false;
        } else if (selectedStatus.includes('closed')) {
          statusMatch = listing.isArchive === true;
        }
      }
      return stageMatch && statusMatch;
    });
    
    // Create new reference to trigger change detection in table-view component
    this.tableConfig = { ...this.tableConfig, data: filteredData };
  }

  openDialog(): void {
    if (this.isReadOnlyMode) {
      return;
    }
    const panelClass = ['addMatterModal', 'kpModalWrapper'];
    const dialogRef = this.dialog.open(AddMatterComponent, {
      panelClass: panelClass,
      data: { title: 'Add Matter', hasEdit: false, type: 'matter' },
    });
  
    const dialogSubmitSubscription = dialogRef.componentInstance.submitClicked.subscribe((res: any) => {
      const matterObj = {
        "id": Guid.create(),
        "matterID": res.matter?.matterId,
        "matterName": res.matter?.matterName,
        "clientName": res.client?.fullName?.firstName + ' ' + res.client?.fullName?.middleName + ' ' + res.client?.fullName?.lastName,
        "email": res.client?.email,
        "phone": res.client?.phoneNumber,
        "created_date": new Date(),
        "assignedTo": res.matter?.assignedAttorney ? res.matter?.assignedAttorney : 'Unassigned',
        "updated_date": new Date(),
        "stage": "Opening",
        "status": "Pending",
        "statusId": 101
      };
      this.matterService.setMatterListingData(matterObj);
      dialogSubmitSubscription.unsubscribe();
      this.dialog.closeAll();
      
      // Reload matters from API to get the updated list
      this.store.dispatch(MatterActions.loadMatters());
    });
  }

  handleClick(rowData: any): void {
    this.router.navigate([`probate/${rowData.iid}/v2/detail`]);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}