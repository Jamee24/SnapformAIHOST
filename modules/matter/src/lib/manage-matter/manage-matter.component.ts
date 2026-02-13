import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { ProfileModalComponent } from '@kingprobate/modules/add-matter';
import { Apollo } from 'apollo-angular';
import { Get_ACCOUNTING, Get_MATTER_BY_ID_FETCH, Get_S3_BUCKET_CONFIGURATION_FETCH } from '../GraphQL/queries';
import { AccountingSurvey, IS3BucketModel, matterDetails } from '../../../../models/matterModel';
import { SidebarService } from '../services/sidebar.service';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { UPDATE_MATTER_FETCH } from '../GraphQL/mutation';
import { MatterEditUpsertInput } from '../../../../models/matterUpsertInput';
import { ApiService } from '../../../../../src/services/apiService.service';
import { ConfirmPopUpComponent } from '../confirm-popup/confirm-popup.component';
import { UrlEncryptionService } from '../services/url-encryption.service';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { MsalService } from '@azure/msal-angular';
import { DatePipe } from '@angular/common';
import { DateUtilsService } from 'src/services/date-util.service';
import { CurrentUserService } from 'src/services/current-user.service';
import { SurveyEventHandlerService } from '../services/survey-event-handler.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
    selector: 'app-manage-matter',
    templateUrl: './manage-matter.component.html',
    styleUrls: ['./manage-matter.component.scss'],
})
export class ManageMatterComponent implements OnInit, OnDestroy {

    isOpeningSurveyFillingVisible: boolean;
    isInventorySurveyFillingVisible: boolean;
    isAccountingSurveyFillingVisible: boolean;
    s3BucketModel: IS3BucketModel;
    environmentName: string;
    isArchive: boolean = false;
    stage: string = '';
    stageStatus: string = '';
    public submitted = false;
    toast: any;
    stageStatuses: any[];
    matterDetails!: matterDetails;
    accountingDetails!: AccountingSurvey;
    clientName!: string;
    updatedOn: any;
    days!: number;
    id: string | null;
    isActive: boolean;
    hideSidebar: boolean = false;
    hideStageDropdown: boolean = false;
    address: string;
    createdOn: string;
    isReadOnlyMode: boolean = false;
    isMatterClosed: boolean = false;
    private destroy$ = new Subject<void>();

    // tempData: any = (dataJson as any).default;

    constructor(
        private authService: MsalService,
        public dialog: MatDialog,
        private apollo: Apollo,
        private route: ActivatedRoute,
        private _sideBaseService: SidebarService,
        private toastr: ToastrService,
        private _apiService: ApiService,
        private _encrption: UrlEncryptionService,
        private router: Router,
        private datePipe: DatePipe,
        private _dateUtils: DateUtilsService,
        private currentUserService: CurrentUserService,
        private surveyEventHandler: SurveyEventHandlerService
    ) {
        this.createdOn = "";
        this._apiService.setLoading(true);
        this.accountingDetails = new AccountingSurvey();
        this.isInventorySurveyFillingVisible = false;
        this.isOpeningSurveyFillingVisible = false;
        this.isAccountingSurveyFillingVisible = false;
        this.s3BucketModel = new IS3BucketModel();
        this.environmentName = '';
        const elem = document.getElementById('layoutMain');
        elem?.classList.add('gap-0');
        this.id = '';
        this.stageStatuses = [];
        this.isActive = true;
        this.stage = '';
        this.stageStatus = '';
        this.address = "";
    }

