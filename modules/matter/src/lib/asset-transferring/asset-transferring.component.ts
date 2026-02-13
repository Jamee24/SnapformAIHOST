import { Component, HostListener, OnInit, ViewEncapsulation, ViewChild, ViewChildren, QueryList } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SidebarService } from '../services/sidebar.service';
import { GET_OPENING_SURVEY_BY_ID } from '../GraphQL/queries';
import { ApiService } from 'src/services/apiService.service';
import { ActivatedRoute } from '@angular/router';
import { AssetListingComponent, DocumentViewerComponent, ToastService } from '@kingprobate/modules/shared/ui';
import { MatDialog } from '@angular/material/dialog';
import { SoldVehicleComponent } from '../sold-vehicle/sold-vehicle.component';
import { SoldPersonalAssetsComponent } from '../sold-personal-assets/sold-personal-assets.component';
import { TransferPersonalAssetComponent } from '../transfer-personal-asset/transfer-personal-asset.component';
import { RemoveIfFeatureOffStandAloneDirective } from '../services/remove-if-feature-off-standalone';
import { FeatureFlagService } from '../services/feature-flag.service';
import { TransferRealAssetComponent } from '../transfer-real-asset/transfer-real-asset.component';
import { TransferVehicleComponent } from '../transfer-vehicle/transfer-vehicle.component';

@Component({
    selector: 'app-asset-transferring',
    standalone: true,
    imports: [CommonModule, FormsModule, AssetListingComponent, DocumentViewerComponent, SoldVehicleComponent, SoldPersonalAssetsComponent, RemoveIfFeatureOffStandAloneDirective],
    templateUrl: './asset-transferring.component.html',
    styleUrls: ['./asset-transferring.component.scss'],
    encapsulation: ViewEncapsulation.None
})
export class AssetTransferringComponent implements OnInit {

    tabs = [
        { label: 'Pre-Requisite', questionCount: 4 },
        { label: 'Distributee', questionCount: 5 }
    ];
    matterId: string | null = null;
    assetsCollection: any;
    currentTab: string = 'available';
    selectedAssetType: any = null;
    isDropdownOpen: boolean = false;
    options = ['Transfer or Sold by Will', 'Sold Without Will'];
    optionsForPersonalAssets = ['Transfer or Sold by Will', 'Sold Without Will'];
    actionSelected: string | null = null;
    selectedPersonalItems: { [key: string]: any[] } = {
        bank: [],
        uncashedCheques: [],
        nonRental: [],
        lifeInsurancePolicies: [],
        personalProperty: [],
        investments: [],
        business: [],
        settlementJudgmentAward: []
    };

    selectedPersonalItemsDuplicate: { [key: string]: any[] } = {
        bank: [],
        uncashedCheques: [],
        nonRental: [],
        lifeInsurancePolicies: [],
        personalProperty: [],
        investments: [],
        business: [],
        settlementJudgmentAward: []
    };

    selectedRealItems: { [key: string]: any[] } = {
        realProperty: []
    }
    selectedVehicleItems: { [key: string]: any[] } = {
        vehicles: []
    }

    selectedVehicleItemsDuplicate: { [key: string]: any[] } = {
        vehicles: []
    }
    realPropData: any = [];
    vehicleData: any = [];
    updatedVehicleData: any = [];
    saleCompletedVehicle: any = [];
    saleCompletedRealProperty: any = [];
    saleCompletedBank: any = [];
    saleCompletedLifeInsurance: any = [];
    saleCompletedPersonalProperty: any = [];
    saleCompletedInvestments: any = [];
    saleCompletedBusiness: any = [];
    completedVehicleData: any = [];
    completedBankData: any = [];
    completedLifeInsuranceData: any = [];
    completedPersonalPropertyData: any = [];
    completedInvestmentsData: any = [];
    completedIBusinessData: any = [];
    nonRentalData: any = [];
    bankData: any = []
    uncashedChequeData: any = []
    lifeInsurancePoliciesData: any = []
    personalPropertyData: any = []
    investmentData: any = []
    businessData: any = []
    pendingBusinessData: any = []
    settlementJudgmentAwardData: any = []
    pendingPersonalPropertyData: any = []
    availableCount: number = 0;
    pendingCount: number = 0;
    completeCount: number = 0;
    openingSurvey: any;
    vehicleDisplayColumns: string[] = [];
    vehicleDisplayColumnsForAvailable: string[] = [];
    updatedVehicleDisplayColumns: string[] = [];
    vehicleHeaderColumns: string[] = [];
    vehicleHeaderColumnsForAvailable: string[] = [];
    bankHeaderColumns: string[] = [];
    updatedVehicleHeaderColumns: string[] = [];
    childrenList: string[] = [];
    childrenClassList: dropDownList[];
    updatedCount: number = 0;
    dropDown: dropDownList = new dropDownList();
    originalNoticeOfTransferring: any;
    originalStatus: string = '';
    valueToBeUndo: any;
    @ViewChild('vehicleAssetListingComponent') vehicleAssetListingComponent!: AssetListingComponent;
    @ViewChild('realAssetListingComponent') realAssetListingComponent!: AssetListingComponent;
    @ViewChildren('personalAssetListingComponent') personalAssetListingComponents!: QueryList<AssetListingComponent>;
    @ViewChildren(AssetListingComponent) assetListingComponents!: QueryList<AssetListingComponent>;

    constructor(
        private _sideBaseService: SidebarService,
        private _apiService: ApiService,
        private route: ActivatedRoute,
        private dialog: MatDialog,
        private toastService: ToastService,
        private _featureFlagService: FeatureFlagService
    ) { this.childrenClassList = []; }

    ngOnInit() {
        this.route.parent?.paramMap.subscribe(params => {
            this.matterId = params.get('id');
        });
        this._apiService.setLoading(true);
        this.getMatterByIdByFetch(this.matterId)
    }

