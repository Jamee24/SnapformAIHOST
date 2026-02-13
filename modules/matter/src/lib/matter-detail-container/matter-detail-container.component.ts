import { Component, OnInit, OnDestroy, ViewChild, ElementRef, HostListener } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatterDetailService } from '../services/matter-detail.service';
import { CommonModule } from '@angular/common';
import { AvtarComponent, CalculateCountPipe, DropdownComponent, ToastService, TooltipDirective, PhoneNumberPipe, AddressPipe } from '@kingprobate/modules/shared/ui';
import { ApiService } from 'src/services/apiService.service';
import { IconsComponent } from '@kingprobate/modules/icons';
import { ProfileModalComponent } from '@kingprobate/modules/add-matter';
import { MatDialog } from '@angular/material/dialog';
import { SidebarService } from '../services/sidebar.service';
import { MatterEditUpsertInput } from 'modules/models/matterUpsertInput';
import { SurveyEventHandlerService } from '../services/survey-event-handler.service';
import { Subject, takeUntil } from 'rxjs';
import { PRIVACY_POLICY_COUNT_KEYS, CLIENT_INFORMATION_COUNT_KEYS, CLIENT_OBJ_COUNT_KEYS, DECEDENT_INFO_COUNT_KEYS, DECEDENT_ASSETS_COUNT_KEYS, HEIRS_COUNT_KEYS, OPENING_DOCUMENTS_COUNT_KEYS, OPENING_USER_INTERVIEW_COUNT_KEYS, ADDITTIONAL_ASSETS_COUNT_KEYS, DECEDENT_DEPT_COUNT_KEYS, INVENTORY_DOCUMENTS_COUNT_KEYS, INVENTORY_USER_INTERVIEW_COUNT_KEYS, NEWLY_DISCOVERED_COUNT_KEYS, ACCOUNTING_DOCUMENTS_COUNT_KEYS, RECEIPTS_COUNT_KEYS, DISBURSEMENT_COUNT_KEYS, ACCOUNTING_USER_INTERVIEW_COUNT_KEYS, IGNORED_QUESTION_FOR_INVENTORY_USER_INTERVIEW, IGNORED_QUESTION_FOR_OPENING_USER_INTERVIEW } from '../matters.constant';
import { SAVE_SURVEY_LINK_MUTATION } from '../GraphQL/mutation';
import { CurrentUserService } from 'src/services/current-user.service';

@Component({
  selector: 'app-matter-detail-container',
  standalone: true,
  imports: [CommonModule, IconsComponent, AvtarComponent, RouterModule, TooltipDirective, PhoneNumberPipe, AddressPipe, CalculateCountPipe, DropdownComponent],
  templateUrl: './matter-detail-container.component.html',
  styleUrls: ['./matter-detail-container.component.scss']
})
export class MatterDetailContainerComponent implements OnInit, OnDestroy {
  @ViewChild('clientDetailsContainer', { static: false }) clientDetailsContainer!: ElementRef;
  
  id: string | null = null;
  matterData: any = null;
  showClientDetails: boolean = false;
  activeMenuItem: string = 'matter-details';
  activeSubMenuItem: string = 'opening-survey';
  activeNestedItem: string = 'opening-privacy-policy';
  // Survey Forms nested menu states
  showSurveyForms: boolean = false;
  showOpeningSurvey: boolean = true;
  showInventorySurvey: boolean = false;
  showNewlyDiscoveredAssets: boolean = false;
  showAccountingSurvey: boolean = false;
  private readonly destroy$ = new Subject<void>();
  private surveyEventApiCalled: boolean = false;
  // nested survey tabs definitions
  openingSurveyTabs: any = [
    { key: 'opening-privacy-policy', label: 'Privacy Policy', total: 1, configList: PRIVACY_POLICY_COUNT_KEYS },
    { key: 'opening-client-information', label: 'Client Information', total: 5, configList: CLIENT_INFORMATION_COUNT_KEYS },
    { key: 'opening-decedent-information', label: "Decedent's Information", total: 2, configList: DECEDENT_INFO_COUNT_KEYS },
    { key: 'opening-decedent-assets', label: "Decedent's Assets", total: 12, configList: DECEDENT_ASSETS_COUNT_KEYS },
    { key: 'opening-heirs', label: 'Heirs (Next Of Kin)', total: 3, configList: HEIRS_COUNT_KEYS },
    { key: 'opening-documents', label: 'Documents', total: 2, configList: OPENING_DOCUMENTS_COUNT_KEYS },
    { key: 'opening-user-interview', label: 'User Interview', total: 10, configList: OPENING_USER_INTERVIEW_COUNT_KEYS, ignoredList: IGNORED_QUESTION_FOR_OPENING_USER_INTERVIEW }
  ];

  inventorySurveyTabs: any = [
    { key: 'inventory-privacy-policy', label: 'Privacy Policy', total: 1, configList: PRIVACY_POLICY_COUNT_KEYS, ignoredList: [] },
    { key: 'inventory-client-information', label: 'Client Information', total: 5, configList: CLIENT_INFORMATION_COUNT_KEYS, ignoredList: [] },
    { key: 'inventory-additional-assets', label: 'Additional Assets', total: 9, configList: ADDITTIONAL_ASSETS_COUNT_KEYS, ignoredList: [] },
    { key: 'inventory-decedent-debt', label: 'Decedent Debt', total: 14, configList: DECEDENT_DEPT_COUNT_KEYS, ignoredList: [] },
    { key: 'inventory-documents', label: 'Documents', total: 9, configList: INVENTORY_DOCUMENTS_COUNT_KEYS, ignoredList: [] },
    { key: 'inventory-user-interview', label: 'User Interview', total: 10, configList: INVENTORY_USER_INTERVIEW_COUNT_KEYS, ignoredList: IGNORED_QUESTION_FOR_INVENTORY_USER_INTERVIEW }
  ];