    ngOnInit(): void {

        this._apiService.ConfigurationModel.tenantId = localStorage.getItem('tenantId') ?? "";

        if (this.router.url.includes('/family-tree-2') || this.router.url.includes('/exhibit')) {
            this.hideSidebar = true; // Hide the sidebar if 'Family Tree 2' or 'exhibit' route is active
        }

        if (this.router.url.includes('/family-tree-2') || this.router.url.includes('/exhibit') || this.router.url.includes('/asset-transferring') || this.router.url.includes('/legal-form')) {
            this.hideStageDropdown = true; // Hide the sidebar if 'Family Tree 2' or 'exhibit' route is active
        }

        // Subscribe to survey events from the service
        // this.surveyEventHandler.surveyEvent$
        //   .pipe(takeUntil(this.destroy$))
        //   .subscribe({
        //     next: (eventData) => {
        //       console.log('%c[ManageMatter] Received survey event from service', 'color: #FF6B6B; font-weight: bold');
        //       console.log('Event type:', eventData.type);
        //       console.log('Host Event data:', eventData.data);
              
        //       if (this.id) {
        //         this.getMatterByIdByFetch(this.id);
        //       } 
        //     },
        //     error: (err) => {
        //       console.error('%c[ManageMatter] Subscription error:', 'color: #F44336; font-weight: bold', err);
        //     },
        //     complete: () => {
        //       console.log('%c[ManageMatter] Subscription completed', 'color: #FF9800; font-weight: bold');
        //     }
        //   });

        // Listen to router events to update sidebar visibility on route changes
        this.router.events.pipe(
            filter((event): event is NavigationEnd => event instanceof NavigationEnd)
        ).subscribe((event: NavigationEnd) => {
            // Check if the current route is 'Family Tree 2' or 'exhibit'
            if (event.urlAfterRedirects.includes('/family-tree-2') || event.urlAfterRedirects.includes('/exhibit')) {
                this.hideSidebar = true; // Hide the sidebar
            } else {
                this.hideSidebar = false; // Show the sidebar for other routes
            }
        });

        this.router.events.pipe(
            filter((event): event is NavigationEnd => event instanceof NavigationEnd)
        ).subscribe((event: NavigationEnd) => {
            // Check if the current route is 'Family Tree 2' or 'exhibit'
            if (event.urlAfterRedirects.includes('/family-tree-2') || event.urlAfterRedirects.includes('/exhibit') || this.router.url.includes('/asset-transferring') || this.router.url.includes('/legal-form')) {
                this.hideStageDropdown = true; // Hide the sidebar
            } else {
                this.hideStageDropdown = false; // Show the sidebar for other routes
            }
        });


        this.id = this.route.snapshot.paramMap.get('id');
        if (this.id != null) {

            this.getMatterByIdByFetch(this.id);

        }
        
        // Subscribe to read-only mode changes
        this.currentUserService.user$.subscribe(user => {
            this.isReadOnlyMode = user.isReadOnlyMode || user.isTrialExpired || false;
            this.isMatterClosed = user.isMatterClosed || false;
        });


    }

    formatAddress(address: any): string {
        if (!address) {
            return 'N/A';
        }
    
        const { streetAddress, city, county, state, zipCode } = address;
        const street = streetAddress?.trim();
        const cityTrimmed = city?.trim();
        const countyTrimmed = county?.trim();
        const formattedStateZip = [state?.trim(), zipCode?.trim()].filter((p) => p).join(' ');
        const parts = [street, cityTrimmed, formattedStateZip, countyTrimmed].filter((part) => part && part !== "");
    
        return parts.length > 0 ? parts.join(", ") : 'N/A';
    }

    clientEmail!: string
    openEditProfileModal(event: boolean): void {

        const panelClass = ['addMatterModal', 'kpModalWrapper'];
        const dialogRef = this.dialog.open(ProfileModalComponent, {
            panelClass: panelClass,
            data: {
                hasEdit: true,
                type: 'profile',
                title: 'Edit',
                value: this.matterDetails,
            },
        });

        const dialogSubmitSubscription =
            dialogRef.componentInstance.submitClicked.subscribe((res: any) => {

                dialogSubmitSubscription.unsubscribe();
                this.dialog.closeAll();
                this.getMatterByIdByFetch(this.id);
            });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
        const elem = document.getElementById('layoutMain');
        elem?.classList.remove('gap-0');
        
        // Reset isReadOnlyMode based on subscription when leaving matter detail
        const user = this.currentUserService.getCurrentUser();
        const isReadOnlyFromSubscription = user.isTrialExpired || false;
        this.currentUserService.setProperty('isReadOnlyMode', isReadOnlyFromSubscription);
        this.currentUserService.setProperty('isMatterClosed', false);
    }


