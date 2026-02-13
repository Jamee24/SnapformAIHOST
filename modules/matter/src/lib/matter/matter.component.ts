import { AuthStrategyService , AuthMode} from 'src/services/auth-strategy.service';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { ScrollStrategyOptions } from '@angular/cdk/overlay';
import { MatDialog } from '@angular/material/dialog';
import { AddMatterComponent } from '@kingprobate/modules/add-matter';
import { Guid } from "guid-typescript";
import { MatterService } from '../services/matter.service';
import { ITabButton } from 'modules/shared/ui/src/lib/interfaces/ui';
import { Apollo } from 'apollo-angular';
import { ALL_MATTERS_QUERY, ALL_MATTERS_QUERY_FETCH } from '../GraphQL/queries';
import { Person } from '../../../../models/matter';
import { ApiService } from "../../../../../src/services/apiService.service";
import { Router } from '@angular/router';
import { MsalService } from '@azure/msal-angular';
import { CurrentUserService } from 'src/services/current-user.service';
import { ToastService } from '@kingprobate/modules/shared/ui';
import { TrialExpiredModalComponent } from 'src/app/shared/components/trial-expired-modal/trial-expired-modal.component';
import { NotificationService } from '../../../../../src/app/shared/components/notification-banner/notification-banner.service';


@Component({
    selector: 'app-matter',
    templateUrl: './matter.component.html',
    styleUrls: ['./matter.component.scss'],
})
export class MatterComponent implements OnInit, OnDestroy {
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
    public filterModel = {
        // eslint-disable-next-line @typescript-eslint/no-array-constructor
        stage: new Array(),
        // eslint-disable-next-line @typescript-eslint/no-array-constructor
        Attorney: new Array(),
        name: '',
    };;
    searchText: string;
    public activeMatterCollection: any;
    public closeMatterCollection: any;
    public tabItems: ITabButton[] = [];
    public activeTab = 0;
    public matterCollection: any;
    isFromFilter: boolean;
    currentTab: string = 'probate';
    probateMatters: any;
    guardianshipMattersCount: any;
    probateMattersCount: any;
    searchTerm: string = '';
    bannerVisible: boolean = false;
    isReadOnlyMode: boolean = false;

    constructor(
        public dialog: MatDialog,
        private readonly sso: ScrollStrategyOptions,
        private _matterService: MatterService,
        private router: Router,
        private apollo: Apollo,
        private _apiService: ApiService,
        private authService: MsalService,
        private toastService: ToastService,
        private authStrategy: AuthStrategyService,
        private currentUserService: CurrentUserService,
        private notificationService: NotificationService
    ) {
        this.isFromFilter = false;
        this.searchText = '';
        this.tabItems = [
            {
                name: 'Active',
                count: 0,
                icon: '',
                navLink: '',
                isActiveTab: true
            },
            {
                name: 'Closed',
                count: 0,
                icon: '',
                navLink: '',
                isActiveTab: false
            }
        ];
    }

    private boundHandleTrialExpiredModal = this.handleTrialExpiredModal.bind(this);