  newlyDiscoveredSurveyTabs: any = [
    { key: 'newly-privacy-policy', label: 'Privacy Policy', total: 1, configList: PRIVACY_POLICY_COUNT_KEYS },
    { key: 'newly-client-information', label: 'Client Information', total: 5, configList: CLIENT_INFORMATION_COUNT_KEYS },
    { key: 'newly-discovered-assets', label: 'Newly Discovered Assets', total: 11, configList: NEWLY_DISCOVERED_COUNT_KEYS }
  ];

  accountingSurveyTabs: any = [
    { key: 'accounting-privacy-policy', label: 'Privacy Policy', total: 1, configList: PRIVACY_POLICY_COUNT_KEYS },
    { key: 'accounting-client-information', label: 'Client Information', total: 5, configList: CLIENT_INFORMATION_COUNT_KEYS },
    { key: 'accounting-documents', label: 'Documents', total: 5, configList: ACCOUNTING_DOCUMENTS_COUNT_KEYS },
    { key: 'accounting-receipts', label: 'Receipts', total: 6, configList: RECEIPTS_COUNT_KEYS },
    { key: 'accounting-disbursement', label: 'Disbursement', total: 9, configList: DISBURSEMENT_COUNT_KEYS },
    { key: 'accounting-user-interview', label: 'User Interview', total: 17, configList: ACCOUNTING_USER_INTERVIEW_COUNT_KEYS }
  ];

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly matterDetailService: MatterDetailService,
    private readonly toast: ToastService,
    private readonly _apiService: ApiService,
    public dialog: MatDialog,
    private readonly _sideBaseService: SidebarService,
    private readonly surveyEventHandler: SurveyEventHandlerService,
    private readonly currentUserService: CurrentUserService
  ) {
    this.id = this.route.snapshot.paramMap.get('id');  
  }

  ngOnInit(): void {
    this._apiService.setLoading(true);
    
    // Retrieve all menu states from localStorage
    this.activeMenuItem = localStorage.getItem('activeMenuItem') || 'matter-details';
    this.activeSubMenuItem = localStorage.getItem('activeSubMenuItem') || 'opening-survey';
    this.activeNestedItem = localStorage.getItem('activeNestedItem') || 'opening-privacy-policy';
    this.showSurveyForms = localStorage.getItem('showSurveyForms') === 'true';
    this.showOpeningSurvey = localStorage.getItem('showOpeningSurvey') === 'true';
    this.showInventorySurvey = localStorage.getItem('showInventorySurvey') === 'true';
    this.showNewlyDiscoveredAssets = localStorage.getItem('showNewlyDiscoveredAssets') === 'true';
    this.showAccountingSurvey = localStorage.getItem('showAccountingSurvey') === 'true';
    
    this.surveyEventHandler.surveyEvent$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (eventData) => {
          if (eventData.data?.didNotLeaveWill === true) {
            const openingUserInterviewTab = this.openingSurveyTabs.find((tab: any) => tab.key === 'opening-user-interview');
            if (openingUserInterviewTab) {
              openingUserInterviewTab.total = 16;
              openingUserInterviewTab.ignoredList = [];
            }
          } else {
            const openingUserInterviewTab = this.openingSurveyTabs.find((tab: any) => tab.key === 'opening-user-interview');
            if (openingUserInterviewTab) {
              this.getMatterData(this.id);
              openingUserInterviewTab.total = 10;
              openingUserInterviewTab.ignoredList = IGNORED_QUESTION_FOR_INVENTORY_USER_INTERVIEW;
            }
          }
          if (eventData.data?.spouseExistAndAlive === true) {
            const inventoryUserInterviewTab = this.inventorySurveyTabs.find((tab: any) => tab.key === 'inventory-user-interview');
            if (inventoryUserInterviewTab) {
              inventoryUserInterviewTab.total = 14;
              inventoryUserInterviewTab.ignoredList = [];
            }
          } else {
            const inventoryUserInterviewTab = this.inventorySurveyTabs.find((tab: any) => tab.key === 'inventory-user-interview');
            if (inventoryUserInterviewTab) {
              inventoryUserInterviewTab.total = 10;
              inventoryUserInterviewTab.ignoredList = IGNORED_QUESTION_FOR_INVENTORY_USER_INTERVIEW;
            }
          }
          
          // if (this.id && !this.surveyEventApiCalled) {
          //   this.surveyEventApiCalled = true;
          //   this.getMatterData(this.id);
          // } 
        },
        error: (err) => {
          console.error('%c[ManageMatter] Subscription error:', 'color: #F44336; font-weight: bold', err);
        },
        complete: () => {
          console.log('%c[ManageMatter] Subscription completed', 'color: #FF9800; font-weight: bold');
        }
    });

    if (this.id && !this.surveyEventApiCalled) {
      this.getMatterData(this.id);
      this.setActiveMenuFromCurrentRoute();
    } else {
      this.toast.error('Something went wrong', 'Error');
      this._apiService.setLoading(false);
    }
    window.addEventListener('surveyUpdated', (event: any) => {
      if (this.id) {
        // Check if navigation is requested
        const shouldNavigate = event.detail.isNavigateToNext;
        const routeToNavigate = event.detail.selectedRoute;
        
        // Refresh data and navigate after data is loaded
        this.getMatterData(this.id, () => {
          // Navigate to next question after data is refreshed
          if (shouldNavigate) {
            this.navigateToNextQuestion(routeToNavigate);
          }
        });
      }
    });
    window.addEventListener('navigateBack', (event: any) => {
      if (event.detail.isNavigateToBack) {
        this.navigateToPreviousQuestion(event.detail.selectedRoute);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    window.removeEventListener('surveyUpdated', (event: Event) => {});
    window.removeEventListener('navigateBack', (event: Event) => {});
    window.removeEventListener('changeCount', (event: Event) => {});
  }

  setTabsCount() {
    this.setAllSurveyTabsData();
  }

  private setAllSurveyTabsData(): void {
    // Check if decedentContactInformation is empty and update tabs accordingly
    this.updateClientInformationTabs();
    
    // Set data and configList for all survey tabs
    this.setSurveyTabsData(this.openingSurveyTabs, 'opening');
    this.setSurveyTabsData(this.inventorySurveyTabs, 'inventory');
    this.setSurveyTabsData(this.newlyDiscoveredSurveyTabs, 'newly');
    this.setSurveyTabsData(this.accountingSurveyTabs, 'accounting');
    // Check spouse condition and update inventory survey total after data processing
    const openingUserInterview = this.matterData?.openingSurvey?.openingClientDetails;
    if(openingUserInterview.didNotLeaveWill) {
      const openingUserInterviewTab = this.openingSurveyTabs.find((tab: any) => tab.key === 'opening-user-interview');
      if (openingUserInterviewTab) {
        openingUserInterviewTab.total = 16;
        openingUserInterviewTab['ignoredList'] = [];
      }
    }
    const decedentHeir = this.matterData?.openingSurvey?.decedentHeir;
    if (decedentHeir?.isMarried && !decedentHeir?.spouseDetails[0]?.isDeceased) {
      const inventoryUserInterviewTab = this.inventorySurveyTabs.find((tab: any) => tab.key === 'inventory-user-interview');
      if (inventoryUserInterviewTab) {
        inventoryUserInterviewTab.total = 14;
        inventoryUserInterviewTab['ignoredList'] = [];
      }
    }
    console.log(this.openingSurveyTabs);
    
  }

  private updateClientInformationTabs(): void {
    // Check if decedentContactInformation firstName and lastName are empty
    const decedentContactInfo = this.matterData?.openingSurvey?.decedentContactInformation;
    const isDecedentInfoEmpty = (!decedentContactInfo?.firstName || decedentContactInfo.firstName === '') && 
                                (!decedentContactInfo?.lastName || decedentContactInfo.lastName === '');
    
    if (isDecedentInfoEmpty) {
      // Update opening survey tabs
      const openingClientTab = this.openingSurveyTabs.find((tab: any) => tab.key === 'opening-client-information');
      if (openingClientTab) {
        openingClientTab.configList = CLIENT_OBJ_COUNT_KEYS;
      }
      
      // Update inventory survey tabs
      const inventoryClientTab = this.inventorySurveyTabs.find((tab: any) => tab.key === 'inventory-client-information');
      if (inventoryClientTab) {
        inventoryClientTab.configList = CLIENT_OBJ_COUNT_KEYS;
      }
      
      // Update newly discovered survey tabs
      const newlyClientTab = this.newlyDiscoveredSurveyTabs.find((tab: any) => tab.key === 'newly-client-information');
      if (newlyClientTab) {
        newlyClientTab.configList = CLIENT_OBJ_COUNT_KEYS;
      }
      
      // Update accounting survey tabs
      const accountingClientTab = this.accountingSurveyTabs.find((tab: any) => tab.key === 'accounting-client-information');
      if (accountingClientTab) {
        accountingClientTab.configList = CLIENT_OBJ_COUNT_KEYS;
      }
    }
  }

  private setSurveyTabsData(surveyTabs: any[], surveyType: 'opening' | 'inventory' | 'newly' | 'accounting'): void {
    const dataConfigMapping = this.getDataConfigMapping(surveyType);
    
    surveyTabs.forEach((item: any) => {
      const mapping = dataConfigMapping[item.key];
      item['data'] = mapping ? mapping.data : null;
    });
  }

  private getDataConfigMapping(surveyType: 'opening' | 'inventory' | 'newly' | 'accounting'): { [key: string]: { data: any } } {
    // Extract data from matterData based on survey type
    const openingSurvey = this.matterData?.openingSurvey;
    const inventorySurvey = this.matterData?.inventorySurvey;
    const accountingSurvey = this.matterData?.accountingSurvey;
    const privacyPolicy = openingSurvey;
    
    // Check if decedentContactInformation is empty
    const decedentContactInfo = openingSurvey?.decedentContactInformation;
    const isDecedentInfoEmpty = (!decedentContactInfo?.firstName || decedentContactInfo.firstName === '') && 
                                (!decedentContactInfo?.lastName || decedentContactInfo.lastName === '');
    
    // Use matterData.client if decedentContactInformation is empty, otherwise use decedentContactInformation
    const clientInformation = isDecedentInfoEmpty ? this.matterData?.client : decedentContactInfo;
    
    switch (surveyType) {
      case 'opening':
        return {
          'opening-privacy-policy': { data: privacyPolicy },
          'opening-client-information': { data: clientInformation },
          'opening-decedent-information': { data: openingSurvey?.decedentInformation },
          'opening-decedent-assets': { data: { 
            ...openingSurvey?.decedentAssets,
            applicantOweEstate: openingSurvey?.openingClientDetails?.applicantOweEstate,
            estateOweApplicant: openingSurvey?.openingClientDetails?.estateOweApplicant
           } },
          'opening-heirs': { data: openingSurvey?.decedentHeir },
          'opening-documents': { data: openingSurvey?.documents },
          'opening-user-interview': { data: openingSurvey?.openingClientDetails }
        };
      
      case 'inventory':
        return {
          'inventory-privacy-policy': { data: privacyPolicy },
          'inventory-client-information': { data: clientInformation },
          'inventory-additional-assets': { data: openingSurvey?.decedentAssets },
          'inventory-decedent-debt': { data: inventorySurvey?.decedentDept },
          'inventory-documents': { data: inventorySurvey?.documents },
          'inventory-user-interview': { data: inventorySurvey?.inventoryClientDetails }
        };
      
      case 'newly':
        return {
          'newly-privacy-policy': { data: privacyPolicy },
          'newly-client-information': { data: clientInformation },
          'newly-discovered-assets': { data: { 
            ...openingSurvey?.decedentAssets,
            inventorySurveyFillingDate: openingSurvey?.inventorySurveyFillingDate
          } }
        };
      
      case 'accounting':
        return {
          'accounting-privacy-policy': { data: privacyPolicy },
          'accounting-client-information': { data: clientInformation },
          'accounting-documents': { data: accountingSurvey?.documents },
          'accounting-receipts': { data: accountingSurvey?.receipts },
          'accounting-disbursement': { data: accountingSurvey?.disbursements },
          'accounting-user-interview': { data: accountingSurvey?.userInterview }
        };
      
      default:
        return {};
    }
  }

  private getMatterData(id: any, onSuccess?: () => void): void {
    this.matterDetailService.getMatterById(id).subscribe({
      next: (data) => {
        this.matterData = data;
        this.setTabsCount()
        this._sideBaseService.MatterModel = this.matterData;
        this.matterDetailService.setMatterDetail(data);
        this._apiService.setLoading(false);
        
        // Execute callback after data is loaded
        if (onSuccess) {
          onSuccess();
        }
      },
      error: (error) => {
        this.toast.error('Something went wrong', 'Error');
        this._apiService.setLoading(false);
      }
    });
  }

  getName(): string {
    // Priority: decedentContactInformation
    if (this.matterData && this.matterData.openingSurvey && this.matterData.openingSurvey.decedentContactInformation) {
      const contactInfo = this.matterData.openingSurvey.decedentContactInformation;
      if (contactInfo.firstName || contactInfo.lastName) {
        if (contactInfo.middleName) {
          return `${contactInfo.firstName} ${contactInfo.middleName} ${contactInfo.lastName}`;
        } else {
          if (contactInfo.firstName && contactInfo.lastName) {
            return `${contactInfo.firstName} ${contactInfo.lastName}`;
          }
        }
      }
    }
    // Fallback: client data
    if (this.matterData && this.matterData.client) {
      const client = this.matterData.client;
      if (client.firstName || client.lastName) {
        if (client.middleName) {
          return `${client.firstName} ${client.middleName} ${client.lastName}`;
        } else {
          if (client.firstName && client.lastName) {
            return `${client.firstName} ${client.lastName}`;
          }
        }
      }
    }
    return '?';
  }

  getPrimaryEmail(): string {
    // Priority: decedentContactInformation
    if (this.matterData && this.matterData.openingSurvey && this.matterData.openingSurvey.decedentContactInformation) {
      const emails = this.matterData.openingSurvey.decedentContactInformation.emails;
      if (emails && emails.length > 0) {
        const primaryEmail = emails.find((email: any) => email.isPrimary === true);
        if (primaryEmail) {
          return primaryEmail.emailAddress || '';
        }
        // Fallback to first email if no primary is found
        return emails[0].emailAddress || '';
      }
    }
    // Fallback: client data
    if (this.matterData && this.matterData.client && this.matterData.client.emailAddress) {
      return this.matterData.client.emailAddress;
    }
    return '';
  }

  getPrimaryPhoneNumber(): string {
    // Priority: decedentContactInformation
    if (this.matterData && this.matterData.openingSurvey && this.matterData.openingSurvey.decedentContactInformation) {
      const phoneNumbers = this.matterData.openingSurvey.decedentContactInformation.phoneNumbers;
      if (phoneNumbers && phoneNumbers.length > 0) {
        const primaryPhone = phoneNumbers.find((phone: any) => phone.isPrimary === true);
        if (primaryPhone) {
          return primaryPhone.phoneNumber || '';
        }
        // Fallback to first phone if no primary is found
        return phoneNumbers[0].phoneNumber || '';
      }
    }
    // Fallback: client data
    if (this.matterData && this.matterData.client && this.matterData.client.primaryPhoneNumber) {
      return this.matterData.client.primaryPhoneNumber;
    }
    return '';
  }

  getPrimaryAddress(): any {
    // Priority: decedentContactInformation
    if (this.matterData && this.matterData.openingSurvey && this.matterData.openingSurvey.decedentContactInformation) {
      const addresses = this.matterData.openingSurvey.decedentContactInformation.addresses;
      if (addresses && addresses.length > 0) {
        const primaryAddress = addresses.find((address: any) => address.isPrimary === true);
        if (primaryAddress) {
          return primaryAddress;
        }
        // Fallback to first address if no primary is found
        return addresses[0];
      }
    }
    // Fallback: client data (construct address object similar to decedentContactInformation format)
    if (this.matterData && this.matterData.client) {
      const client = this.matterData.client;
      if (client.streetAddress || client.city || client.state || client.zipCode) {
        return {
          streetAddress1: client.streetAddress || '',
          city: client.city || '',
          state: client.state || '',
          zipCode: client.zipCode || '',
          country: client.country || '',
          county: client.county || '',
          postalOffice: client.postalOffice || '',
          isPrimary: true
        };
      }
    }
    return null;
  }

  setActiveMenuItem(menuItem: string): void {
    this.activeMenuItem = menuItem;
    localStorage.setItem('activeMenuItem', this.activeMenuItem);
    
    if (menuItem !== 'survey-forms') {
      this.showSurveyForms = false;
      localStorage.setItem('showSurveyForms', this.showSurveyForms.toString());
      this.resetSubMenus();
    }

    // Navigate to the corresponding route (relative navigation)
    let route: string;
    switch (menuItem) {
      case 'matter-details':
        route = 'detail';
        break;
      case 'survey-forms':
        route = 'survey';
        break;
      case 'legal-forms':
        route = 'legal-form';
        break;
      case 'asset-transferring':
        route = 'asset-transferring';
        break;
      case 'family-tree':
        route = 'family-tree-2';
        break;
      case 'exhibit-a':
        route = 'exhibit';
        break;
      default:
        route = 'detail';
    }
    
    this.router.navigate([route], { relativeTo: this.route });
  }

  toggleSurveyForms(): void {
    this.activeMenuItem = 'survey-forms';
    localStorage.setItem('activeMenuItem', this.activeMenuItem);
    this.activeSubMenuItem = 'opening-survey';
    localStorage.setItem('activeSubMenuItem', this.activeSubMenuItem);
    this.showOpeningSurvey = true;
    localStorage.setItem('showOpeningSurvey', this.showOpeningSurvey.toString());
    this.activeNestedItem = 'opening-privacy-policy';
    this.showSurveyForms = !this.showSurveyForms;
    localStorage.setItem('showSurveyForms', this.showSurveyForms.toString());
    if (!this.showSurveyForms) {
      this.resetSubMenus();
    }

    // Navigate to survey route when opening survey forms
    this.router.navigate(['survey'], { relativeTo: this.route });
  }

  toggleOpeningSurvey(): void {
    // Only open if not already active, don't close on repeated clicks
    if (this.activeSubMenuItem !== 'opening-survey') {
      this.activeSubMenuItem = 'opening-survey';
      localStorage.setItem('activeSubMenuItem', this.activeSubMenuItem);
      this.activeNestedItem = 'opening-privacy-policy';
      this.setActiveNestedItem('opening-privacy-policy');
      this.showOpeningSurvey = true;
      this.showInventorySurvey = false;
      this.showNewlyDiscoveredAssets = false;
      this.showAccountingSurvey = false;
      
      // Store show variables in localStorage
      localStorage.setItem('showOpeningSurvey', this.showOpeningSurvey.toString());
      localStorage.setItem('showInventorySurvey', this.showInventorySurvey.toString());
      localStorage.setItem('showNewlyDiscoveredAssets', this.showNewlyDiscoveredAssets.toString());
      localStorage.setItem('showAccountingSurvey', this.showAccountingSurvey.toString());
    }
  }

  toggleInventorySurvey(): void {
    // Only open if not already active, don't close on repeated clicks
    if (this.activeSubMenuItem !== 'inventory-survey') {
      this.activeSubMenuItem = 'inventory-survey';
      localStorage.setItem('activeSubMenuItem', this.activeSubMenuItem);
      this.activeNestedItem = 'inventory-privacy-policy';
      this.setActiveNestedItem('inventory-privacy-policy');
      this.showInventorySurvey = true;
      this.showOpeningSurvey = false;
      this.showNewlyDiscoveredAssets = false;
      this.showAccountingSurvey = false;
      
      // Store show variables in localStorage
      localStorage.setItem('showOpeningSurvey', this.showOpeningSurvey.toString());
      localStorage.setItem('showInventorySurvey', this.showInventorySurvey.toString());
      localStorage.setItem('showNewlyDiscoveredAssets', this.showNewlyDiscoveredAssets.toString());
      localStorage.setItem('showAccountingSurvey', this.showAccountingSurvey.toString());
    }
  }
  
  toggleNewlyDiscoveredAssets(): void {
    // Only open if not already active, don't close on repeated clicks
    if (this.activeSubMenuItem !== 'newly-discovered-assets') {
      this.activeSubMenuItem = 'newly-discovered-assets';
      localStorage.setItem('activeSubMenuItem', this.activeSubMenuItem);
      this.activeNestedItem = 'newly-privacy-policy';
      this.setActiveNestedItem('newly-privacy-policy');
      this.showNewlyDiscoveredAssets = true;
      this.showOpeningSurvey = false;
      this.showInventorySurvey = false;
      this.showAccountingSurvey = false;
      
      // Store show variables in localStorage
      localStorage.setItem('showOpeningSurvey', this.showOpeningSurvey.toString());
      localStorage.setItem('showInventorySurvey', this.showInventorySurvey.toString());
      localStorage.setItem('showNewlyDiscoveredAssets', this.showNewlyDiscoveredAssets.toString());
      localStorage.setItem('showAccountingSurvey', this.showAccountingSurvey.toString());
    }
  }
  
  toggleAccountingSurvey(): void {
    // Only open if not already active, don't close on repeated clicks
    if (this.activeSubMenuItem !== 'accounting-survey') {
      this.activeSubMenuItem = 'accounting-survey';
      localStorage.setItem('activeSubMenuItem', this.activeSubMenuItem);
      this.activeNestedItem = 'accounting-privacy-policy';
      this.setActiveNestedItem('accounting-privacy-policy');
      this.showAccountingSurvey = true;
      this.showOpeningSurvey = false;
      this.showInventorySurvey = false;
      this.showNewlyDiscoveredAssets = false;
      
      // Store show variables in localStorage
      localStorage.setItem('showOpeningSurvey', this.showOpeningSurvey.toString());
      localStorage.setItem('showInventorySurvey', this.showInventorySurvey.toString());
      localStorage.setItem('showNewlyDiscoveredAssets', this.showNewlyDiscoveredAssets.toString());
      localStorage.setItem('showAccountingSurvey', this.showAccountingSurvey.toString());
    }
  }

  setActiveNestedItem(item: string): void {
    if(this.matterData.openingSurvey && !this.matterData.openingSurvey.isTermAndConditionAccepted && (item !== 'opening-privacy-policy' && item !== 'inventory-privacy-policy' && item !== 'newly-privacy-policy' && item !== 'accounting-privacy-policy')) {
      this.toast.error('Please accept Privacy Policy!', 'Error');
      return;
    }
    this.activeNestedItem = item;
    
    // Store activeNestedItem in localStorage
    localStorage.setItem('activeNestedItem', this.activeNestedItem);
    
    // Dispatch custom event to microfrontend
    const customEvent = new CustomEvent('surveyMenuChanged', {
      detail: {
        selectedMenu: this.activeNestedItem
      }
    });
    
    window.dispatchEvent(customEvent);
  }

  editProfile(): void {
    const panelClass = ['addMatterModal', 'kpModalWrapper'];
    const dialogRef = this.dialog.open(ProfileModalComponent, {
      panelClass: panelClass,
      data: {
        hasEdit: true,
        type: 'profile',
        title: 'Edit',
        value: this.matterData,
      },
    });
    const dialogSubmitSubscription = dialogRef.componentInstance.submitClicked.subscribe((res: any) => {
      dialogSubmitSubscription.unsubscribe();
      this.dialog.closeAll();
      if(this.id) {
        this.getMatterData(this.id);
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/probate']);
  }

  private resetSubMenus(): void {
    this.showOpeningSurvey = false;
    this.showInventorySurvey = false;
    this.showNewlyDiscoveredAssets = false;
    this.showAccountingSurvey = false;
    this.activeSubMenuItem = '';
    this.activeNestedItem = '';
    
    // Store all menu state variables in localStorage
    localStorage.setItem('activeSubMenuItem', this.activeSubMenuItem);
    localStorage.setItem('activeNestedItem', '');
    localStorage.setItem('showOpeningSurvey', this.showOpeningSurvey.toString());
    localStorage.setItem('showInventorySurvey', this.showInventorySurvey.toString());
    localStorage.setItem('showNewlyDiscoveredAssets', this.showNewlyDiscoveredAssets.toString());
    localStorage.setItem('showAccountingSurvey', this.showAccountingSurvey.toString());
  }

  // isOpeningSurveyCompleted(): boolean {
  //   const openingSurveyItems = [
  //     'opening-privacy-policy',
  //     'opening-client-information', 
  //     'opening-decedent-information',
  //     'opening-decedent-assets',
  //     'opening-heirs',
  //     'opening-documents',
  //     'opening-user-interview'
  //   ];
    
  //   return openingSurveyItems.every(item => this.isCompleted(item));
  // }

  private setActiveMenuFromCurrentRoute(): void {
    // Get the current route snapshot to determine which menu should be active
    const currentRoute = this.route.firstChild?.snapshot.routeConfig?.path || 'detail';
    
    switch (currentRoute) {
      case 'detail':
        this.activeMenuItem = 'matter-details';
        this.showSurveyForms = false;
        this.resetSubMenus();
        break;
      case 'survey':
        this.activeMenuItem = 'survey-forms';
        // this.showSurveyForms = true;
        break;
      case 'legal-form':
        this.activeMenuItem = 'legal-forms';
        this.showSurveyForms = false;
        this.resetSubMenus();
        break;
      case 'asset-transferring':
        this.activeMenuItem = 'asset-transferring';
        this.showSurveyForms = false;
        this.resetSubMenus();
        break;
      case 'family-tree-2':
        this.activeMenuItem = 'family-tree';
        this.showSurveyForms = false;
        this.resetSubMenus();
        break;
      case 'exhibit':
        this.activeMenuItem = 'exhibit-a';
        this.showSurveyForms = false;
        this.resetSubMenus();
        break;
      default:
        this.activeMenuItem = 'matter-details';
        this.showSurveyForms = false;
        this.resetSubMenus();
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    // Only prevent closing when ProfileModalComponent is open
    const hasProfileOpen = this.dialog.openDialogs.some(ref => ref.componentInstance instanceof ProfileModalComponent);
    if (hasProfileOpen) {
      return;
    }
    if (this.showClientDetails && this.clientDetailsContainer) {
      const target = event.target as Node;
      if (!this.clientDetailsContainer.nativeElement.contains(target)) {
        this.showClientDetails = false;
      }
    }
  }

  async copySurveyLink(surveyType: "opening" | "inventory" | "accounting" | "newlyDiscoveredAssets", getUrl?: boolean): Promise<void | string> {
    try {
      const matterId = this._sideBaseService.MatterModel.iid;
      const tenantId = this.currentUserService.getProperty('tenantId') || this._apiService.ConfigurationModel.tenantId;
      const isManualLogin = localStorage.getItem("manualLogin");
      
      const input = {
        matterId: matterId,
        surveyType: surveyType,
        status: "Active",
        generatedOn: "",
        surveyLinkUrl: this._apiService.ConfigurationModel.surveyUrl,
        tenantId: tenantId,
        isFromSSO: isManualLogin === "true" ? false : true
      };

      const response = await fetch(
        this._apiService.ConfigurationModel.apiGateWayUrl,
        {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            tenantId: tenantId,
            Authorization: 'Bearer ' + this._apiService.ConfigurationModel.token,
          },
          body: JSON.stringify({
            query: SAVE_SURVEY_LINK_MUTATION,
            variables: {
              input: input,
            },
          }),
        }
      );

      const responseBody = await response.json();
      
      if (responseBody?.data?.createSurveyLink?.surveyLinkUrl) {
        const surveyUrl = responseBody.data.createSurveyLink.surveyLinkUrl;
        
        if (getUrl) {
          return surveyUrl; // Return the URL if requested
        }

        // Copy to clipboard
        await navigator.clipboard.writeText(surveyUrl);
        this.toast.success('Link Copied Successfully!', 'Success');
      } else {
        throw new Error('Failed to generate survey link');
      }
    } catch (error) {
      console.error('Failed to copy survey link: ', error);
      this.toast.error('Failed to copy survey link', 'Error');
    }
  }

  private getEmailBodyContent(surveyType: "opening" | "inventory" | "accounting" | "newlyDiscoveredAssets", clientName: string, surveyUrl: string): string {
    switch (surveyType) {
      case 'opening':
        return "Dear " + clientName + "," + "\n\n" + "As we start the probate process, your input is invaluable to us in ensuring that we provide all of the relevant information to the court.We kindly request you to take a moment to complete our survey form that interviews you about the details of your matter.To access the survey, please click on the following website link or copy and paste it into your web browser: \n\n"
            + surveyUrl + "\n\n In addition to the survey, we also require certain documents to proceed with the probate process.\n\n" + "1. Death Certificate: Please provide a copy of the deceased's death certificate.\n" + "2. Last Will and Testament: Attach a copy of the deceased's last will and testament, if available. \n" + "3. Funeral Bills and Proof of Payment: Include copies of any funeral bills and proof of payment related to the funeral expenses.\n\n" + "Your cooperation will enable us to proceed with the probate process smoothly and efficiently.  If you have any questions or require assistance with any aspect of this process, please do not hesitate to contact our office. We are here to assist you throughout this process. \n" + "Thank you for your cooperation and trust in our services." + "\n\n" + "Best Regards";

      case 'inventory':
        return "Dear " + clientName + "," + "\n\n" + "As we commence the probate process, your input is invaluable to us in ensuring that we provide you with the best possible support. We kindly request you to take a moment to complete our survey form, which will help us tailor our services to your specific needs. \n" + "Your contribution will help us enhance our services during this challenging time. Your feedback is highly appreciated. \n\n" + "In addition to the survey, we also require certain documents to proceed with the probate process efficiently. Kindly arrange to provide the following documents: \n"
            + "1. Bank Statement \n" + "2. Investment Statement \n" + "3. Retirement Account Statement \n" + "4. Vehicle Titles \n" + "5. Life Insurance Policies \n" + "6. Additional Assets \n" + "7. Funeral Bill and Proof of Payment\n" + "8. Medical Bills \n" + "9. Copies of Bills \n" + "\n\n To access the survey, please click on the following URL or copy and paste it into your web browser:" + "\n\n" +
            surveyUrl + "\n\n If you have any questions or require assistance with any aspect of this process, please do not hesitate to contact our office. We are here to assist you throughout this process and make it as straightforward as possible. \n" + "Thank you for your cooperation and trust in our services." + "\n\n" + "Best Regards";

      case 'accounting':
        return "Dear " + clientName + "," + "\n\n" + "As we commence the probate process, your input is invaluable to us in ensuring that we provide you with the best possible support. We kindly request you to take a moment to complete our survey form, which will help us tailor our services to your specific needs. \n" + "Your participation in this survey will greatly assist us in understanding your requirements and expectations. Your contribution will help us enhance our services during this challenging time. Your feedback is highly appreciated. \n" + "In addition to the survey, we also require certain documents to proceed with the probate process efficiently. Kindly arrange to provide the following documents:" + "\n\n" +
             "1. Bank Statement \n" + "2. Mortgage Statement\n" + "3. Investment Statement \n" + "4. Retirement Account Statement \n" + "5. Vehicle Titles \n" + "6. Life Insurance policies \n" + "7. Proof of any other assets\n" + "8. Funeral Bills and Proof of payments \n" + "9. Medical Bills \n" + "10. Copies of any other Bills "+ "\n\n To access the survey, please click on the following URL or copy and paste it into your web browser:" + "\n\n" +
            surveyUrl + "\n\n We are here to assist you throughout this process and make it as straightforward as possible. \n" + "Thank you for your cooperation and trust in our services." + "\n\n" + "Best Regards";

      case 'newlyDiscoveredAssets':
        return "Dear " + clientName + "," + "\n\n" + "We have filed the inventory for the estate. However, we need to confirm that you have not discovered any additional assets since the filing of the inventory. \n\n" + "We kindly request you to take a moment to complete our Newly Discovered Asset Survey form, which will help us tailor our services to your specific needs. If you have not discovered any new assets, please click the checkbox at the top of the form. Your contribution will help us enhance our services during this challenging time. Your feedback is highly appreciated. \n\n" + "If there are newly discovered assets, in addition to the survey data, we also require proof of the assets which may include the following documents: " + "\n\n" +
            "1. Bank Statement \n" + "2. Investment Statement \n" + "3. Retirement Account Statement \n" + "4. Vehicle Titles \n" + "5. Life Insurance Policies \n" + "6. Additional Assets\n" + "7. Funeral Bill and Proof of Payment \n" + "8. Medical Bills \n" + "9. Copies of Bills " + "\n\n To access the survey and upload the documents, please click on the following URL or copy and paste it into your web browser:" + "\n\n" +
            surveyUrl + "\n\n We are here to assist you throughout this process and make it as straightforward as possible. \n" + "Thank you for your cooperation and trust in our services." + "\n\n" + "Best Regards";

      default:
        return "Dear " + clientName + "," + "\n\n" + "Please take a moment to complete our " + surveyType + " survey form to help us provide the best support for your probate case." + "\n\n" + "Survey Link: " + surveyUrl + "\n\n" + "Thank you for your cooperation." + "\n\n" + "Best Regards";
    }
  }

  async sendSurveyEmail(surveyType: "opening" | "inventory" | "accounting" | "newlyDiscoveredAssets"): Promise<void> {
    try {
      // Construct the survey URL based on surveyType
      const surveyUrl = await this.copySurveyLink(surveyType, true) as string;
      
      if (!surveyUrl) {
        this.toast.error('Failed to generate survey link', 'Error');
        return;
      }
      
      const firmName = localStorage.getItem('tenantName')?.trim();
      
      // Get client information
      const clientName = this.getName();
      const clientEmail = this.matterData?.client?.emailAddress || '';
      
      // Create email content using the dedicated method
      const subject = `${firmName} has requested you to complete a Probate Information Questionnaire – ${surveyType.charAt(0).toUpperCase() + surveyType.slice(1)} Survey`;
      const body = this.getEmailBodyContent(surveyType, clientName, surveyUrl);

      // Create mailto URL
      const encodedSubject = encodeURIComponent(subject);
      const encodedBody = encodeURIComponent(body);
      const mailtoUrl = `mailto:${clientEmail}?subject=${encodedSubject}&body=${encodedBody}`;

      // Open email client
      window.open(mailtoUrl, '_self');
      // this.toast.success('Email client opened successfully!', 'Success');
    } catch (error) {
      console.error('Failed to open email client: ', error);
      this.toast.error('Failed to open email client', 'Error');
    }
  }

  changeStage(stage: string): void {
    const model = this.getModelBinding();
    model.stage = stage;
    if(stage === 'Opening' || stage === 'Inventory') {
      model.stageStatus = 'Survey'; // Set default stage status for Opening  
    } else {
      model.stageStatus = 'Pending'; // Set default stage status for other stages
    }    
    this.updateMatterData(model, 'Stage updated successfully!');
  }

  changeStageStatus(stageStatus: string): void {
    const model = this.getModelBinding();
    // Keep existing stage
    model.stage = this.matterData?.stage || '';
    model.stageStatus = stageStatus;
    
    this.updateMatterData(model, 'Stage status updated successfully!');
  }

  // Helper method to create model binding from current matter data
  private getModelBinding(): MatterEditUpsertInput {
    const model = new MatterEditUpsertInput();
    
    if (!this.matterData) {
      throw new Error('Matter data not available');
    }

    model.id = this.matterData.iid;
    model.matterType = this.matterData.matterType;
    model.matterName = this.matterData.matterName;
    model.matterId = this.matterData.matterId;
    model.courtId = this.matterData.courtId;
    model.attorneyId = this.matterData.attorneyId;
    model.streetAddress = this.matterData.client?.streetAddress || '';
    model.city = this.matterData.client?.city || '';
    model.state = this.matterData.client?.state || '';
    model.zipCode = this.matterData.client?.zipCode || '';
    model.dateOfDeath = this.matterData.dateOfDeath;
    model.caseNumber = this.matterData.caseNumber;
    model.county = this.matterData.county;
    model.judgeId = this.matterData.judgeId;
    model.clientFirstName = this.matterData.client?.firstName || '';
    model.clientMiddleName = this.matterData.client?.middleName || '';
    model.clientLastName = this.matterData.client?.lastName || '';
    model.emailAddress = this.matterData.client?.emailAddress || '';
    model.primaryPhoneNumber = this.matterData.client?.primaryPhoneNumber || '';
    model.createdOn = this.matterData.createdOn;
    model.stage = this.matterData.stage;
    model.stageStatus = this.matterData.stageStatus;
    model.signingAuthority = this.matterData.signingAuthority;
    model.openingSurveyFillingDate = this.matterData.openingSurveyFillingDate || '';
    model.inventorySurveyFillingDate = this.matterData.inventorySurveyFillingDate || '';
    model.accountingSurveyFillingDate = this.matterData.accountingSurveyFillingDate || '';
    
    // Handle decedent address information safely
    const decedentAddress = this.matterData.openingSurvey?.decedentInformation?.decedentAddress;
    model.matterCounty = decedentAddress?.county || '';
    model.matterStreetAddress = decedentAddress?.streetAddress1 || '';
    model.matterCity = decedentAddress?.city || '';
    model.matterZipCode = decedentAddress?.zipCode || '';
    model.matterState = decedentAddress?.state || '';
    model.matterCountry = decedentAddress?.country || '';
    model.matterPostalOffice = decedentAddress?.postalOffice || '';
    
    model.dateOfBirth = this.matterData.dateOfBirth;
    model.country = this.matterData.client?.country || '';
    
    return model;
  }

  // Private helper method to handle the update API call
  private updateMatterData(model: MatterEditUpsertInput, successMessage: string): void {
    this.matterDetailService.updateMatter(model).subscribe({
      next: (response) => {
        this.toast.success(successMessage, 'Updated');
        
        // Update local data
        this.matterData.stage = model.stage;
        this.matterData.stageStatus = model.stageStatus;
        
        // Update the sidebar service data
        this._sideBaseService.MatterModel = this.matterData;
        
        // Refresh the data
        if (this.id) {
          this.getMatterData(this.id);
        }
      },
      error: (error) => {
        this.toast.error('Failed to update matter', 'Error');
      }
    });
  }

  private navigateToNextQuestion(currentRoute: string): void {
    // Determine which survey the current route belongs to
    let currentSurveyTabs: any[] = [];
    let surveyType: 'opening' | 'inventory' | 'newly' | 'accounting' | null = null;
    
    if (currentRoute.startsWith('opening-')) {
      currentSurveyTabs = this.openingSurveyTabs;
      surveyType = 'opening';
    } else if (currentRoute.startsWith('inventory-')) {
      currentSurveyTabs = this.inventorySurveyTabs;
      surveyType = 'inventory';
    } else if (currentRoute.startsWith('newly-')) {
      currentSurveyTabs = this.newlyDiscoveredSurveyTabs;
      surveyType = 'newly';
    } else if (currentRoute.startsWith('accounting-')) {
      currentSurveyTabs = this.accountingSurveyTabs;
      surveyType = 'accounting';
    }
    
    if (!surveyType || currentSurveyTabs.length === 0) {
      return;
    }
    
    // Find current tab index within its survey
    const keys = currentSurveyTabs.map(tab => tab.key);
    const currentIdx = keys.indexOf(currentRoute);
    
    if (currentIdx === -1) {
      return;
    }
    
    // Navigate to next tab within the same survey, loop back to first if at the end
    const nextIdx = (currentIdx + 1) % currentSurveyTabs.length;
    const nextKey = keys[nextIdx];
    
    // Open appropriate survey submenu (should already be open, but ensuring consistency)
    if (surveyType === 'opening') {
      this.toggleOpeningSurvey();
    } else if (surveyType === 'inventory') {
      this.toggleInventorySurvey();
    } else if (surveyType === 'newly') {
      this.toggleNewlyDiscoveredAssets();
    } else if (surveyType === 'accounting') {
      this.toggleAccountingSurvey();
    }
    
    this.setActiveNestedItem(nextKey);
  }

  // Navigate to the previous survey question
  private navigateToPreviousQuestion(currentRoute: string): void {
    // Combine all survey tabs in order
    const allTabs = [
      ...this.openingSurveyTabs,
      ...this.inventorySurveyTabs,
      ...this.newlyDiscoveredSurveyTabs,
      ...this.accountingSurveyTabs
    ];
    
    const keys = allTabs.map(tab => tab.key);
    const idx = keys.indexOf(currentRoute);
    
    if (idx > 0) {
      const prevKey = keys[idx - 1];
      // Open appropriate survey submenu for previous key
      if (prevKey.startsWith('opening-')) {
        this.toggleOpeningSurvey();
      } else if (prevKey.startsWith('inventory-')) {
        this.toggleInventorySurvey();
      } else if (prevKey.startsWith('newly-')) {
        this.toggleNewlyDiscoveredAssets();
      } else if (prevKey.startsWith('accounting-')) {
        this.toggleAccountingSurvey();
      }
      this.setActiveNestedItem(prevKey);
    }
  }

}