    async getMatterByIdByFetchSecond(id: string | null) {
        const response = await fetch(
            this._apiService.ConfigurationModel.apiGateWayUrl,
            {
                method: 'POST',
                headers: {
                    'content-type': 'application/json',
                    tenantId: this._apiService.ConfigurationModel.tenantId,
                    Authorization: 'Bearer ' + this._apiService.ConfigurationModel.token,
                },
                body: JSON.stringify({
                    query: Get_MATTER_BY_ID_FETCH,
                    variables: {
                        id: this.id,
                    },
                }),
            }
        );
        const rsponseBody = await response.json();

        this.matterDetails = rsponseBody.data.mattersById;
        if (this.matterDetails.openingSurvey != null && this.matterDetails.openingSurvey.decedentInformation != null && this.matterDetails.openingSurvey.decedentInformation.decedentAddress != null) {
            this.matterDetails.matterCountry = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.country;
        }
        if (this.matterDetails.openingSurvey != null && this.matterDetails.openingSurvey.decedentInformation != null && this.matterDetails.openingSurvey.decedentInformation.decedentAddress != null) {
            this.matterDetails.matterCity = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.city;
        }
        if (this.matterDetails.openingSurvey != null && this.matterDetails.openingSurvey.decedentInformation != null && this.matterDetails.openingSurvey.decedentInformation.decedentAddress != null) {
            this.matterDetails.matterStreetAddress = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.streetAddress1;
        }
        if (this.matterDetails.openingSurvey != null && this.matterDetails.openingSurvey.decedentInformation != null && this.matterDetails.openingSurvey.decedentInformation.decedentAddress != null) {
            this.matterDetails.matterCounty = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.county;
        }
        if (this.matterDetails.openingSurvey != null && this.matterDetails.openingSurvey.decedentInformation != null && this.matterDetails.openingSurvey.decedentInformation.decedentAddress != null) {
            this.matterDetails.matterState = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.state;
        }
        if (this.matterDetails.openingSurvey != null && this.matterDetails.openingSurvey.decedentInformation != null && this.matterDetails.openingSurvey.decedentInformation.decedentAddress != null) {
            this.matterDetails.matterZipCode = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.zipCode;
        }

        if (this.matterDetails.openingSurvey != null && this.matterDetails.openingSurvey.decedentInformation != null && this.matterDetails.openingSurvey.decedentInformation.decedentAddress != null) {
            this.matterDetails.matterPostalOffice = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.postalOffice;
        }
        if (this.matterDetails.openingSurvey != null && this.matterDetails.openingSurvey.decedentInformation != null && this.matterDetails.openingSurvey.decedentInformation.decedentAddress != null) {
            this.matterDetails.matterCounty = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.county;
        }

        if (this.matterDetails.openingSurvey != null && this.matterDetails.openingSurvey.decedentContactInformation != null) {
            if (this.matterDetails.openingSurvey.decedentContactInformation.firstName != null && this.matterDetails.openingSurvey.decedentContactInformation.firstName != ""
                && this.matterDetails.openingSurvey.decedentContactInformation.lastName != null && this.matterDetails.openingSurvey.decedentContactInformation.lastName != "") {
                this.matterDetails.client.firstName = this.matterDetails.openingSurvey.decedentContactInformation.firstName;
                this.matterDetails.client.lastName = this.matterDetails.openingSurvey.decedentContactInformation.lastName;
                if (this.matterDetails.openingSurvey.decedentContactInformation.middleName != null)
                    this.matterDetails.client.middleName = this.matterDetails?.openingSurvey?.decedentContactInformation?.middleName;

                if (this.matterDetails.openingSurvey.decedentContactInformation.emails != null &&
                    this.matterDetails.openingSurvey.decedentContactInformation.emails != undefined &&
                    this.matterDetails.openingSurvey.decedentContactInformation.emails?.length > 0) {
                    this.matterDetails.client.emailAddress = this.matterDetails?.openingSurvey?.decedentContactInformation.emails[0].emailAddress != null ? this.matterDetails.openingSurvey.decedentContactInformation.emails[0].emailAddress : this.matterDetails.client.emailAddress;
                }
                if (this.matterDetails.openingSurvey.decedentContactInformation.phoneNumbers != null &&
                    this.matterDetails.openingSurvey.decedentContactInformation.phoneNumbers != undefined &&
                    this.matterDetails.openingSurvey.decedentContactInformation.phoneNumbers?.length > 0) {
                    this.matterDetails.client.primaryPhoneNumber = this.matterDetails?.openingSurvey?.decedentContactInformation.phoneNumbers[0].phoneNumber != null ? this.matterDetails.openingSurvey.decedentContactInformation.phoneNumbers[0].phoneNumber : this.matterDetails.client.primaryPhoneNumber;
                }
                if (this.matterDetails.openingSurvey.decedentContactInformation.addresses != null &&
                    this.matterDetails.openingSurvey.decedentContactInformation.addresses != undefined &&
                    this.matterDetails.openingSurvey.decedentContactInformation.addresses?.length > 0) {
                    this.matterDetails.client.streetAddress = this.matterDetails?.openingSurvey?.decedentContactInformation.addresses[0].streetAddress1 != null ? this.matterDetails.openingSurvey.decedentContactInformation.addresses[0].streetAddress1 : this.matterDetails.client.streetAddress;
                    this.matterDetails.client.city = this.matterDetails?.openingSurvey?.decedentContactInformation.addresses[0].city != null ? this.matterDetails.openingSurvey.decedentContactInformation.addresses[0].city : this.matterDetails.client.city;
                    this.matterDetails.client.state = this.matterDetails?.openingSurvey?.decedentContactInformation.addresses[0].state != null ? this.matterDetails.openingSurvey.decedentContactInformation.addresses[0].state : this.matterDetails.client.state;
                    this.matterDetails.client.zipCode = this.matterDetails?.openingSurvey?.decedentContactInformation.addresses[0].zipCode != null ? this.matterDetails.openingSurvey.decedentContactInformation.addresses[0].zipCode : this.matterDetails.client.zipCode;
                    this.matterDetails.client.country = this.matterDetails?.openingSurvey?.decedentContactInformation.addresses[0].country != null ? this.matterDetails.openingSurvey.decedentContactInformation.addresses[0].country : this.matterDetails.client.country;
                }
            }
        }
        if (this.matterDetails.client.middleName == '')
            this.clientName = this.matterDetails.client.firstName + ' ' + this.matterDetails.client.lastName;
        else
            this.clientName =
                this.matterDetails.client.firstName +
                ' ' +
                this.matterDetails.client.middleName +
                ' ' +
                this.matterDetails.client.lastName;


        if (this.matterDetails.matterCounty == null) {
            this.matterDetails.matterCounty = '';
        }
        if (this.matterDetails.stage == "Opening" && this.matterDetails.stageStatus == "Filing") {
            this.isOpeningSurveyFillingVisible = true;
            this.isInventorySurveyFillingVisible = false;
            this.isAccountingSurveyFillingVisible = false;
        }
        else if (this.matterDetails.stage == "Inventory" && this.matterDetails.stageStatus == "Filed On") {
            this.isOpeningSurveyFillingVisible = false;
            this.isInventorySurveyFillingVisible = true;
            this.isAccountingSurveyFillingVisible = false;
        }
        else if (this.matterDetails.stage == "Accounting" && this.matterDetails.stageStatus == "Completed") {
            this.isOpeningSurveyFillingVisible = false;
            this.isInventorySurveyFillingVisible = false;
            this.isAccountingSurveyFillingVisible = true;
        }
        else {
            this.isOpeningSurveyFillingVisible = false;
            this.isInventorySurveyFillingVisible = false;
            this.isAccountingSurveyFillingVisible = false;
        }

        this._sideBaseService.MatterModel = this.matterDetails;
        this.stage = this.matterDetails.stage;
        this.stageStatus = this.matterDetails.stageStatus;
        this.isArchive = this.matterDetails.isArchive;
        this.isActive = this.matterDetails.isArchive;
        this.updatedOn = this.matterDetails.uploadedOn;
        this.clientEmail = this.matterDetails.client.emailAddress
        const date = new Date(this.updatedOn);
        const currentDate = new Date();
        this.days = Math.floor(
            (currentDate.getTime() - date.getTime()) / 1000 / 60 / 60 / 24
        );
        if (this.days == -1) {
            this.days = 0;
        }
        setTimeout(() => {
            this._apiService.setLoading(false);
        }, 2000);

        // }

        //  this._apiService.setLoading(false)
    }