    async ngOnInit(): Promise<void> {
        this.setLocalStorageValues();
        
        // Listen for trial expired modal event
        window.addEventListener('showTrialExpiredModal', this.boundHandleTrialExpiredModal);
        
        // Only handle SSO authentication if not using manual login
        if (this.authStrategy.getCurrentAuthMode() !== AuthMode.MANUAL) {
            const clientId = localStorage.getItem('clientId');
            // Ensure clientId is not null or undefined
            if (clientId) {
                // Check if the token is already in localStorage
                const token = localStorage.getItem('token');
                if (!token) {
                    // If no token is found, call getToken function
                    this.getToken(clientId);
                }
            }
            this.checkAndSetActiveAccount();
        } else {
            // For manual authentication, just check if token exists
            const token = localStorage.getItem('token');
            if (!token) {
                this.router.navigate(['/login']);
                return;
            }
        }
        var tabSelected = localStorage.getItem("tabSelected");
        if (Number(tabSelected) == 0) {
            this.tabItems[0].isActiveTab = true;
            this.tabItems[1].isActiveTab = false;
            this.activeTab = 0;
        }
        else {
            this.tabItems[1].isActiveTab = true;
            this.tabItems[0].isActiveTab = false;
            this.activeTab = 1;
        }


        this.searchText = '';
        
        // Subscribe to counts from service
        this._matterService.getGuardianshipMattersCount().subscribe(count => {
            this.guardianshipMattersCount = count;
        });
        
        this._matterService.getProbateMattersCount().subscribe(count => {
            this.probateMattersCount = count;
        });
        
        // Initialize all data on startup (includes matters list)
        this._apiService.setLoading(true);
        await this._matterService.initializeAllData();
        
        // Load cached data after initialization
        this.loadCachedData();
        
        // Turn off loader after initialization
        this._apiService.setLoading(false);
        
        // Check subscription status and show appropriate banner
        this.currentUserService.getUserSubscription().subscribe();
        
        // Subscribe to banner visibility changes
        this.notificationService.notification$.subscribe((config: any) => {
            this.bannerVisible = config.visible;
        });
        
        // Subscribe to read-only mode changes
        this.currentUserService.user$.subscribe(user => {
            this.isReadOnlyMode = user.isReadOnlyMode || user.isTrialExpired || false;
        });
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

        dialogRef.afterClosed().subscribe(result => {

        });
        this._matterService.getMatterFilter().subscribe(result => {

        });

        const dialogSubmitSubscription =
            dialogRef.componentInstance.submitClicked.subscribe((res: any) => {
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
                this._matterService.setMatterListingData(matterObj);
                dialogSubmitSubscription.unsubscribe();
                this.dialog.closeAll();
                // Force network refresh after adding matter
                this._matterService.forceNetworkRefresh().then(() => {
                    this.loadCachedData();
                    // Update counts after adding matter
                    this._matterService.setProbateMattersCount(this.activeMatterCollection.length);
                    this._matterService.setGuardianshipMattersCount(this._matterService.getGuardianshipMattersData().length);
                });
            });
    }
    handleInputChange(value: any) {
        // filter logic here
        this.searchTerm = value;
    }
    onTabChange(event: number): void {
        localStorage.setItem("tabSelected", event.toString());
        var tabSelected = localStorage.getItem("tabSelected");
        if (Number(tabSelected) == 0) {
            //this.tabItems[0].isActiveTab = true;
            //this.tabItems[1].isActiveTab = false;
            this.activeTab = event;
        }
        else {
            //this.tabItems[1].isActiveTab = true;
            //this.tabItems[0].isActiveTab = false;
            this.activeTab = 1;
        }

        this.isFromFilter = false;
        localStorage.setItem("tabSelected", event.toString());
        this.emitFilterModel(this.filterModel);
    }
    selectTab(tab: string) {
        this.currentTab = tab;
        if (this.currentTab === 'guardianship') {
            this.router.navigate(['guardianship']);
        }
    }
    loadCachedData() {
        const cachedData = this._matterService.getProbateMattersData();
        if (cachedData.length >= 0) {
            this.matterCollection = cachedData;
            this.activeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean }) => !x.isArchive);
            this.closeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean }) => x.isArchive);
            this.probateMatters = this.matterCollection;
            this.tabItems[0].count = this.activeMatterCollection.length;
            this.tabItems[1].count = this.closeMatterCollection.length;
        } else {
            // Fallback to API call if no cached data
            this.getListByFetch();
        }
    }

    async getListByFetch() {
        try {
            this._apiService.setLoading(true);
            const apiUrl = this._apiService.ConfigurationModel?.apiGateWayUrl;
            if (!apiUrl) {
                throw new Error("API Gateway URL is missing");
            }
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    tenantId: this._apiService.ConfigurationModel?.tenantId || '',
                    Authorization: "Bearer " + (this._apiService.ConfigurationModel?.token || '')
                },
                body: JSON.stringify({
                    query: ALL_MATTERS_QUERY_FETCH
                })
            });
            
            if (!response.ok) {
                throw new Error(`API returned status ${response.status} ${response.statusText}`);
            }
            const responseBody = await response.json();

            // Handle GraphQL errors
            if (responseBody.errors && responseBody.errors.length > 0) {
                throw new Error(responseBody.errors[0].message || "GraphQL error occurred");
            }

            // ✅ Extract data
            this.matterCollection = responseBody.data.mattersList.nodes || [];
            if (this.matterCollection.length > 0) {
                const tenantId = this.matterCollection[0].tenantId;
                localStorage.setItem("tenantId", tenantId);
                this._apiService.ConfigurationModel.tenantId = tenantId;
            }
            this.activeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean }) => !x.isArchive);
            this.closeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean }) => x.isArchive);
            this.probateMatters = this.matterCollection;

            // Data is already handled by service initialization

            this.tabItems[0].count = this.activeMatterCollection.length;
            this.tabItems[1].count = this.closeMatterCollection.length;

            return responseBody.data;

        } catch (error: any) {
            console.error("❌ getListByFetch failed:", error);
            this.toastService.error(error.message || "Failed to fetch matters list", "Error");
            return null;
        } finally {
            this._apiService.setLoading(false);
        }
    }


    // async getListByFetch() {




    //     this._apiService.setLoading(true);
    //     const tenantId = localStorage.getItem("tenantId");
    //     const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
    //         method: 'POST',
    //         headers: {
    //             'content-type': 'application/json',
    //             tenantId: this._apiService.ConfigurationModel.tenantId,
    //             Authorization: "Bearer " + this._apiService.ConfigurationModel.token
    //         },
    //         body: JSON.stringify({
    //             query: ALL_MATTERS_QUERY_FETCH
    //         })
    //     })

    //     if (!response.ok) {
    //         this._apiService.setLoading(false);

    //         throw new Error(`API returned status ${response.status}`);
    //     }


    //     const rsponseBody = await response.json();
    //     this.matterCollection = rsponseBody.data.mattersList.nodes;
    //     if (this.matterCollection.length > 0) {
    //         localStorage.setItem("tenantId", this.matterCollection[0].tenantId);
    //         this._apiService.ConfigurationModel.tenantId = this.matterCollection[0].tenantId;
    //     }
    //     this.activeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == false);
    //     this.probateMatters = this.matterCollection;
    //     localStorage.setItem("probateMatters", this.probateMatters.length);
    //     this.closeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == true);
    //     this.tabItems[0].count = this.activeMatterCollection.length;
    //     this.tabItems[1].count = this.closeMatterCollection.length;
    //     this._apiService.setLoading(false)
    //     return rsponseBody.data;
    // }

    onFiltersChanged(updatedFilters: any) {
        this.applyFilters(updatedFilters);
    }
    applyFilters(updatedFilters: any) {
        const selectedStages = updatedFilters.find((filter: any) => filter.label === 'Stages')?.options
            .filter((option: any) => option.checked)
            .map((option: any) => option.value) || [];
        const selectedStatus = updatedFilters.find((filter: any) => filter.label === 'Matter Status')?.options
            .filter((option: any) => option.checked)
            .map((option: any) => option.value) || [];
        this.matterCollection = this.probateMatters.filter((listing: any) => {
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
    }
    emitFilterModel(model: any) {
        this.filterModel = model;
        this.activeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == false);
        this.closeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == true);
        if (this.activeMatterCollection.length == 0 || this.closeMatterCollection.length == 0) {
            this.activeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == false);
            this.closeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == true);
        }

        if (model.stage.length > 0) {
            this.activeMatterCollection = this.activeMatterCollection.filter(((x: { stage: any; }) => model.stage.includes(x.stage)));
            this.closeMatterCollection = this.closeMatterCollection.filter(((x: { stage: any; }) => model.stage.includes(x.stage)));
        }
        if (model.Attorney.length == 1) {
            if (model.Attorney[0] == "Unassigned") {
                this.activeMatterCollection = this.activeMatterCollection.filter(((x: { attorneyName: any; }) => x.attorneyName == null));
                this.closeMatterCollection = this.closeMatterCollection.filter(((x: { attorneyName: any; }) => x.attorneyName == null));
            }
            else {
                this.activeMatterCollection = this.activeMatterCollection.filter(((x: { attorneyName: any; }) => x.attorneyName != null));
                this.closeMatterCollection = this.closeMatterCollection.filter(((x: { attorneyName: any; }) => x.attorneyName != null));
            }
        }

        if (model.Attorney.length == 0 && model.stage.length == 0) {
            this.activeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == false);
            this.closeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == true);
        }
        this.isFromFilter = true;
        this.searchByText();
    }
    emitFilterModelFromSearch(model: any) {
        this.filterModel = model;
        this.activeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == false);
        this.closeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == true);
        if (this.activeMatterCollection.length == 0 || this.closeMatterCollection.length == 0) {
            this.activeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == false);
            this.closeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == true);
        }

        if (model.stage.length > 0) {
            this.activeMatterCollection = this.activeMatterCollection.filter(((x: { stage: any; }) => model.stage.includes(x.stage)));
            this.closeMatterCollection = this.closeMatterCollection.filter(((x: { stage: any; }) => model.stage.includes(x.stage)));
        }
        if (model.Attorney.length == 1) {
            if (model.Attorney[0] == "Unassigned") {
                this.activeMatterCollection = this.activeMatterCollection.filter(((x: { attorneyName: any; }) => x.attorneyName == null));
                this.closeMatterCollection = this.closeMatterCollection.filter(((x: { attorneyName: any; }) => x.attorneyName == null));
            }
            else {
                this.activeMatterCollection = this.activeMatterCollection.filter(((x: { attorneyName: any; }) => x.attorneyName != null));
                this.closeMatterCollection = this.closeMatterCollection.filter(((x: { attorneyName: any; }) => x.attorneyName != null));
            }
        }

        if (model.Attorney.length == 0 && model.stage.length == 0) {
            this.activeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == false);
            this.closeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == true);
        }
        this.isFromFilter = true;
    }
    searchByText() {

        this.emitFilterModelFromSearch(this.filterModel);
        if ((this.activeMatterCollection.length == 0 || this.closeMatterCollection.length == 0) && !this.isFromFilter) {
            this.activeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == false);
            this.closeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == true);
        }
        if (!this.isFromFilter) {
            this.activeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == false);
            this.closeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == true);
        }
        const collection = [...this.activeMatterCollection]
        const closeCollection = [...this.closeMatterCollection]
        if (this.activeTab == 0 && this.searchText != '') {
            const matterIdCollection = collection.filter(((x: { matterId: any; }) => x.matterId.toLowerCase().includes(this.searchText.toLowerCase())));
            const nameCollection = collection.filter(((x: { matterName: string; }) => x.matterName.toLowerCase().includes(this.searchText.toLowerCase())));
            const emailCollection = collection.filter(((x: { client: Person; }) => x.client.emailAddress.toLowerCase().includes(this.searchText.toLowerCase())));
            const phoneCollection = collection.filter(((x: { client: Person; }) => x.client.primaryPhoneNumber.toLowerCase().includes(this.searchText.toLowerCase())));
            this.activeMatterCollection = [...new Set(matterIdCollection), ...new Set(nameCollection), ...new Set(emailCollection), ...new Set(phoneCollection)];
            this.activeMatterCollection = [...new Set(this.activeMatterCollection)];
            this.closeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == true);
        }
        else if (this.activeTab == 1 && this.searchText != '') {
            const matterIdCollection = closeCollection.filter(((x: { matterId: any; }) => this.searchText.toLowerCase().includes(x.matterId.toLowerCase())));
            const nameCollection = closeCollection.filter(((x: { matterName: any; }) => this.searchText.toLowerCase().includes(x.matterName.toLowerCase())));
            const emailCollection = closeCollection.filter(((x: { client: Person; }) => this.searchText.toLowerCase().includes(x.client.emailAddress.toLowerCase())));
            const phoneCollection = closeCollection.filter(((x: { client: Person; }) => this.searchText.toLowerCase().includes(x.client.primaryPhoneNumber.toLowerCase())));
            this.closeMatterCollection = [...new Set(matterIdCollection), ...new Set(nameCollection), ...new Set(emailCollection), ...new Set(phoneCollection)];
            this.closeMatterCollection = [...new Set(this.closeMatterCollection)];
            this.activeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == false);
        }
        if (this.searchText === '' && !this.isFromFilter) {
            this.activeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == false);
            this.closeMatterCollection = this.matterCollection.filter((x: { isArchive: boolean; }) => x.isArchive == true);
        }
        this.tabItems[0].count = this.activeMatterCollection.length;
        this.tabItems[1].count = this.closeMatterCollection.length;
        this.isFromFilter = false;
    }
    async getList() {
        this.apollo
            .watchQuery({ query: ALL_MATTERS_QUERY })
            .valueChanges.subscribe((result: any) => {
                window.localStorage.setItem('isTokenSet', "true");
                this.matterCollection = result.data.mattersList.nodes;
            });
    }
    async checkAndSetActiveAccount() {
        this._apiService.setLoading(false);
        
        // Check if using manual authentication
        if (this.authStrategy.getCurrentAuthMode() === AuthMode.MANUAL) {
            const token = localStorage.getItem('token');
            if (!token) {
                this.router.navigate(['/login']);
                return;
            }
            return; // Manual auth is valid, continue
        }
        
        // Use stored MSAL instance if available
        const activeMsalInstance = this.currentUserService.getActiveMsalInstance();
        const msalInstance = activeMsalInstance || this.authService.instance;
        
        // SSO authentication checks
        const activeAccount = msalInstance.getActiveAccount();
        if (activeAccount && msalInstance.getAllAccounts().length > 0) {
            const accounts = msalInstance.getAllAccounts();
            if (accounts.length == 0) {
                sessionStorage.clear();
                await msalInstance.handleRedirectPromise();
                this._apiService.setLoading(true);
                this.router.navigate(['/login']);
            }
        }
        else {
            await msalInstance.handleRedirectPromise();
            this._apiService.setLoading(true);
            this.router.navigate(['/login']);
        }
    }
    async setLocalStorageValues() {
        let value = window.localStorage.getItem('token');
        if (value != undefined && value != null) {
            this._apiService.ConfigurationModel.token = value
        }
        value = window.localStorage.getItem('clientId');
        if (value != undefined && value != null) {
            this._apiService.ConfigurationModel.clientId = value
        }
        value = window.localStorage.getItem('tenantId');
        if (value != undefined && value != null) {
            this._apiService.ConfigurationModel.tenantId = value
        }
    }
    async getToken(accessKey: string) {
        try {
            // Use stored MSAL instance if available
            const activeMsalInstance = this.currentUserService.getActiveMsalInstance();
            const msalInstance = activeMsalInstance || this.authService.instance;
            
            const accounts = msalInstance.getAllAccounts();
            if (accounts.length === 0) {
                console.log('No MSAL accounts found');
                return;
            }
            
            const account = accounts[0];
            // Validate that we have a proper tenant-specific authority
            const tenantId = localStorage.getItem('tenantId');
            if (!tenantId || tenantId === 'common' || tenantId === 'organizations') {
                console.log('Invalid tenant ID, skipping token acquisition');
                return;
            }

            const accessTokenRequest = {
                scopes: ["user.read"],
                account: account,
            };

            this.authService.acquireTokenSilent(accessTokenRequest)
                .subscribe({
                    next: (accessTokenResponse) => {
                        let accessToken = accessTokenResponse.accessToken;
                        window.localStorage.setItem('token', accessToken);
                        window.localStorage.setItem('isTokenSet', "true");
                    },
                    error: (error) => {
                        console.log('Token acquisition failed:', error);
                        // Use existing token if available
                        const existingToken = localStorage.getItem('token');
                        if (existingToken) {
                            window.localStorage.setItem('isTokenSet', "true");
                        }
                    }
                });
        } catch (error) {
            console.error('Error in getToken:', error);
        }
    }
    ngOnDestroy(): void {
        window.removeEventListener('showTrialExpiredModal', this.boundHandleTrialExpiredModal);
    }
    private handleTrialExpiredModal(event: any): void {
        const { expiredDate } = event.detail;
        const dialogRef = this.dialog.open(TrialExpiredModalComponent, {
            data: { expiredDate },
            disableClose: true,
            hasBackdrop: true,
            panelClass: 'trial-expired-modal-panel'
        });
        
        dialogRef.afterClosed().subscribe(result => {
            if (result === 'upgrade') {
                // User chose to upgrade - modal already handled navigation
            } else if (result === 'continue') {
                // User chose read-only mode - set flag in CurrentUser
                this.currentUserService.setReadOnlyMode();
            }
            
            // Clear modal shown flag after a delay to ensure modal is fully closed
            setTimeout(() => {
                localStorage.removeItem('modalShown');
            }, 100);
        });
    }
    
}