    async getMatterByIdByFetch(id: string | null) {
        const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
            },
            body: JSON.stringify({
                query: GET_OPENING_SURVEY_BY_ID,
                variables: {
                    id: id,
                },
            }),
        })
        const rsponseBody = await response.json();
        this.assetsCollection = rsponseBody?.data?.mattersById?.openingSurvey?.decedentAssets;
        this.openingSurvey = rsponseBody?.data?.mattersById?.openingSurvey;
        this._sideBaseService.setOpeningSurvey = rsponseBody?.data?.mattersById?.openingSurvey;
        this.extractAssets(this.assetsCollection);
        this.getDecentHeirList(rsponseBody?.data?.mattersById?.openingSurvey?.decedentHeir?.childrens, rsponseBody?.data?.mattersById?.openingSurvey?.openingClientDetails?.didNotLeaveWill)
    }

    getDecentHeirList(decedentHeir: any, didNotLeaveWill: boolean) {

        this.childrenClassList = [];
        this.childrenList = [];


        if (decedentHeir != undefined && decedentHeir != null && !didNotLeaveWill) {
            this.childrenClassList = [];
            let index1 = 1;
            decedentHeir.forEach((heir: any, index: any) => {
                let isAlreadyPresent = this.childrenClassList.filter((x: any) => x.name == heir.childrenName);
                if (isAlreadyPresent.length == 0) {
                    this.dropDown = new dropDownList();
                    let child = heir.childrenName != undefined ? heir.childrenName : "";
                    this.childrenList.push(child);

                    this.dropDown.name = heir.childrenName;
                    this.dropDown.value = index1;
                    this.dropDown.relationShip = heir.relationship;
                    this.childrenClassList.push(this.dropDown);
                    index1 = index1 + 1;
                }
            });
        }
        else {
            if (didNotLeaveWill) {

                let index1 = 1;
                decedentHeir.forEach((heir: any, index: any) => {
                    let isAlreadyPresent = this.childrenClassList.filter((x: any) => x.name == heir.childrenName);
                    if (isAlreadyPresent.length == 0) {
                        if (heir.isBenefiaciary == true) {
                            this.dropDown = new dropDownList();
                            let child = heir.childrenName != undefined ? heir.childrenName : "";
                            this.childrenList.push(child);

                            this.dropDown.name = heir.childrenName;
                            this.dropDown.value = index1;
                            this.dropDown.relationShip = heir.relationship;
                            this.childrenClassList.push(this.dropDown);
                            index1 = index1 + 1;
                        }
                    }
                });
            }

        }
    }

    extractAssets(assetCollection: any) {
        const addUniqueId = (items: any[], key: string) => {
            let uniqueIdCounter = 1;
            return items.map(item => ({ ...item, id: key + "_" + uniqueIdCounter++ }));
        };

        const addUniqueTransferNo = (items: any[]) => {
            let transferNoCounter = 1;
            return items.map(item => ({ ...item, transferNo: String(transferNoCounter++) }));
        };

        assetCollection.bankDetails = addUniqueId(assetCollection.bankDetails, 'Bank');
        assetCollection.expectedMoneyDetails = addUniqueId(assetCollection.expectedMoneyDetails, 'ExpectedMoney');
        assetCollection.investmentDetails = addUniqueId(assetCollection.investmentDetails, 'Investment');
        assetCollection.lifeInsurancePolicies = addUniqueId(assetCollection.lifeInsurancePolicies, 'LifeInsurancePolicy');
        assetCollection.nonRentalIncomes = addUniqueId(assetCollection.nonRentalIncomes, 'NonRentalIncome');
        assetCollection.ownBusinessDetails = addUniqueId(assetCollection.ownBusinessDetails, 'OwnBussiness');
        assetCollection.realEstates = addUniqueId(assetCollection.realEstates, 'RealEstate');
        assetCollection.realEstates = addUniqueTransferNo(assetCollection.realEstates);
        assetCollection.uncashedCheckDetails = addUniqueId(assetCollection.uncashedCheckDetails, 'UnCashedCheck');
        assetCollection.valuablePersonalProperties = addUniqueId(assetCollection.valuablePersonalProperties, 'ValuablePersonalProperty');
        assetCollection.vehicalDetails = addUniqueId(assetCollection.vehicalDetails, 'Vehicle');

        assetCollection?.vehicalDetails.forEach((item: any) => {
            if (item.assetTransferringStatus === 'Transferred') {
                item.soldTransferStatus = "Transferred";
            }
        });
        const pendingVehicleData = assetCollection?.vehicalDetails.filter((item: any) => item.assetTransferringStatus === null);
        const pendingData = this.filterAndReorderArray(pendingVehicleData, ['type', 'year', 'make', 'model', 'serialNo', 'vehicalAttachments']);
        this.vehicleData = assetCollection?.vehicalDetails.filter((item: any) => (item.assetTransferringStatus === null || item.assetTransferringStatus === "") && (!item.isDrafted));
        // this.vehicleData = this.replaceKeyInArray(pendingData, 'vehicalAttachments', 'imagesArr');
        const vehicleColumns = ['type', 'year', 'make', 'model', 'serialNo', 'vehicalAttachments', 'soldTransferStatus'];
        const vehicleHeaders = ['Type', 'Year', 'Manufacturer', 'Model', 'VIN No.', 'Documents', 'Status'];
        this.vehicleDisplayColumns = vehicleColumns;
        this.vehicleDisplayColumnsForAvailable = ['type', 'year', 'make', 'model', 'serialNo', 'vehicalAttachments'];
        this.vehicleHeaderColumns = vehicleHeaders;
        this.vehicleHeaderColumnsForAvailable = ['Type', 'Year', 'Manufacturer', 'Model', 'VIN No.', 'Documents'];
        const updatedVehicleData = assetCollection?.vehicalDetails.filter((item: any) => item.assetTransferringStatus === 'Transferred' || item.assetTransferringStatus === 'Transfer' || item.assetTransferringStatus === 'saleComplete')
        const updatedData = this.filterAndReorderArray(updatedVehicleData, ['type', 'year', 'make', 'model', 'vehicalAttachments', 'assetTransferringStatus']);
        this.updatedVehicleData = assetCollection?.vehicalDetails.filter((item: any) => (item.assetTransferringStatus === 'salePending') && (!item.isDrafted));


        const updatedVehicleData2 = this.updatedVehicleData.filter((item: any) => item.soldTransferStatus === null);
        if (updatedVehicleData2.length > 0) {
            updatedVehicleData2.forEach((item: any) => {
                if (item.soldDistribution != null && item.vehicleAssetTransferring === null) {
                    item.soldTransferStatus = 'Sold';
                }
                else if (item.vehicleAssetTransferring != null && item.soldDistribution == null) {
                    item.soldTransferStatus = 'Transferred';
                }
            });

        }




        const completedVehicleData = assetCollection?.vehicalDetails.filter((item: any) => item.assetTransferringStatus === 'Transferred' || item.assetTransferringStatus === 'Transfer' || item.assetTransferringStatus === 'saleComplete');
        const completedData = this.filterAndReorderArray(completedVehicleData, ['type', 'year', 'make', 'model', 'vehicalAttachments', 'assetTransferringStatus']);
        this.completedVehicleData = assetCollection?.vehicalDetails.filter((item: any) => (item.assetTransferringStatus === 'Transferred' || item.assetTransferringStatus === 'Transfer' || item.assetTransferringStatus === 'saleComplete') && (!item.isDrafted));
        this.saleCompletedVehicle = this.completedVehicleData;


        const completedBankData = assetCollection?.bankDetails.filter((item: any) => item.assetTransferringStatus === 'Transferred' || item.assetTransferringStatus === 'Transfer' || item.assetTransferringStatus === 'saleComplete');
        const completedDataForBank = this.filterAndReorderArray(completedBankData, ['bankName', 'accountNo', 'bankBalance']);
        this.completedBankData = assetCollection?.bankDetails.filter((item: any) => item.assetTransferringStatus === 'Transferred' || item.assetTransferringStatus === 'Transfer' || item.assetTransferringStatus === 'saleComplete');
        this.saleCompletedBank = completedDataForBank;


        const completedLifeInsurancePoliciesData = assetCollection?.lifeInsurancePolicies.filter((item: any) => item.assetTransferringStatus === 'Transferred' || item.assetTransferringStatus === 'Transfer' || item.assetTransferringStatus === 'saleComplete');
        const completedDataForInsurancePolicies = this.filterAndReorderArray(completedLifeInsurancePoliciesData, ['policyName', 'benefitValue', 'beneficiaryName']);
        this.completedLifeInsuranceData = assetCollection?.lifeInsurancePolicies.filter((item: any) => item.assetTransferringStatus === 'Transferred' || item.assetTransferringStatus === 'Transfer' || item.assetTransferringStatus === 'saleComplete');
        this.saleCompletedLifeInsurance = completedDataForInsurancePolicies;


        const completedPersonalPropertyData = assetCollection?.valuablePersonalProperties.filter((item: any) => item.assetTransferringStatus === 'Transferred' || item.assetTransferringStatus === 'Transfer' || item.assetTransferringStatus === 'saleComplete');
        const completedDataForPersonalProperty = this.filterAndReorderArray(completedPersonalPropertyData, ['propertyName', 'propertyValue']);
        this.completedPersonalPropertyData = assetCollection?.valuablePersonalProperties.filter((item: any) => (item.assetTransferringStatus === 'Transferred' || item.assetTransferringStatus === 'Transfer' || item.assetTransferringStatus === 'saleComplete') && (!item.isDrafted));
        this.saleCompletedPersonalProperty = this.completedPersonalPropertyData;


        const completedInvestmentsData = assetCollection?.investmentDetails.filter((item: any) => item.assetTransferringStatus === 'Transferred' || item.assetTransferringStatus === 'Transfer' || item.assetTransferringStatus === 'saleComplete');
        const completedDataForInvestments = this.filterAndReorderArray(completedInvestmentsData, ['investmentName', 'accountNumber', 'currentValue']);
        this.completedInvestmentsData = assetCollection?.investmentDetails.filter((item: any) => item.assetTransferringStatus === 'Transferred' || item.assetTransferringStatus === 'Transfer' || item.assetTransferringStatus === 'saleComplete');
        this.saleCompletedInvestments = completedDataForInvestments;


        const completedBusinessData = assetCollection?.ownBusinessDetails.filter((item: any) => item.assetTransferringStatus === 'Transferred' || item.assetTransferringStatus === 'Transfer' || item.assetTransferringStatus === 'saleComplete');
        const completedDataForBusiness = this.filterAndReorderArray(completedBusinessData, ['businessName', 'businessType', 'coOwners', 'value']);
        this.completedIBusinessData = assetCollection?.ownBusinessDetails.filter((item: any) => (item.assetTransferringStatus === 'Transferred' || item.assetTransferringStatus === 'Transfer' || item.assetTransferringStatus === 'saleComplete') && (!item.isDrafted));
        this.saleCompletedBusiness = this.completedIBusinessData;



        const updatedVehicleColumns = ['type', 'year', 'make', 'model', 'vehicalAttachments', 'assetTransferringStatus'];
        const updatedVehicleHeaders = ['Type', 'Year', 'Manufacturer', 'Model', 'Documents', 'Status'];
        this.updatedVehicleDisplayColumns = updatedVehicleColumns;
        this.updatedVehicleHeaderColumns = updatedVehicleHeaders;

        const updatedBankHeaders = ['Bank Name', 'Account Number', 'Amount/Value/Balance', 'Documents', 'Status'];
        this.bankHeaderColumns = updatedBankHeaders;
        this.nonRentalData = assetCollection?.nonRentalIncomes?.filter((item: any) => item.assetTransferringStatus === null || item.assetTransferringStatus === "")
        this.bankData = assetCollection?.bankDetails?.filter((item: any) => item.assetTransferringStatus === null || item.assetTransferringStatus === "")
        this.uncashedChequeData = assetCollection?.uncashedCheckDetails?.filter((item: any) => item.assetTransferringStatus === null || item.assetTransferringStatus === "")
        this.lifeInsurancePoliciesData = assetCollection?.lifeInsurancePolicies?.filter((item: any) => item.assetTransferringStatus === null || item.assetTransferringStatus === "")
        this.personalPropertyData = assetCollection?.valuablePersonalProperties?.filter((item: any) => (item.assetTransferringStatus === null || item.assetTransferringStatus === "") && (!item.isDrafted))
        this.pendingPersonalPropertyData = assetCollection?.valuablePersonalProperties?.filter((item: any) => (item.assetTransferringStatus === "salePending") && (!item.isDrafted))
        this.investmentData = assetCollection?.investmentDetails?.filter((item: any) => item.assetTransferringStatus === null || item.assetTransferringStatus === "")
        this.businessData = assetCollection?.ownBusinessDetails?.filter((item: any) => (item.assetTransferringStatus === null || item.assetTransferringStatus === "") && (!item.isDrafted))
        this.pendingBusinessData = assetCollection?.ownBusinessDetails?.filter((item: any) => (item.assetTransferringStatus === "salePending") && (!item.isDrafted))
        this.settlementJudgmentAwardData = assetCollection?.expectedMoneyDetails?.filter((item: any) => item.assetTransferringStatus === null || item.assetTransferringStatus === "")
        this.realPropData = assetCollection?.realEstates?.filter((item: any) => (item.assetTransferringStatus === null || item.assetTransferringStatus === "") && (!item.isDrafted))
        this.saleCompletedRealProperty = assetCollection?.realEstates?.filter((item: any) => (item.assetTransferringStatus === 'saleComplete') && (!item.isDrafted));
        this.availableCount = (this.vehicleData?.length || 0) + (this.personalPropertyData?.length || 0) + (this.businessData?.length || 0) + (this.realPropData?.length || 0);
        this.pendingCount = (this.updatedVehicleData?.length || 0) + (this.pendingPersonalPropertyData?.length || 0) + (this.pendingBusinessData?.length || 0);
        this.completeCount = (this.saleCompletedVehicle?.length || 0) + (this.saleCompletedPersonalProperty?.length || 0) + (this.saleCompletedRealProperty?.length || 0) + (this.saleCompletedBusiness?.length || 0);

        const pendingPersonalPropertyData2 = this.pendingPersonalPropertyData.filter((item: any) => item.soldTransferStatus === null);
        if (pendingPersonalPropertyData2.length > 0) {
            pendingPersonalPropertyData2.forEach((item: any) => {
                if (item.valuablePersonalTransferring == null) {
                    item.soldTransferStatus = 'Sold';
                }
                else if (item.vehicleAssetTransferring == null) {
                    item.soldTransferStatus = 'Transferred';
                }
            });
        }

        this._apiService.setLoading(false);
    }

    filterAndReorderArray(
        data: any[], // The original array of objects
        keysToInclude: string[] // The list of keys to include, in the order to be returned
    ): any[] {
        return data.map(item => {
            const filteredItem: any = {}; // Create an empty object to store the filtered keys

            // Iterate through the keys to include and add them to the filtered item
            for (let key of keysToInclude) {
                filteredItem[key] = key in item ? item[key] : undefined;

                if (key === 'vehicalAttachments' && Array.isArray(item[key])) {
                    filteredItem[key] = item[key].map((att: any) => ({
                        name: att.name,
                        typeName: att.typeName,
                        docUrl: att.docUrl,
                        originalName: att.originalName,
                        key: att.key
                    }));
                }
            }

            // Add the isSelected key with an initial value of false
            filteredItem.isSelected = false;

            return filteredItem;
        });
    }

    selectTab(tab: string) {
        if (this.currentTab === tab) {
            return;
        }
        this.currentTab = tab;
        this.selectedPersonalItems = {
            bank: [],
            uncashedCheques: [],
            nonRental: [],
            lifeInsurancePolicies: [],
            personalProperty: [],
            investments: [],
            business: [],
            settlementJudgmentAward: []
        };
        this.selectedRealItems = {
            realProperty: []
        }
        this.selectedVehicleItems = {
            vehicles: []
        }
        this.resetSelection(this.nonRentalData);
        this.resetSelection(this.bankData);
        this.resetSelection(this.uncashedChequeData);
        this.resetSelection(this.lifeInsurancePoliciesData);
        this.resetSelection(this.personalPropertyData);
        this.resetSelection(this.investmentData);
        this.resetSelection(this.businessData);
        this.resetSelection(this.settlementJudgmentAwardData);
        this.resetSelection(this.vehicleData);
        this.resetSelection(this.realPropData);
        this.resetSelection(this.updatedVehicleData);
        this.resetSelection(this.pendingPersonalPropertyData);
    }

    onBankTransferSingleEntity(item: any) {

        this.selectedPersonalItemsDuplicate = this.selectedPersonalItems;
        this.selectedPersonalItems = {
            bank: []
        }

        this.selectedPersonalItems?.['bank'].push(item.item);

        this.actionSelected = 'Transfer';
        this.openTransferPersonalAssetDialog(true, 'edit');
    }

    onBankTransfer(item: any) {


        this.selectedPersonalItemsDuplicate = this.selectedPersonalItems;
        this.selectedPersonalItems = {
            bank: []
        }

        this.selectedPersonalItemsDuplicate?.['bank'].forEach((x: any) => {
            if (x.isSelected) {
                this.selectedPersonalItems?.['bank'].push(x);
            }
        });
        if (this.selectedPersonalItems?.['bank'].length == 0) {
            this.selectedPersonalItems = {
                bank: []
            }
            this.selectedPersonalItems?.['bank'].push(item.item);
        }
        else {
            const updatedBankData = this.selectedPersonalItems?.['bank'].find((x: any) => x.id === item.item.id);
            if (updatedBankData == null) {
                this.selectedPersonalItems?.['bank'].push(item.item);
            }
        }


        this.actionSelected = 'Transfer';
        this.openTransferPersonalAssetDialog(true, 'edit');

    }

    onUncashedChequeTransfer(item: any) {

        this.selectedPersonalItemsDuplicate = this.selectedPersonalItems;
        this.selectedPersonalItems = {
            uncashedCheques: [],
        }

        this.selectedPersonalItemsDuplicate?.['uncashedCheques'].forEach((x: any) => {
            if (x.isSelected) {
                this.selectedPersonalItems?.['uncashedCheques'].push(x);
            }
        });
        if (this.selectedPersonalItems?.['uncashedCheques'].length == 0) {
            this.selectedPersonalItems = {
                uncashedCheques: []
            }
            this.selectedPersonalItems?.['uncashedCheques'].push(item.item);
        }
        else {
            const updatedBankData = this.selectedPersonalItems?.['uncashedCheques'].find((x: any) => x.id === item.item.id);
            if (updatedBankData == null) {
                this.selectedPersonalItems?.['uncashedCheques'].push(item.item);
            }
        }

        this.actionSelected = 'Transfer';
        this.openTransferPersonalAssetDialog(false, 'edit');
    }

    onLifeInsuranceTransfer(item: any) {

        this.selectedPersonalItemsDuplicate = this.selectedPersonalItems;
        this.selectedPersonalItems = {
            lifeInsurancePolicies: []
        };
        this.selectedPersonalItems?.['lifeInsurancePolicies'].push(item.item);

        this.actionSelected = 'Transfer';
        this.openTransferPersonalAssetDialog(true, 'edit');
    }

    onPersonalPropertyTransfer(item: any) {

        this.selectedPersonalItemsDuplicate = this.selectedPersonalItems;
        this.selectedPersonalItems = {
            personalProperty: []
        };
        this.selectedPersonalItems?.['personalProperty'].push(item.item);

        this.actionSelected = 'Transfer';
        this.openTransferPersonalAssetDialog(true, 'edit');
    }

    onPersonalPropertySold(event: any): void {
        this.actionSelected = 'Sold';
        this.selectedPersonalItems = {
            personalProperty: [event?.item]
        }
        this.openSoldPersonalAssetsDialog(true);
    }

    onNonRentalIncomeTransfer(event: any) { }

    onInvestmentTransfer(item: any) {

        this.selectedPersonalItemsDuplicate = this.selectedPersonalItems;
        this.selectedPersonalItems = {
            investments: []
        };
        this.selectedPersonalItems?.['investments'].push(item.item);

        this.actionSelected = 'Transfer';
        this.openTransferPersonalAssetDialog(true, 'edit');
    }

    onBusinessTransfer(item: any) {

        this.selectedPersonalItemsDuplicate = this.selectedPersonalItems;
        this.selectedPersonalItems = {
            business: []
        };
        this.selectedPersonalItems?.['business'].push(item.item);

        this.actionSelected = 'Transfer';
        this.openTransferPersonalAssetDialog(true, 'edit');
    }

    onSettlementJudgmentTransfer(event: any) { }

    onEditPersonalProperty(item: any): void {
        this.selectedPersonalItems = {
            personalProperty: [item?.item]
        }
        if (item?.item.soldTransferStatus === 'Transfer') {
            this.openTransferPersonalAssetDialog(true, 'edit');
        }
        if (item?.item.soldTransferStatus === 'Sale' || item?.item.soldTransferStatus === 'sold' || item?.item.soldTransferStatus === 'Sold') {
            this.openSoldPersonalAssetsDialog(true);
        }
    }

    onUndoPersonalProperty(item: any): void {
        this.selectedPersonalItems = {
            personalProperty: [item?.item]
        }
        if (item?.item.soldTransferStatus === 'Transfer') {
            this.openTransferPersonalAssetDialog(true, 'undo');
        }
        if (item?.item.soldTransferStatus === 'Sale' || item?.item.soldTransferStatus === 'sold' || item?.item.soldTransferStatus === 'Sold') {
            this.openSoldPersonalAssetsDialog(true, 'undo');
        }
    }

    onCompletePersonalProperty(item: any): void {
        this.selectedPersonalItems = {
            personalProperty: [item?.item]
        }
        if (item?.item.soldTransferStatus === 'Transfer') {
            this.openTransferPersonalAssetDialog(true, 'complete');
        }
        if (item?.item.soldTransferStatus === 'Sale' || item?.item.soldTransferStatus === 'sold' || item?.item.soldTransferStatus === 'Sold') {
            this.openSoldPersonalAssetsDialog(true, 'complete');
        }
    }

    onCompleteVehicleProperty(item: any): void {
        this.selectedVehicleItems = {
            vehicles: [item?.item]
        }
        if ((item.item.soldTransferStatus != 'Sold' && item.item.soldTransferStatus != 'sold' && item.item.soldTransferStatus != 'Sale') || (item.item.vehicleAssetTransferring != null))
            this.openSoldVehicleAssetsDialog(true, 'complete');
        else {
            item.item.vehicleAssetTransferring = null;
            this.openSoldVehicleDialog(false, 'complete');
        }
    }

    onUndoVehicleCompleted(item: any): void {
        this.selectedVehicleItems = {
            vehicles: [item?.item]
        }
        if (item?.item.soldTransferStatus === 'Sold' || item?.item.soldTransferStatus === 'sold') {
            this.openSoldVehicleDialog(true, 'undo');
        } else {
            this.openSoldVehicleDialogCompleted(true, 'undo');
        }
    }

    onUndoVehicleProperty(item: any): void {
        this.selectedVehicleItems = {
            vehicles: [item?.item]
        }
        this.openSoldVehicleDialog(true, 'undo');
    }

    resetSelection(data: any[]) {
        data.forEach(item => {
            item.isSelected = false;
        });
    }

    get selectedPersonalAsset(): number {
        return Object.values(this.selectedPersonalItems).reduce((total, selectedItemsForTable) => total + selectedItemsForTable.length, 0);
    }

    get selectedRealProperty(): number {
        return Object.values(this.selectedRealItems).reduce((total, selectedItemsForTable) => total + selectedItemsForTable.length, 0);
    }

    replaceKeyInArray(inputArray: any[], existingKey: string, newKey: string): any[] {
        return inputArray.map(item => {
            // Check if the old key exists
            if (item.hasOwnProperty(existingKey)) {
                // Create the new key with the value from the old key
                item[newKey] = item[existingKey];
                // Remove the old key
                delete item[existingKey];
            }
            return item;
        });
    }

    toggleDropdown() {
        this.isDropdownOpen = !this.isDropdownOpen;
    }

    goBack() {
        this.actionSelected = null;
    }

    onDocumentClick(event: any) {
        const dialogRef = this.dialog.open(DocumentViewerComponent, {
            width: '900px',
            data: {
                documents: event
            }
        });
    }


    onPersonalProp() {
        this.resetSelection(this.realPropData);
        this.resetSelection(this.vehicleData);
        this.resetSelection(this.updatedVehicleData)
        this.selectedRealItems = {
            realProperty: []
        }
        this.selectedVehicleItems = {
            vehicles: []
        }


        if (this.actionSelected === 'Transfer or Sold by Will') {
            this.selectedPersonalItemsDuplicate = this.selectedPersonalItems;
            this.selectedPersonalItems = {
                bank: [],
                uncashedCheques: [],
                nonRental: [],
                lifeInsurancePolicies: [],
                personalProperty: [],
                investments: [],
                business: [],
                settlementJudgmentAward: []
            }

            this.onPersonalAssetMultipleSelection();
        }
    }

    onPersonalAssetMultipleSelection() {
        this.selectedPersonalItemsDuplicate['bank'].filter(x => x.isSelected == true).forEach((x: any) => {
            this.selectedPersonalItems['bank'].push(x);
        });
        this.selectedPersonalItemsDuplicate['uncashedCheques'].filter(x => x.isSelected == true).forEach((x: any) => {
            this.selectedPersonalItems['uncashedCheques'].push(x);
        })
        this.selectedPersonalItemsDuplicate['nonRental'].filter(x => x.isSelected == true).forEach((x: any) => {
            this.selectedPersonalItems['nonRental'].push(x);
        })
        this.selectedPersonalItemsDuplicate['lifeInsurancePolicies'].filter(x => x.isSelected == true).forEach((x: any) => {
            this.selectedPersonalItems['lifeInsurancePolicies'].push(x);
        })
        this.selectedPersonalItemsDuplicate['personalProperty'].filter(x => x.isSelected == true).forEach((x: any) => {
            this.selectedPersonalItems['personalProperty'].push(x);
        })
        this.selectedPersonalItemsDuplicate['investments'].filter(x => x.isSelected == true).forEach((x: any) => {
            this.selectedPersonalItems['investments'].push(x);
        })
        this.selectedPersonalItemsDuplicate['business'].filter(x => x.isSelected == true).forEach((x: any) => {
            this.selectedPersonalItems['business'].push(x);
        })
        this.selectedPersonalItemsDuplicate['settlementJudgmentAward'].filter(x => x.isSelected == true).forEach((x: any) => {
            this.selectedPersonalItems['settlementJudgmentAward'].push(x);
        })

        this.actionSelected = 'Transfer';
        if (this.currentTab !== 'pending') {
            this.openTransferPersonalAssetDialog(false, 'edit');
        }
    }

    onRealProp() {
        this.resetSelection(this.vehicleData);
        this.resetSelection(this.nonRentalData);
        this.resetSelection(this.bankData);
        this.resetSelection(this.uncashedChequeData);
        this.resetSelection(this.lifeInsurancePoliciesData);
        this.resetSelection(this.personalPropertyData);
        this.resetSelection(this.investmentData);
        this.resetSelection(this.businessData);
        this.resetSelection(this.settlementJudgmentAwardData);
        this.selectedPersonalItems = {
            bank: [],
            uncashedCheques: [],
            nonRental: [],
            lifeInsurancePolicies: [],
            personalProperty: [],
            investments: [],
            business: [],
            settlementJudgmentAward: []
        }
        this.selectedVehicleItems = {
            vehicles: []
        }
    }

    onVehicles() {
        this.resetSelection(this.realPropData);
        this.resetSelection(this.nonRentalData);
        this.resetSelection(this.bankData);
        this.resetSelection(this.uncashedChequeData);
        this.resetSelection(this.lifeInsurancePoliciesData);
        this.resetSelection(this.personalPropertyData);
        this.resetSelection(this.investmentData);
        this.resetSelection(this.businessData);
        this.resetSelection(this.settlementJudgmentAwardData);
        this.resetSelection(this.pendingPersonalPropertyData);
        this.selectedPersonalItems = {
            bank: [],
            uncashedCheques: [],
            nonRental: [],
            lifeInsurancePolicies: [],
            personalProperty: [],
            investments: [],
            business: [],
            settlementJudgmentAward: []
        }
        this.selectedRealItems = {
            realProperty: []
        }
    }

    onPersonalAsset() {
        this.resetSelection(this.realPropData);
        this.resetSelection(this.vehicleData);
        this.resetSelection(this.updatedVehicleData)
        this.selectedRealItems = {
            realProperty: []
        }
        this.selectedVehicleItems = {
            vehicles: []
        }
    }

    isSoldOptionDisabled(): boolean {
        const selectedPersonalProperty = this.selectedPersonalItems['personalProperty'].length > 0;
        const otherSelectedItems = Object.keys(this.selectedPersonalItems).some(key => key !== 'personalProperty' && this.selectedPersonalItems[key].length > 0);
        return !(selectedPersonalProperty && !otherSelectedItems);
    }

    selectOption(option: string) {
        if (option === 'Sold Without Will' && this.isSoldOptionDisabled() && this.selectedAssetType === 'personal-asset') {
            return;
        }
        this.actionSelected = option;
        this.isDropdownOpen = false;
        switch (this.selectedAssetType) {
            case 'real-prop':
                this.onRealProp();
                break;
            case 'vehicles':
                this.onVehicles();
                break;
            case 'personal-asset':
                this.onPersonalProp();
                break;
            default:
                // this.onPersonalAsset();
                break;
        }
        if (this.actionSelected === 'Sold Without Will') {
            if (this.selectedAssetType === 'vehicles') {
                this.openSoldVehicleDialog();
            } else if (this.selectedAssetType === 'personal-asset') {
                this.openSoldPersonalAssetsDialog();
            }
        }
        else if (this.actionSelected === 'Sold') {
            if (this.selectedAssetType === 'vehicles') {
                this.openSoldVehicleDialog();
            } else if (this.selectedAssetType === 'personal-asset') {
                this.openSoldPersonalAssetsDialog();
            }
        }

        else if (this.actionSelected === 'complete' && this.selectedAssetType === 'vehicles') {
            this.openSoldVehicleDialog(false, this.actionSelected);
        } else if (this.actionSelected === 'complete' && this.selectedAssetType === 'personal-asset') {
            this.openSoldPersonalAssetsDialog(false, this.actionSelected);
        } else if (this.actionSelected === 'Transfer' && this.selectedAssetType === 'vehicles') {
            this.openTransferVehicleDialog();
        } else {
            if (this.selectedAssetType != 'personal-asset')
                this.openTransferVehicleDialog();
        }
    }


    selectOptionForVehicle(option: string) {
        if (option === 'Sold Without Will' && this.isSoldOptionDisabled() && this.selectedAssetType === 'personal-asset') {
            return;
        }
        this.actionSelected = option;
        this.isDropdownOpen = false;
        switch (this.selectedAssetType) {
            case 'real-prop':
                this.onRealProp();
                break;
            case 'vehicles':
                this.onVehicles();
                break;
            case 'personal-asset':
                this.onPersonalProp();
                break;
            default:
                // this.onPersonalAsset();
                break;
        }
        if (this.actionSelected === 'Sold Without Will') {
            if (this.selectedAssetType === 'vehicles') {
                this.openSoldVehicleDialog();
            } else if (this.selectedAssetType === 'personal-asset') {
                this.openSoldPersonalAssetsDialog();
            }
        } else if (this.actionSelected === 'complete' && this.selectedAssetType === 'vehicles') {
            this.openSoldVehicleDialog(false, this.actionSelected);
        } else if (this.actionSelected === 'complete' && this.selectedAssetType === 'personal-asset') {
            this.openSoldPersonalAssetsDialog(false, this.actionSelected);
        } else if (this.actionSelected === 'Transfer or Sold by Will' && this.selectedAssetType === 'vehicles') {
            this.openTransferVehicleDialogAvailable(true, 'edit');
        } else {
            if (this.selectedAssetType != 'personal-asset')
                this.openTransferVehicleDialog();
        }
    }

    clearVehicles() {
        this.selectedVehicleItems = {
            vehicles: []
        }
        this.resetSelection(this.vehicleData);
        this.vehicleAssetListingComponent.clearSelection();
    }

    onVehiclePendingEdit(item: any): void {
        this.actionSelected = 'Pending';
        this.selectedVehicleItems = {
            vehicles: [item?.item]
        }
        this.openSoldVehicleAssetsDialog(true, 'edit');
    }


    onVehicleSold(item: any): void {
        this.actionSelected = 'Sold Without Will';
        this.selectedVehicleItems = {
            vehicles: [item?.item]
        }
        this.openSoldVehicleDialog(true);
    }


    onVehicleTransferCompletedEdit(item: any): void {
        this.actionSelected = 'Transferred';
        this.selectedVehicleItems = {
            vehicles: [item?.item]
        }
        if (item?.item.soldTransferStatus === 'Sale' || item?.item.soldTransferStatus === 'sold' || item?.item.soldTransferStatus === 'Sold') {
            this.openSoldVehicleDialog(true)
        } else {
            this.openTransferVehicleCompletedDialog(true, 'edit');
        }
    }


    onVehicleTransferEdit(item: any): void {
        this.actionSelected = 'Transferred';
        this.selectedVehicleItems = {
            vehicles: [item?.item]
        }
        if ((item.item.soldTransferStatus != 'Sold' && item.item.soldTransferStatus != 'sold' && item.item.soldTransferStatus != 'Sale') || (item.item.vehicleAssetTransferring != null)) {
            this.openTransferVehicleDialog(true, 'edit');
        } else {
            item.item.vehicleAssetTransferring = null;
            this.openSoldVehicleDialog(true)
        }
    }

    get selectedVehicles(): number {
        return Object.values(this.selectedVehicleItems).reduce((total, selectedItemsForTable) => total + selectedItemsForTable.length, 0);
    }

    onVehicleSelection(category: string, selectedData: any[]) {
        this.selectedVehicleItems[category] = selectedData;
    }

    onSelectionChange(category: string, selectedData: any[]) {
        this.selectedPersonalItems[category] = selectedData;
    }



    onRealPropSelection(category: string, selectedData: any[]) {
        this.selectedRealItems[category] = selectedData;
    }

    onUndoVehiclePending(item: any): void {
        // this.actionSelected = 'SoldonVehicleTransfer
        this.selectedVehicleItems = {
            vehicles: [item?.item]
        }
        if (item.item.soldTransferStatus === 'sold' || item.item.soldTransferStatus === 'Sold') {
            if (item.item.vehicleAssetTransferring == null) {
                this.openSoldVehicleDialog(true, 'undo');
            }
            else {
                item.item.vehicleAssetTransferring = null;
                this.openSoldVehicleAssetsDialog(true, 'undoPending');
            }


        } else {
            item.item.vehicleAssetTransferring = null;
            this.openSoldVehicleAssetsDialog(true, 'undoPending');
        }
    }

    onUndoVehicle(item: any): void {
        // this.actionSelected = 'SoldonVehicleTransfer
        this.selectedVehicleItems = {
            vehicles: [item?.item]
        }
        this.openSoldVehicleDialog(true, 'undo');
    }

    onCompleteVehicle(item: any): void {
        // this.actionSelected = 'Sold';
        this.selectedVehicleItems = {
            vehicles: [item?.item]
        }
        this.openSoldVehicleDialog(true, 'complete');
    }

    onVehicleTransferAvailable(item: any): void {
        this.selectedVehicleItemsDuplicate = this.selectedVehicleItems;
        this.selectedVehicleItems = {
            vehicles: []
        }

        this.selectedVehicleItemsDuplicate?.['vehicles'].forEach((x: any) => {
            if (x.isSelected) {
                this.selectedVehicleItems?.['vehicles'].push(x);
            }
        });
        if (this.selectedVehicleItems?.['vehicles'].length == 0) {
            this.selectedVehicleItems = {
                vehicles: []
            }
            this.selectedVehicleItems?.['vehicles'].push(item.item);
        }
        else {
            const updatedVehicleData = this.selectedVehicleItems?.['vehicles'].find((x: any) => x.make === item.item.make && x.serialNo == item.item.serialNo && x.titleNo == item.item.titleNo);
            if (updatedVehicleData == null) {
                this.selectedVehicleItems?.['vehicles'].push(item.item);
            }
        }
        this.openTransferVehicleDialogAvailable(true, 'edit');
    }


    onVehicleTransfer(item: any): void {

        this.selectedVehicleItemsDuplicate = this.selectedVehicleItems;
        this.selectedVehicleItems = {
            vehicles: []
        }

        this.selectedVehicleItemsDuplicate?.['vehicles'].forEach((x: any) => {
            if (x.isSelected) {
                this.selectedVehicleItems?.['vehicles'].push(x);
            }
        });
        if (this.selectedVehicleItems?.['vehicles'].length == 0) {
            this.selectedVehicleItems = {
                vehicles: []
            }
            this.selectedVehicleItems?.['vehicles'].push(item.item);
        }
        else {
            const updatedVehicleData = this.selectedVehicleItems?.['vehicles'].find((x: any) => x.make === item.item.make && x.serialNo == item.item.serialNo && x.titleNo == item.item.titleNo);
            if (updatedVehicleData == null) {
                this.selectedVehicleItems?.['vehicles'].push(item.item);
            }
        }
        this.openTransferVehicleDialog(true, 'edit');
    }

    openSoldVehicleDialog(isSingle?: boolean, mode?: string) {
        if (!this.openingSurvey?.decedentHeir?.childrens || this.openingSurvey.decedentHeir.childrens.length === 0) {
            this.toastService.error('Please add beneficiary before proceeding', 'Error');
            return;
        }
        const dialogConfig: any = {
            data: {
                selectedVehicles: this.selectedVehicleItems,
                openingSurvey: this.openingSurvey,
                mode: mode
            }
        };

        if (mode !== 'undo') {
            dialogConfig.width = '100%';
            dialogConfig.height = '100%';
            dialogConfig.panelClass = 'full-screen-dialog';
        }

        const dialogRef = this.dialog.open(SoldVehicleComponent, dialogConfig);

        dialogRef.afterClosed().subscribe(result => {
            if (result.close && isSingle) {
                this.selectedVehicleItems = {
                    vehicles: []
                };
                this.resetSelection(this.vehicleData);
                this.resetSelection(this.updatedVehicleData);
                this.vehicleAssetListingComponent.clearSelection();
            } else if (result.added) {
                this.selectedVehicleItems = {
                    vehicles: []
                };
                this.getMatterByIdByFetch(this.matterId);
                this.extractAssets(this.assetsCollection);
            }
            this.actionSelected = null;
        });
    }


    openTransferVehicleCompletedDialog(isSingle?: boolean, mode?: string) {

        if (this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview != null) {
            localStorage.setItem('noticeOfHearingPersons', JSON.stringify(this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.noticeOfHearingPersons));
        }
        if (this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview != null) {
            localStorage.setItem('consents', JSON.stringify(this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.consents));
        }

        const dialogConfig: any = {
            data: {
                selectedVehicles: this.selectedVehicleItems,
                childList: this.childrenClassList,
                mode: mode,
                tabType: "Completed"
            },
            autoFocus: false
        };

        if (!mode || mode == 'edit') {
            dialogConfig.width = '100%';
            dialogConfig.height = '100%';
            dialogConfig.panelClass = 'full-screen-dialog';
        }

        const dialogRef = this.dialog.open(TransferVehicleComponent, dialogConfig);

        dialogRef.afterClosed().subscribe(result => {
            if (result.close && isSingle) {

                let noticeOfHearingPersons = JSON.parse(localStorage.getItem('noticeOfHearingPersons') || "[]");;
                this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.noticeOfHearingPersons = noticeOfHearingPersons;

                let consents = JSON.parse(localStorage.getItem('consents') || "[]");;
                this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.consents = consents;

                this.selectedVehicleItems = {
                    vehicles: []
                }
                this.resetSelection(this.vehicleData);
                this.resetSelection(this.updatedVehicleData);
                this.vehicleAssetListingComponent.clearSelection();
            } else if (result.added) {
                this.selectedVehicleItems = {
                    vehicles: []
                }
                this.getMatterByIdByFetch(this.matterId)
                this.extractAssets(this.assetsCollection);
            }
            else if (result.close) {

                let noticeOfHearingPersons = JSON.parse(localStorage.getItem('noticeOfHearingPersons') || "[]");;
                this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.noticeOfHearingPersons = noticeOfHearingPersons;

                let consents = JSON.parse(localStorage.getItem('consents') || "[]");;
                this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.consents = consents;

                this.selectedVehicleItems = {
                    vehicles: []
                }
                this.resetSelection(this.vehicleData);
                this.resetSelection(this.updatedVehicleData);
                this.vehicleAssetListingComponent.clearSelection();
            }
            this.actionSelected = null;
        });
    }


    openTransferVehicleDialogAvailable(isSingle?: boolean, mode?: string) {
        if (this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview != null) {
            localStorage.setItem('noticeOfHearingPersons', JSON.stringify(this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.noticeOfHearingPersons));
        }
        if (this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview != null) {
            localStorage.setItem('consents', JSON.stringify(this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.consents));
        }
        const dialogConfig: any = {
            data: {
                selectedVehicles: this.selectedVehicleItems,
                childList: this.childrenClassList,
                mode: mode,
                tabType: "Available"
            },
            autoFocus: false
        };

        if (!mode || mode == 'edit') {
            dialogConfig.width = '100%';
            dialogConfig.height = '100%';
            dialogConfig.panelClass = 'full-screen-dialog';
        }

        const dialogRef = this.dialog.open(TransferVehicleComponent, dialogConfig);

        dialogRef.afterClosed().subscribe(result => {
            if (result.close && isSingle) {
                this.selectedVehicleItems = {
                    vehicles: []
                }
                this.resetSelection(this.vehicleData);
                this.resetSelection(this.updatedVehicleData);
                this.vehicleAssetListingComponent.clearSelection();
                let noticeOfHearingPersons = JSON.parse(localStorage.getItem('noticeOfHearingPersons') || "[]");;
                this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.noticeOfHearingPersons = noticeOfHearingPersons;

                let consents = JSON.parse(localStorage.getItem('consents') || "[]");;
                this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.consents = consents;

            } else if (result.added) {
                this.selectedVehicleItems = {
                    vehicles: []
                }
                this.getMatterByIdByFetch(this.matterId)
                this.extractAssets(this.assetsCollection);
            }
            else if (result.close) {
                this.selectedVehicleItems = {
                    vehicles: []
                }
                let noticeOfHearingPersons = JSON.parse(localStorage.getItem('noticeOfHearingPersons') || "[]");;
                this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.noticeOfHearingPersons = noticeOfHearingPersons;

                let consents = JSON.parse(localStorage.getItem('consents') || "[]");;
                this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.consents = consents;

                this.resetSelection(this.vehicleData);
                this.resetSelection(this.updatedVehicleData);
                this.vehicleAssetListingComponent.clearSelection();
            }
            this.actionSelected = null;
        });
    }

    openTransferVehicleDialog(isSingle?: boolean, mode?: string) {

        if (this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview != null) {
            localStorage.setItem('noticeOfHearingPersons', JSON.stringify(this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.noticeOfHearingPersons));
        }
        if (this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview != null) {
            localStorage.setItem('consents', JSON.stringify(this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.consents));
        }

        const dialogConfig: any = {
            data: {
                selectedVehicles: this.selectedVehicleItems,
                childList: this.childrenClassList,
                mode: mode,
                tabType: "Pending"
            },
            autoFocus: false
        };

        if (!mode || mode == 'edit') {
            dialogConfig.width = '100%';
            dialogConfig.height = '100%';
            dialogConfig.panelClass = 'full-screen-dialog';
        }

        const dialogRef = this.dialog.open(TransferVehicleComponent, dialogConfig);

        dialogRef.afterClosed().subscribe(result => {
            if (result.close && isSingle) {

                let noticeOfHearingPersons = JSON.parse(localStorage.getItem('noticeOfHearingPersons') || "[]");;
                this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.noticeOfHearingPersons = noticeOfHearingPersons;

                let consents = JSON.parse(localStorage.getItem('consents') || "[]");;
                this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.consents = consents;

                this.selectedVehicleItems = {
                    vehicles: []
                }
                this.resetSelection(this.vehicleData);
                this.resetSelection(this.updatedVehicleData);
                this.vehicleAssetListingComponent.clearSelection();
            } else if (result.added) {
                this.selectedVehicleItems = {
                    vehicles: []
                }
                this.getMatterByIdByFetch(this.matterId)
                this.extractAssets(this.assetsCollection);
            }
            else if (result.close) {
                let noticeOfHearingPersons = JSON.parse(localStorage.getItem('noticeOfHearingPersons') || "[]");;
                this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.noticeOfHearingPersons = noticeOfHearingPersons;

                let consents = JSON.parse(localStorage.getItem('consents') || "[]");;
                this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.consents = consents;

                this.selectedVehicleItems = {
                    vehicles: []
                }
                this.resetSelection(this.vehicleData);
                this.resetSelection(this.updatedVehicleData);
                this.vehicleAssetListingComponent.clearSelection();
            }
            this.actionSelected = null;
        });
    }


    openSoldVehicleAssetsDialog(isSingle?: boolean, mode?: string) {
        if (!this.openingSurvey?.decedentHeir?.childrens || this.openingSurvey.decedentHeir.childrens.length === 0) {
            this.toastService.error('Please add beneficiary before proceeding', 'Error');
            return;
        }
        const dialogConfig: any = {
            data: {
                selectedVehicles: this.selectedVehicleItems,
                openingSurvey: this.openingSurvey,
                mode: mode,
                childList: this.childrenClassList,
            }
        };

        if (mode !== 'undo' && mode != "undoPending") {
            dialogConfig.width = '100%';
            dialogConfig.height = '100%';
            dialogConfig.panelClass = 'full-screen-dialog';

        }
        const dialogRef = this.dialog.open(TransferVehicleComponent, dialogConfig);

        dialogRef.afterClosed().subscribe(result => {
            if (result.close && isSingle) {
                this.selectedPersonalItems = {
                    bank: [],
                    uncashedCheques: [],
                    nonRental: [],
                    lifeInsurancePolicies: [],
                    personalProperty: [],
                    investments: [],
                    business: [],
                    settlementJudgmentAward: []
                };
                this.resetSelection(this.personalPropertyData);
                this.resetSelection(this.bankData);
                this.resetSelection(this.uncashedChequeData);
                this.resetSelection(this.lifeInsurancePoliciesData);
                this.resetSelection(this.investmentData);
                this.resetSelection(this.businessData);
                this.resetSelection(this.settlementJudgmentAwardData);
                this.resetSelection(this.nonRentalData);
                this.personalAssetListingComponents.forEach(component => component.clearSelection());
            } else if (result.added) {
                this.selectedPersonalItems = {
                    bank: [],
                    uncashedCheques: [],
                    nonRental: [],
                    lifeInsurancePolicies: [],
                    personalProperty: [],
                    investments: [],
                    business: [],
                    settlementJudgmentAward: []
                };
                this.getMatterByIdByFetch(this.matterId);
                this.extractAssets(this.assetsCollection);
            }
            this.actionSelected = null;
        });
    }

    openSoldPersonalAssetsDialog(isSingle?: boolean, mode?: string) {
        if (!this.openingSurvey?.decedentHeir?.childrens || this.openingSurvey.decedentHeir.childrens.length === 0) {
            this.toastService.error('Please add beneficiary before proceeding', 'Error');
            return;
        }
        const dialogConfig: any = {
            data: {
                selectedPersonalAssets: this.selectedPersonalItems,
                openingSurvey: this.openingSurvey,
                mode: mode
            }
        };

        if (mode !== 'undo') {
            dialogConfig.width = '100%';
            dialogConfig.height = '100%';
            dialogConfig.panelClass = 'full-screen-dialog';

        }
        const dialogRef = this.dialog.open(SoldPersonalAssetsComponent, dialogConfig);

        dialogRef.afterClosed().subscribe(result => {
            if (result.close && isSingle) {
                this.selectedPersonalItems = {
                    bank: [],
                    uncashedCheques: [],
                    nonRental: [],
                    lifeInsurancePolicies: [],
                    personalProperty: [],
                    investments: [],
                    business: [],
                    settlementJudgmentAward: []
                };
                this.resetSelection(this.personalPropertyData);
                this.resetSelection(this.bankData);
                this.resetSelection(this.uncashedChequeData);
                this.resetSelection(this.lifeInsurancePoliciesData);
                this.resetSelection(this.investmentData);
                this.resetSelection(this.businessData);
                this.resetSelection(this.settlementJudgmentAwardData);
                this.resetSelection(this.nonRentalData);
                this.personalAssetListingComponents.forEach(component => component.clearSelection());
            } else if (result.added) {
                this.selectedPersonalItems = {
                    bank: [],
                    uncashedCheques: [],
                    nonRental: [],
                    lifeInsurancePolicies: [],
                    personalProperty: [],
                    investments: [],
                    business: [],
                    settlementJudgmentAward: []
                };
                this.getMatterByIdByFetch(this.matterId);
                this.extractAssets(this.assetsCollection);
            }
            this.actionSelected = null;
        });
    }

    openSoldVehicleDialogCompleted(isSingle?: boolean, mode?: string) {
        const dialogConfig: any = {
            data: {
                selectedVehicles: this.selectedVehicleItems,
                openingSurvey: this.openingSurvey,
                mode: mode
            }
        };

        if (mode !== 'undo') {
            dialogConfig.width = '100%';
            dialogConfig.height = '100%';
            dialogConfig.panelClass = 'full-screen-dialog';
        }

        const dialogRef = this.dialog.open(TransferVehicleComponent, dialogConfig);

        dialogRef.afterClosed().subscribe(result => {
            if (result.close && isSingle) {
                this.selectedVehicleItems = {
                    vehicles: []
                };
                this.resetSelection(this.vehicleData);
                this.resetSelection(this.updatedVehicleData);
                this.vehicleAssetListingComponent.clearSelection();
            } else if (result.added) {
                this.selectedVehicleItems = {
                    vehicles: []
                };
                this.getMatterByIdByFetch(this.matterId);
                this.extractAssets(this.assetsCollection);
            }
            this.actionSelected = null;
        });
    }

    openTransferPersonalAssetDialog(isSingle?: boolean, mode?: string) {
        const dialogConfig: any = {
            data: {
                selectedPersonalAsset: this.selectedPersonalItems,
                childList: this.childrenClassList,
                openingSurvey: this.openingSurvey,
                mode: mode,
                tabType: "Pending"
            },
            autoFocus: false
        };

        if (!mode || mode == 'edit' || mode == 'complete') {
            dialogConfig.width = '100%';
            dialogConfig.height = '100%';
            dialogConfig.panelClass = 'full-screen-dialog';
        }
        const dialogRef = this.dialog.open(TransferPersonalAssetComponent, dialogConfig);

        dialogRef.afterClosed().subscribe(result => {
            if (result.close && isSingle) {
                this.selectedPersonalItems = {
                    bank: [],
                    uncashedCheques: [],
                    nonRental: [],
                    lifeInsurancePolicies: [],
                    personalProperty: [],
                    investments: [],
                    business: [],
                    settlementJudgmentAward: []
                }
                this.actionSelected = null;
                this.personalAssetListingComponents.forEach(component => component.clearSelection());
            } else if (result.added) {
                this.selectedPersonalItems = {
                    bank: [],
                    uncashedCheques: [],
                    nonRental: [],
                    lifeInsurancePolicies: [],
                    personalProperty: [],
                    investments: [],
                    business: [],
                    settlementJudgmentAward: []
                }
                this.getMatterByIdByFetch(this.matterId)
                this.extractAssets(this.assetsCollection);
            }
            if (result.close) {
                this.selectedPersonalItems = {
                    bank: [],
                    uncashedCheques: [],
                    nonRental: [],
                    lifeInsurancePolicies: [],
                    personalProperty: [],
                    investments: [],
                    business: [],
                    settlementJudgmentAward: []
                }
                this.actionSelected = null;
                this.personalAssetListingComponents.forEach(component => component.clearSelection());
            }
        });
    }


    onUndoPersonalAssetCompleted(event: any, type: string) {


        if (type == 'bank') {
            this.selectedPersonalItems = {
                bank: [event.item]
            }

        }
        else if (type == 'lifeInsurancePolicies') {
            this.selectedPersonalItems = {
                lifeInsurancePolicies: [event.item]
            }

        }
        else if (type == 'personalProperty') {
            this.selectedPersonalItems = {
                personalProperty: [event.item]
            }
        }

        else if (type == 'investments') {
            this.selectedPersonalItems = {
                investments: [event.item]
            }

        }

        else if (type == 'businesses') {
            this.selectedPersonalItems = {
                business: [event.item]
            }
        }
        if (event?.item.soldTransferStatus === 'sold' || event?.item.soldTransferStatus === 'Sold') {
            this.openSoldPersonalAssetsDialog(true, 'undo');
        } else {
            this.openSoldVehicleDialogUndoCompleted(event, type, true, 'undo');
        }
    }


    openSoldVehicleDialogUndoCompleted(event: any, type: string, isSingle?: boolean, mode?: string,) {
        const dialogConfig: any = {
            data: {
                selectedPersonalAsset: this.selectedPersonalItems,
                openingSurvey: this.openingSurvey,
                mode: mode
            }
        };

        if (mode !== 'undo') {
            dialogConfig.width = '100%';
            dialogConfig.height = '100%';
            dialogConfig.panelClass = 'full-screen-dialog';
        }

        const dialogRef = this.dialog.open(TransferPersonalAssetComponent, dialogConfig);

        dialogRef.afterClosed().subscribe(result => {
            if (result.close && isSingle) {
                this.selectedVehicleItems = {
                    vehicles: []
                };
                this.resetSelection(this.vehicleData);
                this.resetSelection(this.updatedVehicleData);
            } else if (result.added) {
                this.selectedVehicleItems = {
                    vehicles: []
                };
                this.getMatterByIdByFetch(this.matterId);
                this.extractAssets(this.assetsCollection);
            }
            this.actionSelected = null;
        });
    }

    clearPersonalAssets() {
        this.selectedPersonalItems = {
            bank: [],
            uncashedCheques: [],
            nonRental: [],
            lifeInsurancePolicies: [],
            personalProperty: [],
            investments: [],
            business: [],
            settlementJudgmentAward: []
        };
        this.resetSelection(this.bankData);
        this.resetSelection(this.uncashedChequeData);
        this.resetSelection(this.lifeInsurancePoliciesData);
        this.resetSelection(this.personalPropertyData);
        this.resetSelection(this.nonRentalData);
        this.resetSelection(this.investmentData);
        this.resetSelection(this.businessData);
        this.resetSelection(this.settlementJudgmentAwardData);
        this.personalAssetListingComponents.forEach(component => component.clearSelection());
    }


    onLifeInsuranceTransferEditSingleEntity(item: any) {
        this.selectedPersonalItemsDuplicate = this.selectedPersonalItems;
        this.selectedPersonalItems = {
            lifeInsurancePolicies: [],
        }

        this.selectedPersonalItems?.['lifeInsurancePolicies'].push(item.item);

        this.actionSelected = 'Transfer';
        this.openTransferPersonalAssetDialog(true, 'edit');
    }

    onPersonalPropertyTransferEditSingleEntity(item: any) {
        this.selectedPersonalItemsDuplicate = this.selectedPersonalItems;
        this.selectedPersonalItems = {
            personalProperty: [],
        }

        this.selectedPersonalItems?.['personalProperty'].push(item.item);

        this.actionSelected = 'Transfer';
        this.openTransferPersonalAssetDialog(true, 'edit');
    }

    onBankTransferEditSingleEntity(item: any) {
        this.selectedPersonalItemsDuplicate = this.selectedPersonalItems;
        this.selectedPersonalItems = {
            bank: []
        }

        this.selectedPersonalItems?.['bank'].push(item.item);

        this.actionSelected = 'Transfer';
        this.openTransferPersonalAssetDialog(true, 'edit');
    }

    onRealPropertyTransfer(item: any) {
        this.selectedRealItems = {
            realProperty: [item?.item]
        };
        this.realAssetTransfer(true);
    }

    clearRealAssets() {
        this.selectedRealItems = {
            realProperty: []
        }
        this.resetSelection(this.realPropData);
        this.realAssetListingComponent.clearSelection();
    }

    realAssetTransfer(isSingle?: boolean, mode?: string) {
        const dialogConfig: any = {
            data: {
                selectedRealAssets: this.selectedRealItems,
                openingSurvey: this.openingSurvey,
                mode: mode
            }
        };

        if (mode !== 'undo') {
            dialogConfig.width = '100%';
            dialogConfig.height = '100%';
            dialogConfig.panelClass = 'full-screen-dialog';
        }

        const dialogRef = this.dialog.open(TransferRealAssetComponent, dialogConfig);

        dialogRef.afterClosed().subscribe(result => {
            if (result.close && isSingle) {
                this.selectedRealItems = {
                    realProperty: []
                };
                this.resetSelection(this.realPropData);
                this.realAssetListingComponent.clearSelection();
            } else if (result.added) {
                this.selectedRealItems = {
                    realProperty: []
                };
                this.getMatterByIdByFetch(this.matterId);
                this.extractAssets(this.assetsCollection);
            }
            this.actionSelected = null;
        });
    }

    onEditRealProp(item: any) {
        this.selectedRealItems = {
            realProperty: [item?.item]
        }
        this.realAssetTransfer(true, 'edit');
    }

    onUndoRealProp(item: any) {
        this.selectedRealItems = {
            realProperty: [item?.item]
        }
        this.realAssetTransfer(true, 'undo');
    }

    onCompletePendingBusiness(item: any) {
        this.selectedPersonalItems = {
            business: [item?.item]
        }
        this.openTransferPersonalAssetDialog(true, 'complete');
    }

    onUndoPendingBusiness(item: any) {
        this.selectedPersonalItems = {
            business: [item?.item]
        }
        this.openTransferPersonalAssetDialog(true, 'undo');
    }

    onEditPendingBusiness(item: any) {
        this.selectedPersonalItems = {
            business: [item?.item]
        }
        this.openTransferPersonalAssetDialog(true, 'edit');
    }

    @HostListener('document:click', ['$event'])
    onClick(event: MouseEvent) {
        const target = event.target as HTMLElement;

        if (!target.closest('.relative')) {
            this.isDropdownOpen = false;
        }
    }

}

export class dropDownList {
    constructor() {
        this.name = "";
        this.value = 0;
        this.relationShip = "";
    }
    name?: string;
    value?: number;
    relationShip?: string;
}