    async getMatterByIdByFetch(id: string | null) {

        const response = await fetch(
            this._apiService.ConfigurationModel.apiGateWayUrl,
            {
                method: 'POST',
                headers: {
                    'content-type': 'application/json',
                    tenantId: this._apiService.ConfigurationModel.tenantId,
                    Authorization: 'Bearer ' + this._apiService.ConfigurationModel.token,
                },
                body: JSON.stringify({
                    query: Get_MATTER_BY_ID_FETCH,
                    variables: {
                        id: this.id,
                    },
                }),
            }
        );
        const rsponseBody = await response.json();

        if (this._apiService.ConfigurationModel.tenantId == undefined || this._apiService.ConfigurationModel.tenantId == null) {
            this._apiService.ConfigurationModel.tenantId = localStorage.getItem("tenantIdNotNull")!;
        }
        this._apiService.setLoading(true);
        this.matterDetails = rsponseBody.data.mattersById;
        if (this.matterDetails.openingSurvey != null && this.matterDetails.openingSurvey.decedentInformation != null && this.matterDetails.openingSurvey.decedentInformation.decedentAddress != null) {
            this.matterDetails.matterCountry = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.country;
        }
        if (this.matterDetails.openingSurvey != null && this.matterDetails.openingSurvey.decedentInformation != null && this.matterDetails.openingSurvey.decedentInformation.decedentAddress != null) {
            this.matterDetails.matterCity = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.city;
        }
        if (this.matterDetails.openingSurvey != null && this.matterDetails.openingSurvey.decedentInformation != null && this.matterDetails.openingSurvey.decedentInformation.decedentAddress != null) {
            this.matterDetails.matterStreetAddress = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.streetAddress1;
        }
        if (this.matterDetails.openingSurvey != null && this.matterDetails.openingSurvey.decedentInformation != null && this.matterDetails.openingSurvey.decedentInformation.decedentAddress != null) {
            this.matterDetails.matterCounty = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.county;
        }
        if (this.matterDetails.openingSurvey != null && this.matterDetails.openingSurvey.decedentInformation != null && this.matterDetails.openingSurvey.decedentInformation.decedentAddress != null) {
            this.matterDetails.matterState = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.state;
        }
        if (this.matterDetails.openingSurvey != null && this.matterDetails.openingSurvey.decedentInformation != null && this.matterDetails.openingSurvey.decedentInformation.decedentAddress != null) {
            this.matterDetails.matterZipCode = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.zipCode;
        }
        if (this.matterDetails.openingSurvey != null && this.matterDetails.openingSurvey.decedentInformation != null && this.matterDetails.openingSurvey.decedentInformation.decedentAddress != null) {
            this.matterDetails.matterPostalOffice = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.postalOffice;
        }
        if (this.matterDetails.openingSurvey != null && this.matterDetails.openingSurvey.decedentInformation != null && this.matterDetails.openingSurvey.decedentInformation.decedentAddress != null) {
            this.matterDetails.matterCounty = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.county;
        }

        if (this.matterDetails.openingSurvey != null && this.matterDetails.openingSurvey.decedentContactInformation != null) {
            if (this.matterDetails.openingSurvey.decedentContactInformation.firstName != null && this.matterDetails.openingSurvey.decedentContactInformation.firstName != ""
                && this.matterDetails.openingSurvey.decedentContactInformation.lastName != null && this.matterDetails.openingSurvey.decedentContactInformation.lastName != "") {
                this.matterDetails.client.firstName = this.matterDetails.openingSurvey.decedentContactInformation.firstName;
                this.matterDetails.client.lastName = this.matterDetails.openingSurvey.decedentContactInformation.lastName;
                if (this.matterDetails.openingSurvey.decedentContactInformation.middleName != null)
                    this.matterDetails.client.middleName = this.matterDetails?.openingSurvey?.decedentContactInformation?.middleName;

                if (this.matterDetails.openingSurvey.decedentContactInformation.emails != null &&
                    this.matterDetails.openingSurvey.decedentContactInformation.emails != undefined &&
                    this.matterDetails.openingSurvey.decedentContactInformation.emails?.length > 0) {
                    this.matterDetails.client.emailAddress = this.matterDetails?.openingSurvey?.decedentContactInformation.emails[0].emailAddress != null ? this.matterDetails.openingSurvey.decedentContactInformation.emails[0].emailAddress : this.matterDetails.client.emailAddress;
                }
                if (this.matterDetails.openingSurvey.decedentContactInformation.phoneNumbers != null &&
                    this.matterDetails.openingSurvey.decedentContactInformation.phoneNumbers != undefined &&
                    this.matterDetails.openingSurvey.decedentContactInformation.phoneNumbers?.length > 0) {
                    this.matterDetails.client.primaryPhoneNumber = this.matterDetails?.openingSurvey?.decedentContactInformation.phoneNumbers[0].phoneNumber != null ? this.matterDetails.openingSurvey.decedentContactInformation.phoneNumbers[0].phoneNumber : this.matterDetails.client.primaryPhoneNumber;
                }
                if (this.matterDetails.openingSurvey.decedentContactInformation.addresses != null &&
                    this.matterDetails.openingSurvey.decedentContactInformation.addresses != undefined &&
                    this.matterDetails.openingSurvey.decedentContactInformation.addresses?.length > 0) {
                    this.matterDetails.client.streetAddress = this.matterDetails?.openingSurvey?.decedentContactInformation.addresses[0].streetAddress1 != null ? this.matterDetails.openingSurvey.decedentContactInformation.addresses[0].streetAddress1 : this.matterDetails.client.streetAddress;
                    this.matterDetails.client.city = this.matterDetails?.openingSurvey?.decedentContactInformation.addresses[0].city != null ? this.matterDetails.openingSurvey.decedentContactInformation.addresses[0].city : this.matterDetails.client.city;
                    this.matterDetails.client.state = this.matterDetails?.openingSurvey?.decedentContactInformation.addresses[0].state != null ? this.matterDetails.openingSurvey.decedentContactInformation.addresses[0].state : this.matterDetails.client.state;
                    this.matterDetails.client.zipCode = this.matterDetails?.openingSurvey?.decedentContactInformation.addresses[0].zipCode != null ? this.matterDetails.openingSurvey.decedentContactInformation.addresses[0].zipCode : this.matterDetails.client.zipCode;
                    this.matterDetails.client.country = this.matterDetails?.openingSurvey?.decedentContactInformation.addresses[0].country != null ? this.matterDetails.openingSurvey.decedentContactInformation.addresses[0].country : this.matterDetails.client.country;
                }
            }
        }

        if (this.matterDetails.client.middleName == '')
            this.clientName = this.matterDetails.client.firstName + ' ' + this.matterDetails.client.lastName;
        else
            this.clientName =
                this.matterDetails.client.firstName +
                ' ' +
                this.matterDetails.client.middleName +
                ' ' +
                this.matterDetails.client.lastName;

        if (this.matterDetails.matterCounty == null) {
            this.matterDetails.matterCounty = "";
        }
        this._sideBaseService.MatterModel = this.matterDetails;
        this.stage = this.matterDetails.stage;
        this.stageStatus = this.matterDetails.stageStatus;
        this.isArchive = this.matterDetails.isArchive;
        this.isActive = this.matterDetails.isArchive;
        this.updatedOn = this.matterDetails.uploadedOn;
        this.clientEmail = this.matterDetails.client.emailAddress
        
        // Update read-only mode and matter closed status in CurrentUserService based on isArchive status
        this.currentUserService.setProperty('isReadOnlyMode', this.matterDetails.isArchive);
        this.currentUserService.setProperty('isMatterClosed', this.matterDetails.isArchive);
        
        const date = new Date(this.updatedOn);
        const currentDate = new Date();
        this.changeStageStatusOnLoad()
        this.getS3BucketConfigurationFetch();

        this.days = Math.floor(
            (currentDate.getTime() - date.getTime()) / 1000 / 60 / 60 / 24
        );
        if (this.days == -1) {
            this.days = 0;
        }


        if (this.matterDetails.client.streetAddress != "" && this.matterDetails.client.streetAddress != null) {
            this.address += this.matterDetails.client.streetAddress + ", ";
        }
        if (this.matterDetails.client.city != "" && this.matterDetails.client.city != null) {
            this.address += this.matterDetails.client.city + ", ";
        }
        if (this.matterDetails.client.state != "" && this.matterDetails.client.state != null) {
            this.address += this.matterDetails.client.state + " ";
        }
        if (this.matterDetails.client.zipCode != "" && this.matterDetails.client.zipCode != null) {
            this.address += this.matterDetails.client.zipCode + ", ";
        }
        if (this.matterDetails.client.county != "" && this.matterDetails.client.county != null) {
            this.address += this.matterDetails.client.county + ", ";
        }

        /*For Removing Last Comma from Address String.*/
        var n = this.address.lastIndexOf(",");
        var a = this.address.substring(0, n)
        this.address = a;
        this.settingStageStatusValues(true);

        if (this.matterDetails.stage == "Opening" && this.matterDetails.stageStatus == "Filing") {
            this.isOpeningSurveyFillingVisible = true;
            this.isInventorySurveyFillingVisible = false;
            this.isAccountingSurveyFillingVisible = false;
        }
        else if (this.matterDetails.stage == "Inventory" && this.matterDetails.stageStatus == "Filing") {
            this.isOpeningSurveyFillingVisible = false;
            this.isInventorySurveyFillingVisible = true;
            this.isAccountingSurveyFillingVisible = false;
        }
        else if (this.matterDetails.stage == "Accounting" && this.matterDetails.stageStatus == "Completed") {
            this.isOpeningSurveyFillingVisible = false;
            this.isInventorySurveyFillingVisible = false;
            this.isAccountingSurveyFillingVisible = true;
        }
        else {
            this.isOpeningSurveyFillingVisible = false;
            this.isInventorySurveyFillingVisible = false;
            this.isAccountingSurveyFillingVisible = false;
        }

        this.createdOn = this.datePipe.transform(this.matterDetails.createdOn, 'MMMM dd, yyyy') || '';
        this.changeStageStatusOnLoad();
        setTimeout(() => {
            this._apiService.setLoading(false);
        }, 2000);

        // }

        //  this._apiService.setLoading(false)
    }

    settingStageStatusValues(isFromLoad: boolean) {
        this.stageStatuses = [];
        if (this.stage == 'Opening') {
            if (!isFromLoad) {
                this.stageStatus = 'Survey';
            }
            this.stageStatuses.push(
                { id: 'Survey', value: 'Survey' },
                { id: 'Review', value: 'Review' },
                { id: 'Document Signing', value: 'Document Signing' },
                { id: 'Filing', value: 'Filing' }
            );
        }
        else if (this.stage == 'Inventory') {
            if (!isFromLoad) {
                this.stageStatus = 'Survey';
            }
            this.stageStatuses.push(
                { id: 'Survey', value: 'Survey' },
                { id: 'Review', value: 'Review' },
                { id: 'Document Signing', value: 'Document Signing' },
                { id: 'Filed On', value: 'Filed On' },
            );
        }
        else if (this.stage == 'Accounting') {
            if (!isFromLoad) {
                this.stageStatus = 'Pending';
            }
            this.stageStatuses.push(
                { id: 'Pending', value: 'Pending' },
                { id: 'In-progress', value: 'In-progress' },
                { id: 'Completed', value: 'Completed' }

            );
        }
        else if (this.stage == 'Asset Transfer') {
            if (!isFromLoad) {
                this.stageStatus = 'Pending';
            }
            this.stageStatuses.push(
                { id: 'Pending', value: 'Pending' },
                { id: 'In-progress', value: 'In-progress' },
                { id: 'Completed', value: 'Completed' }
            );
        }
    }

    async changeStageStatus() {
        console.log(this.matterDetails.stageStatus);
        if (this.stage == "Opening" && this.stageStatus == "Filing") {
            this.isOpeningSurveyFillingVisible = true;
            this.isInventorySurveyFillingVisible = false;
            this.isAccountingSurveyFillingVisible = false;
        }
        else if (this.matterDetails.stage == "Inventory" && this.matterDetails.stageStatus == "Filed On") {
            this.isOpeningSurveyFillingVisible = false;
            this.isInventorySurveyFillingVisible = true;
            this.isAccountingSurveyFillingVisible = false;
        }
        else if (this.matterDetails.stage == "Accounting" && this.matterDetails.stageStatus == "Filing") {
            this.isOpeningSurveyFillingVisible = false;
            this.isInventorySurveyFillingVisible = false;
            this.isAccountingSurveyFillingVisible = true;
        }
        else {

            this.isOpeningSurveyFillingVisible = false;
            this.isInventorySurveyFillingVisible = false;
            this.isAccountingSurveyFillingVisible = false;
        }
        this.submitted = false;
        this.onSubmit();
    }


    async changeStageStatusOnLoad() {
        if (this.stage == "Opening" && this.stageStatus == "Filing") {
            this.isOpeningSurveyFillingVisible = true;
            this.isInventorySurveyFillingVisible = false;
            this.isAccountingSurveyFillingVisible = false;
        }
        else if (this.matterDetails.stage == "Inventory" && this.matterDetails.stageStatus == "Filed On") {
            this.isOpeningSurveyFillingVisible = false;
            this.isInventorySurveyFillingVisible = true;
            this.isAccountingSurveyFillingVisible = false;
        }
        else if (this.matterDetails.stage == "Accounting" && this.matterDetails.stageStatus == "Filing") {
            this.isOpeningSurveyFillingVisible = false;
            this.isInventorySurveyFillingVisible = false;
            this.isAccountingSurveyFillingVisible = true;
        }
        else {

            this.isOpeningSurveyFillingVisible = false;
            this.isInventorySurveyFillingVisible = false;
            this.isAccountingSurveyFillingVisible = false;
        }
    }
    async onSubmit() {
        if (this.submitted) {
            return;
        }
        this.submitted = true;
        var grphQlmodel = this.getModelBinding();
        grphQlmodel.stage = this.stage;
        grphQlmodel.stageStatus = this.stageStatus;
        grphQlmodel.isArchive = this.isArchive;
        grphQlmodel.inventorySurveyFillingDate = this._dateUtils.formatDateForStorage(this.matterDetails.inventorySurveyFillingDate);
        grphQlmodel.accountingSurveyFillingDate = this._dateUtils.formatDateForStorage(this.matterDetails.accountingSurveyFillingDate);
        grphQlmodel.openingSurveyFillingDate = this._dateUtils.formatDateForStorage(this.matterDetails.openingSurveyFillingDate);
        this.toast = {
            message: 'Matter Updated Successfully!!',
            title: 'Updated',
            type: 's',
            ic: {
                timeOut: 2500,
                closeButton: true,
            } as IndividualConfig,
        };

        const response = await fetch(
            this._apiService.ConfigurationModel.apiGateWayUrl,
            {
                method: 'POST',
                headers: {
                    'content-type': 'application/json',
                    tenantId: this._apiService.ConfigurationModel.tenantId,
                    Authorization: 'Bearer ' + this._apiService.ConfigurationModel.token,
                },
                body: JSON.stringify({
                    query: UPDATE_MATTER_FETCH,
                    variables: {
                        model: grphQlmodel,
                    },
                }),
            }
        );
        const rsponseBody = await response.json();
        if (rsponseBody.data.updateMatter != null) {
            this.toastr.success(this.toast.message, this.toast.title, this.toast.ic);
            location.reload();
        } else {
            this.submitted = false;
        }
    }

    getModelBinding(): MatterEditUpsertInput {
        let model = new MatterEditUpsertInput();

        model.id = this.matterDetails.iid;
        model.matterType = this.matterDetails.matterType;
        model.matterName = this.matterDetails.matterName;
        model.matterId = this.matterDetails.matterId;
        model.courtId = this.matterDetails.courtId;
        model.attorneyId = this.matterDetails.attorneyId;
        model.streetAddress = this.matterDetails.client.streetAddress;
        model.city = this.matterDetails.client.city;
        model.state = this.matterDetails.client.state;
        model.zipCode = this.matterDetails.client.zipCode;
        model.dateOfDeath = this.matterDetails.dateOfDeath;
        model.caseNumber = this.matterDetails.caseNumber;
        model.county = this.matterDetails.county;
        model.judgeId = this.matterDetails.judgeId;
        model.clientFirstName = this.matterDetails.client.firstName;
        model.clientMiddleName = this.matterDetails.client.middleName;
        model.clientLastName = this.matterDetails.client.lastName;
        model.emailAddress = this.matterDetails.client.emailAddress;
        model.primaryPhoneNumber = this.matterDetails.client.primaryPhoneNumber;
        model.createdOn = this.matterDetails.createdOn;
        model.stage = this.matterDetails.stage;
        model.stageStatus = this.matterDetails.stageStatus;
        model.openingSurveyFillingDate = this.matterDetails.openingSurveyFillingDate;
        model.inventorySurveyFillingDate = this.matterDetails.inventorySurveyFillingDate;
        model.accountingSurveyFillingDate = this.matterDetails.accountingSurveyFillingDate;
        model.matterCounty = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.county;
        model.matterStreetAddress = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.streetAddress1;
        model.matterCity = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.city;
        model.matterZipCode = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.zipCode;
        model.matterState = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.state;
        model.matterCountry = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.country;
        model.matterPostalOffice = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.postalOffice;
        model.dateOfBirth = this.matterDetails.dateOfBirth;
        model.country = this.matterDetails.client.country;
        model.signingAuthority = this.matterDetails.signingAuthority;
        model.docketField = this.matterDetails.docketField;
        model.postalOffice = this.matterDetails.client.postalOffice;
        return model;
    }

    changeStatusOfMatter(status: boolean) {
        this.submitted = false;
        if (status == true) {
            this.openConfirmationDialog(status);
        } else {
            this.openConfirmationDialog(status);
        }
    }

    async getS3BucketConfigurationFetch() {
        const environmentNameFromConfig = localStorage.getItem('environmenrName');
        this.environmentName = environmentNameFromConfig!;

        if (this.environmentName == "Development" || this.environmentName == "STAGE" || this.environmentName == "QA" || this.environmentName == "DEV") {
            this.environmentName = "QA"
        }
        else {
            this.environmentName = "PROD"
        }
        const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId
            },
            body: JSON.stringify({
                query: Get_S3_BUCKET_CONFIGURATION_FETCH,
                variables: {
                    environment: this.environmentName,
                },
            })
        })
        const rsponseBody = await response.json();
        if (rsponseBody.data.s3BucketConfigList != null && rsponseBody.data.s3BucketConfigList.length > 0) {
            this.s3BucketModel = rsponseBody.data.s3BucketConfigList[0] as IS3BucketModel;
            this.s3BucketModel.accessKeyID = this._encrption.DecryptURL(this.s3BucketModel.accessKeyID);
            this.s3BucketModel.secretAccessKey = this._encrption.DecryptURL(this.s3BucketModel.secretAccessKey);
            this._sideBaseService.MatterModel.s3Bucket = this.s3BucketModel;
        }
        return rsponseBody.data;
    }

    onDateChangeBirth(event: any, filingFrom: string) {

        console.log(event);
        this.onSubmit();
    }
    openConfirmationDialog(status: boolean): void {

        const dialogRef = this.dialog.open(ConfirmPopUpComponent, {
            width: '480px', // Adjust the width as needed
            data: {

                matterName: this.matterDetails.matterName,
                status: status
            },
        });

        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                this.isArchive = status;
                this.onSubmit();
                this.getMatterByIdByFetch(this.id);
            } else {


                this.dialog.closeAll();
            }
        });
    }



    async getMatterByIdByAccounting(id: string | null) {
        const response = await fetch(
            this._apiService.ConfigurationModel.apiGateWayUrl,
            {
                method: 'POST',
                headers: {
                    'content-type': 'application/json',
                    tenantId: this._apiService.ConfigurationModel.tenantId,
                    Authorization: 'Bearer ' + this._apiService.ConfigurationModel.token,
                },
                body: JSON.stringify({
                    query: Get_ACCOUNTING,
                    variables: {
                        id: this.id,
                    },
                }),
            }
        );
        const rsponseBody = await response.json();

        this.accountingDetails = rsponseBody.data.accountSurvey;
        if (this.accountingDetails != null) {
            this.matterDetails.accountingSurvey = this.accountingDetails;

        }

        setTimeout(() => {
            this._apiService.setLoading(false);
        }, 2000);

        // }

        //  this._apiService.setLoading(false)
    }


}
