import { Component, EventEmitter, Inject, Input, OnInit, Output, ViewChild } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import {
    FormArray,
    FormBuilder,
    FormGroup,
    FormsModule,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { dropDownList } from '../asset-transferring/asset-transferring.component';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule, MatSelect } from '@angular/material/select';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef, MatDialog } from '@angular/material/dialog';
import { DropdownComponent, MultiChoiceDropdownComponent, SearchableDropdownComponent, ToastService } from '@kingprobate/modules/shared/ui';
import { SidebarService } from '../services/sidebar.service';
import { Distributee, VehicleAssetTransferring } from '../../../../add-matter/src/lib/matter';
import { AssetTransferringService } from '../services/asset-transferring.service';
import { SAVE_OPENING_SURVERY } from '../GraphQL/mutation';
import { TransferVehicleModalComponent } from '../transfer-vehicle-modal/transfer-vehicle-modal.component';
import { FeatureFlagService } from '../services/feature-flag.service';
import { RemoveIfFeatureOffStandAloneDirective } from '../services/remove-if-feature-off-standalone';
import { NgxMaterialTimepickerModule, NgxMaterialTimepickerComponent } from 'ngx-material-timepicker';
import { MatInputModule } from '@angular/material/input';
import { COUNTIES, STATES } from '../matters.constant';
import { NumericDirective } from 'src/app/core/directives/numeric.directive';
import { ISurveySpouseChildernModel } from '../../../../models/matterModel';
import { DateUtilsService } from 'src/services/date-util.service';

@Component({
    selector: 'app-transfer-personal-asset',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDatepickerModule,
        MatFormFieldModule,
        MatSelectModule,
        MatFormFieldModule,
        MatDialogModule,
        FormsModule,
        DropdownComponent,
        RemoveIfFeatureOffStandAloneDirective,
        NgxMaterialTimepickerModule,
        MatInputModule,
        SearchableDropdownComponent,
        NumericDirective,
        MultiChoiceDropdownComponent
    ],
    templateUrl: './transfer-personal-asset.component.html',
    styleUrls: ['./transfer-personal-asset.component.scss'],
})
export class TransferPersonalAssetComponent implements OnInit {
    @ViewChild('timePicker') timePicker!: NgxMaterialTimepickerComponent;
    submitted: boolean = false;
    @Input() selectedAssets: any;
    @Input() beneficiary: dropDownList[] = [];
    @Input() assetType: any;
    @Output() answeredQuestions = new EventEmitter<any>();
    @Output() selectionConfirmed = new EventEmitter<any>();
    @Output() preReqBack = new EventEmitter<void>();

    vehicalsListData: IVehicleDetailsModel[] = [];
    childrenClassList: any[] = [];
    selectedBeneficiaryForBank: number[] = [];
    selectedBeneficiaryForInsurance: number[] = [];
    selectedBeneficiaryForPersonalProperty: number[] = [];
    selectedBeneficiaryForInvestments: number[] = [];
    selectedBeneficiaryForBusiness: number[] = [];
    beneficiaryDuplicate: dropDownList[] = [];
    form: FormGroup;
    distributionInKindForm!: any;
    totalQuestions: number = 0;
    showValidationMessages = false;
    addNewBeneficiaryList: any[];
    contentOptionList: any[];
    beneficiaryDuplicateForNewRecord: any;
    consentOptions!: { display: string, value: string }[];
    noticeHearingOptions!: any[];
    showNewTransfereeForm = false;
    newTransfereeForm: FormGroup;
    states = STATES;
    counties = COUNTIES;
    isMandatory: boolean = false;
    survivingSpouseError: boolean = false;
    showPendingMessage: boolean = false;
    initialFormState: any;
    distributeList: any[] = [];

    // Date filter to allow only current and future dates
    // dateFilter = (date: Date | null): boolean => {
    //     const today = new Date();
    //     today.setHours(0, 0, 0, 0); // Set the time to midnight to compare only the date part
    //     return date ? date >= today : false;
    // };

    constructor(
        private readonly fb: FormBuilder,
        @Inject(DOCUMENT) private readonly document: Document,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private readonly _sideBaseService: SidebarService,
        private readonly assetTransferringService: AssetTransferringService,
        private readonly toastService: ToastService,
        private readonly dialog: MatDialog,
        private readonly _featureFlagService: FeatureFlagService,
        public dialogRef: MatDialogRef<TransferPersonalAssetComponent>,
        private readonly _dateUtils: DateUtilsService
    ) {
        this.contentOptionList = [];
        this.addNewBeneficiaryList = [];
        const distributionInKindData = this.data.openingSurvey.decedentAssets.distributionInKindUserInterview || {};
        this.initialFormState = JSON.parse(JSON.stringify(distributionInKindData));
        this.form = this.fb.group({
            bank: this.fb.array([]),
            lifeInsurancePolicies: this.fb.array([]),
            personalProperty: this.fb.array([]),
            investments: this.fb.array([]),
            business: this.fb.array([])
        });

        this.distributionInKindForm = this.fb.group({
            areAssetsSufficientForDebts: [distributionInKindData.areAssetsSufficientForDebts || null],
            areDebtsPaidOrSecured: [distributionInKindData.areDebtsPaidOrSecured || null],
            allInterestedPersonsConsented: [distributionInKindData.allInterestedPersonsConsented || null],
            allInterestedPersonsNotConsented: [distributionInKindData.allInterestedPersonsNotConsented || null],
            consents: [distributionInKindData.consents || []],
            satisfyAllowanceForSupport: [distributionInKindData.satisfyAllowanceForSupport || false],
            includeSurvivingSpouse: [distributionInKindData.includeSurvivingSpouse || false],
            includeMinorChildren: [distributionInKindData.includeMinorChildren || false],
            consentBySurvivingSpouse: [distributionInKindData.consentBySurvivingSpouse || false],
            specificMonetaryShareDue: [distributionInKindData.specificMonetaryShareDue || null],
            propertyValueDistributedToSpouse: [distributionInKindData.propertyValueDistributedToSpouse || null],
            probateAssetsPreviouslyReceived: [distributionInKindData.probateAssetsPreviouslyReceived || null],
            remainingSpecificMonetaryShare: [{ value: distributionInKindData.remainingSpecificMonetaryShare || null, disabled: true }],
            noticeOfHearingPersons: [distributionInKindData.noticeOfHearingPersons || []],
            hearingDate: [distributionInKindData.hearingDate || null],
            hearingTime: [distributionInKindData.hearingTime || null]
        });
        this.distributionInKindForm.get('areAssetsSufficientForDebts')?.valueChanges.subscribe((value: any) => {
            if (value) {
                this.distributionInKindForm.get('areDebtsPaidOrSecured')?.setValue(false);
            }
        });

        this.distributionInKindForm.get('areDebtsPaidOrSecured')?.valueChanges.subscribe((value: any) => {
            if (value) {
                this.distributionInKindForm.get('areAssetsSufficientForDebts')?.setValue(false);
            }
        });

        this.distributionInKindForm.get('allInterestedPersonsConsented')?.valueChanges.subscribe((value: any) => {
            if (value) {
                this.distributionInKindForm.get('allInterestedPersonsNotConsented')?.setValue(false);
            }
        });

        this.distributionInKindForm.get('allInterestedPersonsNotConsented')?.valueChanges.subscribe((value: any) => {
            if (value) {
                this.distributionInKindForm.get('allInterestedPersonsConsented')?.setValue(false);
            }
        });

        // Add value change subscription for satisfyAllowanceForSupport
        this.distributionInKindForm.get('satisfyAllowanceForSupport')?.valueChanges.subscribe((value: any) => {
            if (!value) {
                this.distributionInKindForm.get('includeSurvivingSpouse')?.setValue(false);
                this.distributionInKindForm.get('includeMinorChildren')?.setValue(false);
            }
        });

        // Add value change subscription for consentBySurvivingSpouse
        this.distributionInKindForm.get('consentBySurvivingSpouse')?.valueChanges.subscribe((value: any) => {
            if (!value) {
                this.distributionInKindForm.get('specificMonetaryShareDue')?.setValue(null);
                this.distributionInKindForm.get('propertyValueDistributedToSpouse')?.setValue(null);
                this.distributionInKindForm.get('probateAssetsPreviouslyReceived')?.setValue(null);
                this.distributionInKindForm.get('remainingSpecificMonetaryShare')?.setValue(null);
            }
        });

        // Add value change subscriptions for calculation
        this.distributionInKindForm.get('specificMonetaryShareDue')?.valueChanges.subscribe(() => {
            this.calculateRemainingSpecificMonetaryShare();
        });
        this.distributionInKindForm.get('propertyValueDistributedToSpouse')?.valueChanges.subscribe(() => {
            this.calculateRemainingSpecificMonetaryShare();
        });
        this.distributionInKindForm.get('probateAssetsPreviouslyReceived')?.valueChanges.subscribe(() => {
            this.calculateRemainingSpecificMonetaryShare();
        });

        const mandatoryFields = [
            'consents',
            'noticeOfHearingPersons',
            'hearingDate',
            'hearingTime'
        ];

        const fieldsToWatch = [
            'areAssetsSufficientForDebts',
            'areDebtsPaidOrSecured',
            'allInterestedPersonsConsented',
            'allInterestedPersonsNotConsented',
            'satisfyAllowanceForSupport',
            'consentBySurvivingSpouse'
        ];

        fieldsToWatch.forEach(field => {
            this.distributionInKindForm.get(field)?.valueChanges.subscribe((value: any) => {
                if (value) {
                    mandatoryFields.forEach(mandatoryField => {
                        this.distributionInKindForm.get(mandatoryField)?.setValidators(Validators.required);
                        this.distributionInKindForm.get(mandatoryField)?.updateValueAndValidity();
                    });
                } else {
                    const allUnchecked = fieldsToWatch.every(f => !this.distributionInKindForm.get(f)?.value);
                    if (allUnchecked) {
                        mandatoryFields.forEach(mandatoryField => {
                            this.distributionInKindForm.get(mandatoryField)?.clearValidators();
                            this.distributionInKindForm.get(mandatoryField)?.updateValueAndValidity();
                        });
                    }
                }
                this.updateMandatoryFields();
            });
        });

        this.newTransfereeForm = this.fb.group({
            name: ['', Validators.required],
            streetAddress: ['', Validators.required],
            city: ['', Validators.required],
            county: ['Franklin'],
            state: ['OH', Validators.required],
            relationship: null,
            zip: ['', Validators.required]
        });
    }

    ngOnInit() {
        this.getBenefiaryListForContentOption();
        this.selectedAssets = this.data.selectedPersonalAsset;

        if (this.data.mode === 'undo' && this.data.selectedPersonalAsset.business && this.data.selectedPersonalAsset.business.length > 0) {
            this.checkBusinessUndo()
        }
        if (this.data.mode === 'undo' && this.data.selectedPersonalAsset.personalProperty && this.data.selectedPersonalAsset.personalProperty.length > 0) {
            this.checkPersonalPropertyUndo();
        }

        this.consentOptions = [];
        this.consentOptions = this.contentOptionList.map((child: any) => ({
            display: `${child.childrenName} | ${child.relationship}`,
            value: child.childrenName
        }));

        this.noticeHearingOptions = [];
        this.noticeHearingOptions = this.contentOptionList.map((child: any) => ({
            name: child.childrenName,
            streetAddress: child.streetAddress1,
            city: child.city,
            state: child.state,
            zip: child.zipCode,
            county: child.county,
            relationship: child.relationship
        }));
        // this.distributionInKindForm.get('noticeOfHearingPersons')?.setValue(this.consentOptions.map(option => option.value));
        this.data.childList = this.data.childList.filter((x: any) => x.name != '');
        this.beneficiaryDuplicate = this.data.childList;

        // Apply validators if any of the fieldsToWatch are checked
        const fieldsToWatch = [
            'areAssetsSufficientForDebts',
            'areDebtsPaidOrSecured',
            'allInterestedPersonsConsented',
            'allInterestedPersonsNotConsented',
            'satisfyAllowanceForSupport',
            'consentBySurvivingSpouse'
        ];

        const mandatoryFields = [
            'consents',
            'noticeOfHearingPersons',
            'hearingDate',
            'hearingTime'
        ];

        const isAnyFieldChecked = fieldsToWatch.some(field => this.distributionInKindForm.get(field)?.value);
        if (isAnyFieldChecked) {
            mandatoryFields.forEach(mandatoryField => {
                this.distributionInKindForm.get(mandatoryField)?.setValidators(Validators.required);
                this.distributionInKindForm.get(mandatoryField)?.updateValueAndValidity();
            });
            this.isMandatory = true;
        }

        if (this.data.mode == 'edit' || this.data.mode == 'complete') {
            this.addBankQuestions();
            this.addLifeInsuranceQuestions();
            this.addPersonalPropertyQuestions();
            this.addInvestmentsQuestions();
            this.addBusinessQuestions();
            this.populateData();

            // Apply formatCurrency to prefilled values
            // this.formatCurrencyOnInit();
        }
        else {
            this.addBankQuestions();
            this.addLifeInsuranceQuestions();
        }
    }

    checkBusinessUndo() {
        this.data.selectedPersonalAsset?.business.forEach((x: any) => {
            if (x.assetTransferringStatus === 'salePending') {
                this.showPendingMessage = true;
            }
        });
    }

    checkPersonalPropertyUndo() {
        this.data.selectedPersonalAsset?.personalProperty.forEach((x: any) => {
            if (x.assetTransferringStatus === 'salePending') {
                this.showPendingMessage = true;
            }
        });
    }

    // Add a new method to format currency for prefilled values
    private formatCurrencyOnInit(): void {
        const specificMonetaryShareDue = this.distributionInKindForm.get('specificMonetaryShareDue');
        const propertyValueDistributedToSpouse = this.distributionInKindForm.get('propertyValueDistributedToSpouse');
        const probateAssetsPreviouslyReceived = this.distributionInKindForm.get('probateAssetsPreviouslyReceived');

        if (specificMonetaryShareDue?.value) {
            specificMonetaryShareDue.setValue(parseFloat(specificMonetaryShareDue.value).toFixed(2));
        }
        if (propertyValueDistributedToSpouse?.value) {
            propertyValueDistributedToSpouse.setValue(parseFloat(propertyValueDistributedToSpouse.value).toFixed(2));
        }
        if (probateAssetsPreviouslyReceived?.value) {
            probateAssetsPreviouslyReceived.setValue(parseFloat(probateAssetsPreviouslyReceived.value).toFixed(2));
        }
    }

    private updateMandatoryFields(): void {
        const fieldsToWatch = [
            'areAssetsSufficientForDebts',
            'areDebtsPaidOrSecured',
            'allInterestedPersonsConsented',
            'allInterestedPersonsNotConsented',
            'satisfyAllowanceForSupport',
            'consentBySurvivingSpouse'
        ];

        const isAnyFieldChecked = fieldsToWatch.some(field => this.distributionInKindForm.get(field)?.value);
        this.isMandatory = isAnyFieldChecked;
    }

    shouldShowDependentCheckboxes(): boolean {
        return this.distributionInKindForm.get('satisfyAllowanceForSupport')?.value;
    }

    shouldShowMonetaryShareFields(): boolean {
        return this.distributionInKindForm.get('consentBySurvivingSpouse')?.value;
    }

    calculateRemainingSpecificMonetaryShare(): void {
        const specificMonetaryShareDue = parseFloat(this.distributionInKindForm.get('specificMonetaryShareDue')?.value) || 0;
        const propertyValueDistributedToSpouse = parseFloat(this.distributionInKindForm.get('propertyValueDistributedToSpouse')?.value) || 0;
        const probateAssetsPreviouslyReceived = parseFloat(this.distributionInKindForm.get('probateAssetsPreviouslyReceived')?.value) || 0;

        if (propertyValueDistributedToSpouse > (specificMonetaryShareDue + probateAssetsPreviouslyReceived)) {
            this.distributionInKindForm.get('propertyValueDistributedToSpouse')?.setErrors({ 'exceedsSum': true });
        } else {
            this.distributionInKindForm.get('propertyValueDistributedToSpouse')?.setErrors(null);
        }

        let remainingSpecificMonetaryShare = specificMonetaryShareDue + probateAssetsPreviouslyReceived - propertyValueDistributedToSpouse;
        remainingSpecificMonetaryShare = remainingSpecificMonetaryShare < 0 ? 0 : remainingSpecificMonetaryShare;
        this.distributionInKindForm.get('remainingSpecificMonetaryShare')?.setValue(remainingSpecificMonetaryShare.toFixed(2));
    }

    formatCurrency(event: any): void {
        const value = parseFloat(event.target.value.replace(/[^0-9.-]+/g, ''));
        event.target.value = isNaN(value) ? '' : value.toFixed(2);
    }

    preventNonNumericInput(event: KeyboardEvent): void {
        if (event.key && !/[\d.]/.test(event.key)) {
            event.preventDefault();
        }
    }

    getConsentDisplay(value: string): string {
        const consent = this.consentOptions.find(option => option.value === value);
        return consent ? consent.display : value;
    }

    getNoticeHearingDisplay(value: any): string {
        if (value.relationship) {
            return `${value.name} | ${value.relationship}`;
        } else {
            return value.name;
        }
    }

    compareNoticeOfHearingPersons(p1: any, p2: any): boolean {
        if (p1 && p2) {
            return p1.name === p2.name;
        }
        return false;
    }

    removeConsent(value: string): void {
        const consents = this.distributionInKindForm.get('consents')?.value || [];
        const index = consents.indexOf(value);
        if (index >= 0) {
            consents.splice(index, 1);
            this.distributionInKindForm.get('consents')?.setValue(consents);
        }

        const noticeOfHearingPersons = this.distributionInKindForm.get('noticeOfHearingPersons')?.value || [];
        const noticeIndex = noticeOfHearingPersons.indexOf(value);
        if (noticeIndex >= 0) {
            noticeOfHearingPersons.splice(noticeIndex, 1);
            this.distributionInKindForm.get('noticeOfHearingPersons')?.setValue(noticeOfHearingPersons);
        }
    }

    generatePayloadDistributionKind(): void {
        if (this.distributionInKindForm.get('satisfyAllowanceForSupport')?.value) {
            const includeSurvivingSpouse = this.distributionInKindForm.get('includeSurvivingSpouse')?.value;
            const includeMinorChildren = this.distributionInKindForm.get('includeMinorChildren')?.value;

            if (!includeSurvivingSpouse && !includeMinorChildren) {
                this.toastService.error('Select Surviving Spouse or Minor Children for support allowance.', 'Error');
                this.survivingSpouseError = true;
                return;
            } else {
                this.survivingSpouseError = false;
            }
        } else {
            this.survivingSpouseError = false;
        }

        if (this.distributionInKindForm.get('consentBySurvivingSpouse')?.value) {
            const specificMonetaryShareDue = this.distributionInKindForm.get('specificMonetaryShareDue')?.value;
            const propertyValueDistributedToSpouse = this.distributionInKindForm.get('propertyValueDistributedToSpouse')?.value;
            const probateAssetsPreviouslyReceived = this.distributionInKindForm.get('probateAssetsPreviouslyReceived')?.value;

            if (!specificMonetaryShareDue && !propertyValueDistributedToSpouse && !probateAssetsPreviouslyReceived) {
                this.distributionInKindForm.get('consentBySurvivingSpouse')?.setValue(false);
            }
        }
        this.distributionInKindForm.get('hearingDate')?.setValue(this._dateUtils.formatDateForStorage(this.distributionInKindForm.get('hearingDate')?.value));

        const noticeOfHearingPersons = this.distributionInKindForm.get('noticeOfHearingPersons')?.value || [];
        const updatedNoticeOfHearingPersons = noticeOfHearingPersons.map((person: any) => {
            if (person.relationship) {
                const child = this.data.openingSurvey.decedentHeir?.childrens.find((child: any) => child.childrenName === person.childrenName);
                if (child) {
                    return {
                        name: child.childrenName,
                        streetAddress: child.streetAddress1,
                        city: child.city,
                        state: child.state,
                        zip: child.zipCode,
                        county: child.county,
                        relationship: child.relationship
                    };
                }
            }
            return person;
        });

        this.distributionInKindForm.get('remainingSpecificMonetaryShare')?.enable();
        const payload = {
            ...this.distributionInKindForm.value,
            noticeOfHearingPersons: updatedNoticeOfHearingPersons
        };
        this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview = payload;
        this.distributionInKindForm.get('remainingSpecificMonetaryShare')?.disable();
    }

    addNewTransferee(matSelect: MatSelect): void {
        this.showNewTransfereeForm = true;
        this.newTransfereeForm.reset({
            name: null,
            streetAddress: null,
            county: 'Franklin',
            city: null,
            state: 'OH',
            zipCode: null
        });
        matSelect.close();
    }

    saveNewTransferee(): void {
        if (this.newTransfereeForm.valid) {
            const newTransferee = {
                ...this.newTransfereeForm.value,
            };
            // Add the new transferee to the consents list
            const consents = this.distributionInKindForm.get('noticeOfHearingPersons')?.value || [];
            consents.push(newTransferee);
            this.distributionInKindForm.get('noticeOfHearingPersons')?.setValue(consents);

            this.showNewTransfereeForm = false;
            this.newTransfereeForm.reset();
        }
    }

    onNoticeOfHearingChange(event: any): void {
        this.distributionInKindForm.get('noticeOfHearingPersons')?.setValue(event);
    }

    cancelNewTransfereeForm(): void {
        this.showNewTransfereeForm = false;
        this.newTransfereeForm.reset();
    }

    onCancel(showToaster?: boolean) {
        if (showToaster || this.data.mode === 'success') {
            this.toastService.success('The Form is Being Completed.', 'Success');
            this.dialogRef.close({ added: true });
            return;
        }
        this.distributionInKindForm.patchValue(this.initialFormState);
        this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview = this.initialFormState;
        this.dialogRef.close({ close: true });
    }

    selectedSaleMethod(event: any, index: number) {
        this.form.value.vehicles[index].entitlement = event;
        this.vehiclesFormArray.controls[index].get('entitlement')?.setValue(event);
        if (event == '' || event == 'Other (please specify)') {
            this.vehiclesFormArray.controls[index].get('otherDetails')?.setValidators([Validators.required]);
        }
        else {
            this.vehiclesFormArray.controls[index].get('otherDetails')?.removeValidators(Validators.required);
            this.vehiclesFormArray.controls[index].get("otherDetails")?.setValue(null);
            this.vehiclesFormArray.controls[index].get("otherDetails")?.setErrors(null);
        }
    }

    checkAssets() {
        if (this.selectedAssets?.vehicles?.length > 0) {
            this.addVehicleDropdown(); // Start with one vehicle dropdown
        }

        // Similarly handle other assets if needed
        if (
            this.selectedAssets?.bank?.length > 0 ||
            this.selectedAssets?.lifeInsurancePolicies?.length > 0
        ) {
            this.addOtherAssetQuestions(); // Add other asset questions section
        }
    }

    addVehicleDropdown() {
        const vehicleFormGroup = this.fb.group({
            bankName: [''],
            otherDetails: [''],
            beneficiary: ['', Validators.required],
            beneficiaryIndex: [''],
            beneficiaryList: this.fb.array([]),
        });

        this.vehiclesFormArray.push(vehicleFormGroup);
    }

    get vehiclesFormArray() {
        return this.form.get('bank') as FormArray;
    }


    get otherAssetsFormArray() {
        return this.form.get('otherAssets') as FormArray;
    }

    addBankQuestions() {
        this.selectedAssets.bank?.forEach((vehicle: any, index: any) => {
            const vehicleFormGroup = this.fb.group({
                bankName: [vehicle.bankName],
                beneficiary: vehicle.bankAssetTransferring == undefined ? ['', Validators.required] : [vehicle.bankAssetTransferring.distributee.firstName, Validators.required],
                beneficiaryIndex: [''],
                beneficiaryList: this.fb.array([]),
                id: [vehicle.id]
            });
            this.vehiclesFormArray.push(vehicleFormGroup);

        });
    }


    addAdQuestions() {
        this.selectedAssets.personalProperty.forEach((lifeInsurance: any, index: any) => {
            const vehicleFormGroup = this.fb.group({
                propertyName: [lifeInsurance.propertyName],
                id: [lifeInsurance.id],
                beneficiaryIndex: [''],
                beneficiaryList: this.fb.array([]),
            });
            this.personalPropertyFormArray.push(vehicleFormGroup);

        });
    }


    addBusinessQuestions() {
        this.selectedAssets.business?.forEach((lifeInsurance: any, index: any) => {
            const vehicleFormGroup = this.fb.group({
                businessName: [lifeInsurance.businessName],
                id: [lifeInsurance.id],
                beneficiaryIndex: [''],
                beneficiaryList: this.fb.array([]),
                beneficiary: ['', Validators.required],
            });
            this.businessFormArray.push(vehicleFormGroup);

        });
    }
    addInvestmentsQuestions() {
        this.selectedAssets.investments?.forEach((lifeInsurance: any, index: any) => {
            const vehicleFormGroup = this.fb.group({
                investmentName: [lifeInsurance.investmentName],
                id: [lifeInsurance.id],
                beneficiaryIndex: [''],
                beneficiaryList: this.fb.array([]),
                beneficiary: ['', Validators.required],
            });
            this.investmentsFormArray.push(vehicleFormGroup);

        });
    }


    addPersonalPropertyQuestions() {
        this.selectedAssets.personalProperty?.forEach((lifeInsurance: any, index: any) => {
            const vehicleFormGroup = this.fb.group({
                propertyName: [lifeInsurance.propertyName],
                id: [lifeInsurance.id],
                beneficiaryIndex: [''],
                beneficiaryList: this.fb.array([]),
                beneficiary: ['', Validators.required],
            });
            this.personalPropertyFormArray.push(vehicleFormGroup);

        });
    }

    addLifeInsuranceQuestions() {
        this.selectedAssets.lifeInsurancePolicies?.forEach((lifeInsurance: any, index: any) => {
            const vehicleFormGroup = this.fb.group({
                policyName: [lifeInsurance.policyName],
                id: [lifeInsurance.id],
                beneficiaryIndex: [''],
                beneficiaryList: this.fb.array([]),
                beneficiary: ['', Validators.required],
            });
            this.lifeInsuranceFormArray.push(vehicleFormGroup);

        });
    }

    populateData() {
        this.addingBeneficies();
        this.bindData();
    }

    addingBeneficies() {
        this.distributeList = [];
        if (this.data.selectedPersonalAsset.bank != undefined && this.data.selectedPersonalAsset.bank.length > 0 && this.data.selectedPersonalAsset.bank[0].bankAssetTransferring != undefined) {
            this.beneficiaryDuplicateForNewRecord = [];

            const selectedVehicles = this.beneficiaryDuplicate.filter(x => x.name == this.data.selectedPersonalAsset.bank[0].bankAssetTransferring.distributee.firstName);

            if (selectedVehicles.length == 0) {
                this.distributeList.push(this.data.selectedVehicles.vehicles[0].vehicleAssetTransferring.distributee);
                this.beneficiaryDuplicateForNewRecord = this.data.selectedPersonalAsset.bank[0].bankAssetTransferring.distributee;
                this.beneficiaryDuplicate.push({
                    name: this.data.selectedPersonalAsset.bank[0].bankAssetTransferring.distributee.firstName,
                    relationShip: this.data.selectedPersonalAsset.bank[0].bankAssetTransferring.distributee.relationship,
                    value: this.beneficiaryDuplicate.length
                })
            }
        }
        else if (this.data.selectedPersonalAsset.lifeInsurancePolicies != undefined && this.data.selectedPersonalAsset.lifeInsurancePolicies.length > 0 && this.data.selectedPersonalAsset.lifeInsurancePolicies[0].lifeInsurancePolicyAssetTransferring) {
            const selectedVehicles = this.beneficiaryDuplicate.filter(x => x.name == this.data.selectedPersonalAsset.lifeInsurancePolicies[0].lifeInsurancePolicyAssetTransferring.distributee.firstName);
            if (selectedVehicles.length == 0) {
                this.beneficiaryDuplicateForNewRecord = this.data.selectedPersonalAsset.lifeInsurancePolicies[0].lifeInsurancePolicyAssetTransferring.distributee;
                this.beneficiaryDuplicate.push({
                    name: this.data.selectedPersonalAsset.lifeInsurancePolicies[0].lifeInsurancePolicyAssetTransferring.distributee.firstName,
                    relationShip: this.data.selectedPersonalAsset.lifeInsurancePolicies[0].lifeInsurancePolicyAssetTransferring.distributee.relationship,
                    value: this.beneficiaryDuplicate.length
                })
            }
        }

        else if (this.data.selectedPersonalAsset.personalProperty != undefined && this.data.selectedPersonalAsset.personalProperty.length > 0 && this.data.selectedPersonalAsset.personalProperty[0].valuablePersonalTransferring != undefined) {
            const selectedVehicles = this.beneficiaryDuplicate.filter(x => x.name == this.data.selectedPersonalAsset.personalProperty[0].valuablePersonalTransferring.distributee.firstName);
            if (selectedVehicles.length == 0) {
                this.beneficiaryDuplicateForNewRecord = this.data.selectedPersonalAsset.personalProperty[0].valuablePersonalTransferring.distributee
                this.beneficiaryDuplicate.push({
                    name: this.data.selectedPersonalAsset.personalProperty[0].valuablePersonalTransferring.distributee.firstName,
                    relationShip: this.data.selectedPersonalAsset.personalProperty[0].valuablePersonalTransferring.distributee.relationship,
                    value: this.beneficiaryDuplicate.length + 1
                })
            }
        }

        else if (this.data.selectedPersonalAsset.investments != undefined && this.data.selectedPersonalAsset.investments.length > 0 && this.data.selectedPersonalAsset.investments[0].investmentAssetTransferring != undefined) {
            const selectedVehicles = this.beneficiaryDuplicate.filter(x => x.name == this.data.selectedPersonalAsset.investments[0].investmentAssetTransferring.distributee.firstName);
            if (selectedVehicles.length == 0) {
                this.beneficiaryDuplicateForNewRecord = this.data.selectedPersonalAsset.investments[0].investmentAssetTransferring;
                this.beneficiaryDuplicate.push({
                    name: this.data.selectedPersonalAsset.investments[0].investmentAssetTransferring.distributee.firstName,
                    relationShip: this.data.selectedPersonalAsset.investments[0].investmentAssetTransferring.distributee.relationship,
                    value: this.beneficiaryDuplicate.length
                })
            }
        }

        else if (this.data.selectedPersonalAsset.business != undefined && this.data.selectedPersonalAsset.business.length > 0 && this.data.selectedPersonalAsset.business[0].ownBusinessAssetTransferring != undefined) {
            const selectedVehicles = this.beneficiaryDuplicate.filter(x => x.name == this.data.selectedPersonalAsset.business[0].ownBusinessAssetTransferring.distributee.firstName);
            if (selectedVehicles.length == 0) {
                this.beneficiaryDuplicateForNewRecord = this.data.selectedPersonalAsset.business[0].ownBusinessAssetTransferring.distributee
                this.beneficiaryDuplicate.push({
                    name: this.data.selectedPersonalAsset.business[0].ownBusinessAssetTransferring.distributee.firstName,
                    relationShip: this.data.selectedPersonalAsset.business[0].ownBusinessAssetTransferring.distributee.relationship,
                    value: this.beneficiaryDuplicate.length + 1
                })
            }
        }

        this.beneficiaryDuplicate = this.beneficiaryDuplicate.filter(x => x.name != '');
    }

    bindData() {
        if (this.data.selectedPersonalAsset.bank != undefined && this.data.selectedPersonalAsset.bank.length > 0) {
            this.vehiclesFormArray.controls[0]
                .get('bankName')
                ?.setValue(this.data.selectedPersonalAsset.bank[0].bankName);


            this.vehiclesFormArray.controls[0]
                .get('beneficiary')
                ?.setValue(this.data.selectedPersonalAsset.bank[0].bankAssetTransferring.distributee.firstName);


            this.vehiclesFormArray.controls[0]
                .get('beneficiary')
                ?.setValue(this.data.selectedPersonalAsset.bank[0].bankAssetTransferring.distributee.firstName);


            if (this.data.selectedPersonalAsset.bank[0].bankAssetTransferring.distributee.firstName != null) {
                const index = this.beneficiaryDuplicate.findIndex(x => x.name == this.data.selectedPersonalAsset.bank[0].bankAssetTransferring.distributee.firstName);
                this.selectedBeneficiaryForBank.push(index);
                this.vehiclesFormArray.controls[0]
                    .get('beneficiaryIndex')
                    ?.setValue(index);
            }

            this.vehiclesFormArray?.updateValueAndValidity();
        }
        else if (this.data.selectedPersonalAsset.lifeInsurancePolicies != undefined && this.data.selectedPersonalAsset.lifeInsurancePolicies.length > 0) {

            this.lifeInsuranceFormArray.controls[0]
                .get('policyName')
                ?.setValue(this.data.selectedPersonalAsset.lifeInsurancePolicies[0].policyName);


            this.lifeInsuranceFormArray.controls[0]
                .get('beneficiary')
                ?.setValue(this.data.selectedPersonalAsset.lifeInsurancePolicies[0].lifeInsurancePolicyAssetTransferring.distributee.firstName);


            this.lifeInsuranceFormArray.controls[0]
                .get('beneficiary')
                ?.setValue(this.data.selectedPersonalAsset.lifeInsurancePolicies[0].lifeInsurancePolicyAssetTransferring.distributee.firstName);


            if (this.data.selectedPersonalAsset.lifeInsurancePolicies[0].lifeInsurancePolicyAssetTransferring.distributee.firstName != null) {
                const index = this.beneficiaryDuplicate.findIndex(x => x.name == this.data.selectedPersonalAsset.lifeInsurancePolicies[0].lifeInsurancePolicyAssetTransferring.distributee.firstName);
                this.selectedBeneficiaryForInsurance.push(index);
                this.lifeInsuranceFormArray.controls[0]
                    .get('beneficiaryIndex')
                    ?.setValue(index);
            }
            this.lifeInsuranceFormArray?.updateValueAndValidity();
        }


        else if (this.data.selectedPersonalAsset.personalProperty != undefined && this.data.selectedPersonalAsset.personalProperty.length > 0) {

            this.personalPropertyFormArray.controls[0]
                .get('propertyName')
                ?.setValue(this.data.selectedPersonalAsset.personalProperty[0].propertyName);


            if (this.data.selectedPersonalAsset.personalProperty[0].valuablePersonalTransferring != null) {

                this.personalPropertyFormArray.controls[0]
                    .get('beneficiary')
                    ?.setValue(this.data.selectedPersonalAsset.personalProperty[0].valuablePersonalTransferring.distributee.firstName);


                this.personalPropertyFormArray.controls[0]
                    .get('beneficiary')
                    ?.setValue(this.data.selectedPersonalAsset.personalProperty[0].valuablePersonalTransferring.distributee.firstName);


                if (this.data.selectedPersonalAsset.personalProperty[0].valuablePersonalTransferring.distributee.firstName != null) {
                    const beneficiaryDuplicate = this.beneficiaryDuplicate.filter(x => x.name == this.data.selectedPersonalAsset.personalProperty[0].valuablePersonalTransferring.distributee.firstName);
                    if (beneficiaryDuplicate.length > 0 && beneficiaryDuplicate[0].value != undefined) {
                        this.selectedBeneficiaryForPersonalProperty.push(beneficiaryDuplicate[0].value);
                        this.personalPropertyFormArray.controls[0]
                            .get('beneficiaryIndex')
                            ?.setValue(beneficiaryDuplicate[0].value);
                    }
                }
            }

            this.personalPropertyFormArray?.updateValueAndValidity();
        }


        else if (this.data.selectedPersonalAsset.investments != undefined && this.data.selectedPersonalAsset.investments.length > 0) {

            this.investmentsFormArray.controls[0]
                .get('investmentsName')
                ?.setValue(this.data.selectedPersonalAsset.investments[0].investmentName);


            this.investmentsFormArray.controls[0]
                .get('beneficiary')
                ?.setValue(this.data.selectedPersonalAsset.investments[0].investmentAssetTransferring.distributee.firstName);


            this.investmentsFormArray.controls[0]
                .get('beneficiary')
                ?.setValue(this.data.selectedPersonalAsset.investments[0].investmentAssetTransferring.distributee.firstName);


            if (this.data.selectedPersonalAsset.investments[0].investmentAssetTransferring.distributee.firstName != null) {
                const index = this.beneficiaryDuplicate.findIndex(x => x.name == this.data.selectedPersonalAsset.investments[0].investmentAssetTransferring.distributee.firstName);
                this.selectedBeneficiaryForInvestments.push(index);
                this.investmentsFormArray.controls[0]
                    .get('beneficiaryIndex')
                    ?.setValue(index);
            }
            this.investmentsFormArray?.updateValueAndValidity();
        }

        else if (this.data.selectedPersonalAsset.business != undefined && this.data.selectedPersonalAsset.business.length > 0) {

            if (this.data.selectedPersonalAsset.business[0].ownBusinessAssetTransferring == null) {
                this.data.selectedPersonalAsset.business[0].ownBusinessAssetTransferring = new VehicleAssetTransferring();
            }

            this.businessFormArray.controls[0]
                .get('businessName')
                ?.setValue(this.data.selectedPersonalAsset.business[0].businessName);


            this.businessFormArray.controls[0]
                .get('beneficiary')
                ?.setValue(this.data.selectedPersonalAsset.business[0].ownBusinessAssetTransferring.distributee.firstName);


            this.businessFormArray.controls[0]
                .get('beneficiary')
                ?.setValue(this.data.selectedPersonalAsset.business[0].ownBusinessAssetTransferring.distributee.firstName);


            if (this.data.selectedPersonalAsset.business[0].ownBusinessAssetTransferring.distributee.firstName != null) {
                const index = this.beneficiaryDuplicate.findIndex(x => x.name == this.data.selectedPersonalAsset.business[0].ownBusinessAssetTransferring.distributee.firstName);
                this.selectedBeneficiaryForBusiness.push(index+1);
                this.businessFormArray.controls[0]
                    .get('beneficiaryIndex')
                    ?.setValue(index+1);
            }
            this.businessFormArray?.updateValueAndValidity();
        }


    }
    // Add questions for other fields if they exist
    addOtherAssetQuestions() {
        const otherFieldKeys = Object.keys(this.selectedAssets).filter(
            (key) =>
                key !== 'vehicles' &&
                Array.isArray(this.selectedAssets[key]) &&
                this.selectedAssets[key].length > 0
        );

        otherFieldKeys.forEach((field) => {
            this.selectedAssets[field].forEach(() => {
                const otherAssetFormGroup = this.fb.group({
                    field: [field],
                    entitlement: [''],
                });
                this.otherAssetsFormArray.push(otherAssetFormGroup);
            });
        });
    }

    // Add new vehicle question dynamically
    addMoreVehicle() {
        this.addVehicleDropdown();
    }

    removeVehicle(index: number) {
        if (this.bankFormArray.length > 1) {
            this.bankFormArray.removeAt(index);
            this.bankFormArray.updateValueAndValidity();
            this.selectedAssets.bank[index].isSelected = false;
            this.selectedAssets.bank.splice(index, 1);
        }
    }

    removeLifeInsurance(index: number) {
        if (this.lifeInsuranceFormArray.length > 1) {
            this.lifeInsuranceFormArray.removeAt(index);
            this.lifeInsuranceFormArray.updateValueAndValidity();
            this.selectedAssets.lifeInsurancePolicies[index].isSelected = false;
            this.selectedAssets.lifeInsurancePolicies.splice(index, 1);
        }
    }
    removePersonalProperty(index: number) {
        if (this.personalPropertyFormArray.length > 1) {
            this.personalPropertyFormArray.removeAt(index);
            this.personalPropertyFormArray.updateValueAndValidity();
            this.selectedAssets.personalProperty[index].isSelected = false;
            this.selectedAssets.personalProperty.splice(index, 1);
        }
    }

    removeInvestments(index: number) {
        if (this.investmentsFormArray.length > 1) {
            this.investmentsFormArray.removeAt(index);
            this.investmentsFormArray.updateValueAndValidity();
            this.selectedAssets.investments[index].isSelected = false;
            this.selectedAssets.investments.splice(index, 1);
        }
    }

    removeBusiness(index: number) {
        if (this.businessFormArray.length > 1) {
            this.businessFormArray.removeAt(index);
            this.businessFormArray.updateValueAndValidity();
            this.selectedAssets.business[index].isSelected = false;
            this.selectedAssets.business.splice(index, 1);
        }
    }

    // Emit the number of answered questions
    emitAnsweredCount() {
        const answeredCount =
            this.vehiclesFormArray.controls.filter(
                (control: any) =>
                    control.get('selectedVehicle')?.value &&
                    control.get('entitlement')?.value
            ).length +
            this.otherAssetsFormArray.controls.filter(
                (control: any) => control.get('entitlement')?.value
            ).length;

        this.answeredQuestions.emit(answeredCount);
    }

    getRemainingVehicles(i: number) {
        // Get the selected vehicles from the form array excluding the current one
        const selectedVehicles = this.vehiclesFormArray.controls
            .map((control, index) => control.get('selectedVehicle')?.value)
            .filter((value, index) => index !== i && value);

        // Filter vehicles to exclude selected ones
        return this.selectedAssets.vehicles.filter(
            (vehicle: any) => !selectedVehicles.includes(vehicle.make)
        );
    }

    onSaveNext() {
        if (this.form.valid) {
            this.setValueForAssets();
            if (!this.survivingSpouseError) {
                this.onVehicleAdd();
            }
        } else {
            this.submitted = true;
            this.vehiclesFormArray.updateValueAndValidity();
            this.toastService.error('Something went wrong', 'Error');
        }
    }

    onBack() {
        this.preReqBack.emit();
    }

    getBeneficiaries(val?: any) {
        const found = this.beneficiaryDuplicate.find((x) => x.value === (val));
        if (found?.relationShip != null) {
            return found ? found.name + ' | ' + found.relationShip : '';
        }
        return found ? found.name : '';
    }

    onRemoved(index: number) {
        this.selectedBeneficiaryForBank[index] = -1;
        this.vehiclesFormArray.controls[0]
            .get('beneficiary')
            ?.setValue("");
        this.vehiclesFormArray.controls[0]
            .get('beneficiaryIndex')
            ?.setValue('');
    }

    onRemovedLifeInsurance(index: number) {

        this.selectedBeneficiaryForInsurance[index] = -1;
        this.lifeInsuranceFormArray.controls[index]
            .get('beneficiary')
            ?.setValue("");
        this.lifeInsuranceFormArray.controls[index]
            .get('beneficiaryIndex')
            ?.setValue('');
        this.selectedAssets.lifeInsurancePolicies.splice(index, 1);
    }

    onRemovedBusiness(index: number) {
        this.selectedBeneficiaryForBusiness[index] = -1;
        this.businessFormArray.controls[index]
            .get('beneficiary')
            ?.setValue("");
        this.businessFormArray.controls[index]
            .get('beneficiaryIndex')
            ?.setValue('');
    }

    onRemovedPersonalProperty(index: number) {
        this.selectedBeneficiaryForPersonalProperty[index] = -1;
        this.personalPropertyFormArray.controls[index]
            .get('beneficiary')
            ?.setValue("");
        this.personalPropertyFormArray.controls[index]
            .get('beneficiaryIndex')
            ?.setValue('');
    }

    beneficiarySelectedForPersonalProperty(
        index: number,
        indexOfElement: number,
        value?: any,
        property?: string
    ) {
        this.personalPropertyFormArray.controls[index]
            .get('beneficiary')
            ?.setValue(property);
        this.personalPropertyFormArray.controls[index]
            .get('beneficiaryIndex')
            ?.setValue(value);

        this.selectedBeneficiaryForPersonalProperty[index] = value;

        if (this.personalPropertyFormArray.controls[index].get('beneficiaryList')?.value.length > 0) {
            this.removeVehicleListForPersonalProperty(index);
        }
    }


    beneficiarySelectedForBusiness(
        index: number,
        indexOfElement: number,
        value?: any,
        property?: string
    ) {
        this.businessFormArray.controls[index]
            .get('beneficiary')
            ?.setValue(property);
        this.businessFormArray.controls[index]
            .get('beneficiaryIndex')
            ?.setValue(value);

        this.selectedBeneficiaryForBusiness[index] = value;

        if (this.businessFormArray.controls[index].get('beneficiaryList')?.value.length > 0) {
            this.removeVehicleListForBusiness2(index);
        }
    }

    beneficiarySelectedForInvestments(
        index: number,
        indexOfElement: number,
        value?: any,
        property?: string
    ) {
        this.investmentsFormArray.controls[index]
            .get('beneficiary')
            ?.setValue(property);
        this.investmentsFormArray.controls[index]
            .get('beneficiaryIndex')
            ?.setValue(indexOfElement);

        this.selectedBeneficiaryForInvestments[index] = indexOfElement;

        if (this.investmentsFormArray.controls[index].get('beneficiaryList')?.value.length > 0) {
            this.removeVehicleListForInvestment(index);
        }
    }


    beneficiarySelectedForInsurance(
        index: number,
        indexOfElement: number,
        value?: any,
        property?: string
    ) {
        this.lifeInsuranceFormArray.controls[index]
            .get('beneficiary')
            ?.setValue(property);
        this.lifeInsuranceFormArray.controls[index]
            .get('beneficiaryIndex')
            ?.setValue(indexOfElement);

        this.selectedBeneficiaryForInsurance[index] = indexOfElement;

        if (this.lifeInsuranceFormArray.controls[index].get('beneficiaryList')?.value.length > 0) {
            this.removeVehicleListForLifeInsurance(index);
        }
    }

    beneficiarySelected(
        index: number,
        indexOfElement: number,
        value?: any,
        property?: string
    ) {
        this.vehiclesFormArray.controls[index]
            .get('beneficiary')
            ?.setValue(property);
        this.vehiclesFormArray.controls[index]
            .get('beneficiaryIndex')
            ?.setValue(indexOfElement);

        this.selectedBeneficiaryForBank[index] = indexOfElement;

        if (this.vehiclesFormArray.controls[index].get('beneficiaryList')?.value.length > 0) {
            this.removeVehicleList(index);
        }
    }



    personalPropertyListForm(index: number): FormArray {
        return this.personalPropertyFormArray?.at(index).get('beneficiaryList') as FormArray;
    }

    investmentsListForm(index: number): FormArray {
        return this.investmentsFormArray?.at(index).get('beneficiaryList') as FormArray;
    }

    vehicalDetailsListForm(index: number): FormArray {
        return this.bankFormArray?.at(index).get('beneficiaryList') as FormArray;

    }

    lifeInsuranceListForm(index: number): FormArray {
        return this.lifeInsuranceFormArray?.at(index).get('beneficiaryList') as FormArray;
    }

    businessListForm(index: number): FormArray {
        return this.businessFormArray?.at(index).get('beneficiaryList') as FormArray;
    }

    addNewBeneficiaryForBank(vehicle: any, i: number) {
        const formArray = this.bankFormArray.controls[i].get('beneficiaryList') as FormArray;

        if (formArray.length == 0) {
            this.selectedBeneficiaryForBank[i] = -1;
            formArray.push(this.createVehicalFormGroup(vehicle));
            this.bankFormArray.controls[i].get('beneficiaryList')?.setValue(formArray.value);
            this.bankFormArray.controls[i].get('beneficiaryIndex')?.setValue('');
            this.bankFormArray.controls[i].get('beneficiary')?.setErrors(null);
            this.bankFormArray.controls[i].get('beneficiary')?.setValidators(null);
            this.bankFormArray.controls[i].get('beneficiary')?.clearAsyncValidators();
            this.bankFormArray.controls[i].get('beneficiary')?.updateValueAndValidity();
        }
    }

    addNewBeneficiaryForLifeInsurance(vehicle: any, i: number) {
        const formArray = this.lifeInsuranceFormArray.controls[i].get('beneficiaryList') as FormArray;

        if (formArray.length == 0) {
            this.selectedBeneficiaryForInsurance[i] = -1;
            formArray.push(this.createVehicalFormGroupForInsurance(vehicle));
            this.lifeInsuranceFormArray.controls[i].get('beneficiaryList')?.setValue(formArray.value);
            this.lifeInsuranceFormArray.controls[i].get('beneficiaryIndex')?.setValue('');
            this.lifeInsuranceFormArray.controls[i].get('beneficiary')?.setErrors(null);
            this.lifeInsuranceFormArray.controls[i].get('beneficiary')?.setValidators(null);
            this.lifeInsuranceFormArray.controls[i].get('beneficiary')?.clearAsyncValidators();
            this.lifeInsuranceFormArray.controls[i].get('beneficiary')?.updateValueAndValidity();
        }
    }

    addNewBeneficiaryForPersonalProperty(vehicle: any, i: number) {
        const formArray = this.personalPropertyFormArray.controls[i].get('beneficiaryList') as FormArray;

        if (formArray.length == 0) {
            this.selectedBeneficiaryForPersonalProperty[i] = -1;
            formArray.push(this.createVehicalFormGroupForInsurance(vehicle));
            this.personalPropertyFormArray.controls[i].get('beneficiaryList')?.setValue(formArray.value);
            this.personalPropertyFormArray.controls[i].get('beneficiaryIndex')?.setValue('');
            this.personalPropertyFormArray.controls[i].get('beneficiary')?.removeValidators(Validators.required);
            this.personalPropertyFormArray.controls[i].get('beneficiary')?.clearAsyncValidators();
            this.personalPropertyFormArray.controls[i].get('beneficiary')?.updateValueAndValidity();
            this.personalPropertyFormArray.updateValueAndValidity();
        }
    }

    addNewBeneficiaryForInvestment(vehicle: any, i: number) {
        const formArray = this.investmentsFormArray.controls[i].get('beneficiaryList') as FormArray;

        if (formArray.length == 0) {
            this.selectedBeneficiaryForInvestments[i] = -1;
            formArray.push(this.createVehicalFormGroupForInsurance(vehicle));
            this.investmentsFormArray.controls[i].get('beneficiaryList')?.setValue(null);
            this.investmentsFormArray.controls[i].get('beneficiaryIndex')?.setValue('');
            this.investmentsFormArray.controls[i].get('beneficiary')?.clearAsyncValidators();
            this.investmentsFormArray.controls[i].get('beneficiary')?.updateValueAndValidity();
        }
    }

    addNewBeneficiaryForBusiness(vehicle: any, i: number) {
        const formArray = this.businessFormArray.controls[i].get('beneficiaryList') as FormArray;

        if (formArray.length == 0) {
            this.selectedBeneficiaryForInvestments[i] = -1;
            formArray.push(this.createVehicalFormGroupForInsurance(vehicle));
            this.businessFormArray.controls[i].get('beneficiaryList')?.setValue(formArray.value);
            this.businessFormArray.controls[i].get('beneficiaryIndex')?.setValue('');
            this.businessFormArray.controls[i].get('beneficiary')?.setValidators(null);
            this.businessFormArray.controls[i].get('beneficiary')?.clearAsyncValidators();
            this.businessFormArray.controls[i].get('beneficiary')?.updateValueAndValidity();
        }
    }

    addNewBeneficiary(vehicle: any, i: number) {
        const formArray = this.bankFormArray.controls[i].get('beneficiaryList') as FormArray;

        if (formArray.length == 0) {
            this.selectedBeneficiaryForBank[i] = -1;
            formArray.push(this.createVehicalFormGroup(vehicle));
            this.bankFormArray.controls[i].get('beneficiaryList')?.setValue(formArray.value);
            this.bankFormArray.controls[i].get('beneficiary')?.clearAsyncValidators();
            this.bankFormArray.controls[i].get('beneficiary')?.updateValueAndValidity();
        }
    }
    private createVehicalFormGroup(Vehicle: IVehicleDetailsModel): FormGroup {
        return this.fb.group({
            name: [Vehicle.name, [Validators.required]],
            streetAddress: [Vehicle.streetAddress, [Validators.required]],
            city: [Vehicle.city, [Validators.required]],
            state: [Vehicle.state, [Validators.required]],
            zipCode: [Vehicle.zipCode, [Validators.required, Validators.minLength(5)]],
        });
    }

    private createVehicalFormGroupForInsurance(Vehicle: IVehicleDetailsModel): FormGroup {
        return this.fb.group({
            name: [Vehicle.name, [Validators.required]],
            streetAddress: [Vehicle.streetAddress, [Validators.required]],
            city: [Vehicle.city, [Validators.required]],
            state: [Vehicle.state, [Validators.required]],
            zipCode: [Vehicle.zipCode, [Validators.required, Validators.minLength(5)]],
        });
    }

    removeVehicleList(index: number) {
        const beneficiaryList = this.vehiclesFormArray.controls[index].get('beneficiaryList') as FormArray;
        this.vehiclesFormArray.controls[index].get('beneficiary')?.addValidators(Validators.required)
        beneficiaryList.removeAt(0);
    }

    removeVehicleListForBank(index: number) {
        const beneficiaryList = this.bankFormArray.controls[index].get('beneficiaryList') as FormArray;
        this.bankFormArray.controls[index].get('beneficiary')?.setValidators(Validators.required);
        this.bankFormArray.controls[index].get('beneficiary')?.setValue(null);
        this.bankFormArray.controls[index].get('beneficiary')?.updateValueAndValidity();
        this.bankFormArray.updateValueAndValidity();
        beneficiaryList.removeAt(0);
    }

    removeVehicleListForInvestment(index: number) {
        const beneficiaryList = this.investmentsFormArray.controls[index].get('beneficiaryList') as FormArray;
        this.investmentsFormArray.controls[index].get('beneficiary')?.addValidators(Validators.required);
        this.investmentsFormArray.controls[index].get('beneficiary')?.setValue(null);
        this.investmentsFormArray.controls[index].get('beneficiary')?.updateValueAndValidity();
        this.bankFormArray.updateValueAndValidity();
        beneficiaryList.removeAt(0);
    }

    removeVehicleListForLifeInsurance(index: number) {
        const beneficiaryList = this.lifeInsuranceFormArray.controls[index].get('beneficiaryList') as FormArray;
        this.lifeInsuranceFormArray.controls[index].get('beneficiary')?.addValidators(Validators.required);
        this.lifeInsuranceFormArray.controls[index].get('beneficiary')?.setValue(null);
        this.lifeInsuranceFormArray.controls[index].get('beneficiary')?.updateValueAndValidity();
        this.bankFormArray.updateValueAndValidity();
        beneficiaryList.removeAt(0);
    }

    removeVehicleListForPersonalProperty(index: number) {
        const beneficiaryList = this.personalPropertyFormArray.controls[index].get('beneficiaryList') as FormArray;
        this.personalPropertyFormArray.controls[index].get('beneficiary')?.addValidators(Validators.required);
        this.personalPropertyFormArray.controls[index].get('beneficiary')?.setValue(null);
        this.personalPropertyFormArray.controls[index].get('beneficiary')?.updateValueAndValidity();
        this.personalPropertyFormArray.updateValueAndValidity();
        beneficiaryList.removeAt(0);
    }


    removeVehicleListForBusiness2(index: number) {
        const beneficiaryList = this.businessFormArray.controls[index].get('beneficiaryList') as FormArray;
        this.businessFormArray.controls[index].get('beneficiary')?.addValidators(Validators.required);
        this.businessFormArray.controls[index].get('beneficiary')?.updateValueAndValidity();
        beneficiaryList.removeAt(0);
    }

    removeVehicleListForBusiness(index: number) {
        const beneficiaryList = this.businessFormArray.controls[index].get('beneficiaryList') as FormArray;
        this.businessFormArray.controls[index].get('beneficiary')?.addValidators(Validators.required);
        this.businessFormArray.controls[index].get('beneficiary')?.setValue(null);
        this.businessFormArray.controls[index].get('beneficiary')?.updateValueAndValidity();
        beneficiaryList.removeAt(0);
    }

    getStringSlice(value: string) {
        if (value == '' || value == null) {
            return "";
        }
        const value1 = value;
        if (value1.length > 4) {
            return "VIN No. " + value1.replace(' ', '').slice(-5);
        } else {
            return "VIN No. " + value1;
        }
    }

    setValueForAssets() {
        this._sideBaseService.getOpeningSurvey.decedentAssets.vehicalDetails.forEach((x: any) => {
            delete x.isSelected;
        })

        this.settingDefaultValueForBank();
        this.settingDefaultValueForLifeInsurance();
        this.settingDefaultValueForPersonalProperty();
        this.settingDefaultValueForInvestments();
        this.settingDefaultValueForBusiness();
        this.generatePayloadDistributionKind()
    }


    openLocationModal(index: number, type?: string) {
        const dialogRef = this.dialog.open(TransferVehicleModalComponent, {
            width: '900px',
            data: {
                action: 'delete',
                data: 'null'
            },
            autoFocus: false,
            disableClose: true
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result.result == true) {
                if (type == 'bank') {
                    this.removeVehicle(index);
                }
                else if (type == 'lifeInsurance') {
                    this.removeLifeInsurance(index);
                }
                else if (type == 'personalProperty') {
                    this.removePersonalProperty(index);
                }
                else if (type == 'investments') {
                    this.removeInvestments(index);
                }
                else if (type == 'business') {
                    this.removeBusiness(index);
                }
            }

        });
    }

    onVehicleAdd() {
        this.assetTransferringService.saveOpeningSurvey(SAVE_OPENING_SURVERY, this._sideBaseService.getOpeningSurvey).subscribe({
            next: (response) => {
                if (response.data.updateOpeningSurvey) {
                    this.submitted = false;
                    this.toastService.success('Data added successfully', 'Success');
                    this.data.mode = 'success';
                    return;
                } else {
                    this.submitted = false;
                    this.toastService.error('Something went wrong', 'Error');
                    this.onCancel();
                }
            },
            error: (error) => {
                this.submitted = false;
                this.toastService.error('Something went wrong', 'Error');
                this.onCancel();
            }
        });
    }


    onSuccess() {
        this._sideBaseService.getOpeningSurvey.decedentAssets.vehicalDetails.forEach((x: any) => {
            delete x.isSelected;
        })

        this.selectedAssets?.bank?.forEach((vehicle: any, index: number) => {
            const selectedVehicle = this._sideBaseService.getOpeningSurvey.decedentAssets.bankDetails.find((x: any) => x.accountNo === vehicle.accountNo && x.bankBalance == vehicle.bankBalance);
            if (selectedVehicle) {
                selectedVehicle.assetTransferringStatus = null;
                selectedVehicle.soldTransferStatus = null;
                selectedVehicle.bankAssetTransferring = null;
            }

        });

        this.selectedAssets?.lifeInsurancePolicies?.forEach((vehicle: any, index: number) => {
            const selectedVehicle = this._sideBaseService.getOpeningSurvey.decedentAssets.lifeInsurancePolicies.find((x: any) => x.policyName === vehicle.policyName && x.value == vehicle.value);
            if (selectedVehicle) {
                selectedVehicle.assetTransferringStatus = null;
                selectedVehicle.soldTransferStatus = null;
                selectedVehicle.lifeInsurancePolicyAssetTransferring = null;
            }

        });

        this.selectedAssets?.personalProperty?.forEach((vehicle: any, index: number) => {
            const selectedVehicle = this._sideBaseService.getOpeningSurvey.decedentAssets.valuablePersonalProperties.find((x: any) => x.propertyName === vehicle.propertyName && x.propertyValue == vehicle.propertyValue);
            if (selectedVehicle) {
                selectedVehicle.assetTransferringStatus = null;
                selectedVehicle.soldTransferStatus = null;
                selectedVehicle.valuablePersonalTransferring = null;
                selectedVehicle.soldDistribution = null;
                selectedVehicle.salePending = null;
            }

        });


        this.selectedAssets?.investments?.forEach((vehicle: any, index: number) => {
            const selectedVehicle = this._sideBaseService.getOpeningSurvey.decedentAssets.investmentDetails.find((x: any) => x.accountNumber === vehicle.accountNumber && x.investmentName == vehicle.investmentName);
            if (selectedVehicle) {
                selectedVehicle.assetTransferringStatus = null;
                selectedVehicle.soldTransferStatus = null;
                selectedVehicle.investmentAssetTransferring = null;
            }

        });



        this.selectedAssets?.business?.forEach((vehicle: any, index: number) => {
            const selectedVehicle = this._sideBaseService.getOpeningSurvey.decedentAssets.ownBusinessDetails.find((x: any) => x.businessName === vehicle.businessName && x.businessType === vehicle.businessType && x.value === vehicle.value);
            if (selectedVehicle) {
                selectedVehicle.assetTransferringStatus = null;
                selectedVehicle.soldTransferStatus = null;
                selectedVehicle.ownBusinessAssetTransferring = null;
            }

        });

        const valuablePersonalProperties = this._sideBaseService.getOpeningSurvey.decedentAssets.valuablePersonalProperties || [];
        const ownBusinessDetails = this._sideBaseService.getOpeningSurvey.decedentAssets.ownBusinessDetails || [];
        const vehicalDetails = this._sideBaseService.getOpeningSurvey.decedentAssets.vehicalDetails || [];

        const hasPendingOrCompleted = valuablePersonalProperties.some((item: any) =>
            (item.soldTransferStatus === 'Transfer' || item.soldTransferStatus === 'Transferred' || item.soldTransferStatus === 'transferred' || item.soldTransferStatus === 'transfer') &&
            (item.assetTransferringStatus === 'salePending' || item.assetTransferringStatus === 'saleComplete')
        ) || ownBusinessDetails.some((item: any) =>
            (item.soldTransferStatus === 'Transfer' || item.soldTransferStatus === 'Transferred' || item.soldTransferStatus === 'transferred' || item.soldTransferStatus === 'transfer') &&
            (item.assetTransferringStatus === 'salePending' || item.assetTransferringStatus === 'saleComplete')
        ) || vehicalDetails.some((item: any) =>
            (item.soldTransferStatus === 'Transfer' || item.soldTransferStatus === 'Transferred' || item.soldTransferStatus === 'transferred' || item.soldTransferStatus === 'transfer') &&
            (item.assetTransferringStatus === 'salePending' || item.assetTransferringStatus === 'saleComplete')
        );

        if (!hasPendingOrCompleted) {
            this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview = {
                areAssetsSufficientForDebts: null,
                areDebtsPaidOrSecured: null,
                allInterestedPersonsConsented: null,
                allInterestedPersonsNotConsented: null,
                consents: [],
                satisfyAllowanceForSupport: false,
                includeSurvivingSpouse: false,
                includeMinorChildren: false,
                consentBySurvivingSpouse: false,
                specificMonetaryShareDue: null,
                propertyValueDistributedToSpouse: null,
                probateAssetsPreviouslyReceived: null,
                remainingSpecificMonetaryShare: null,
                noticeOfHearingPersons: [],
                hearingDate: null,
                hearingTime: null
            };
        }

        this.onVehicleAdd2();
    }


    checkForValue(event: any) {

        const controls = this.vehiclesFormArray.controls;
        controls.forEach((value: any, index: number) => {
            const otherDetailsValue = value.get('otherDetails')?.value;
            const entitlement = value.get('entitlement').value;
            if (entitlement == 'Other (please specify)') {
                if (otherDetailsValue == null || otherDetailsValue == '') {
                    this.vehiclesFormArray.controls[index].get("otherDetails")?.setValue(null);
                    this.vehiclesFormArray.controls[index].get("otherDetails")?.setErrors({ 'incorrect': true });
                    this.vehiclesFormArray.controls[index].get("otherDetails")?.markAsDirty();
                }
            }
            else {
                this.vehiclesFormArray.controls[index].get("otherDetails")?.setValue(null);
                this.vehiclesFormArray.controls[index].get("otherDetails")?.setErrors(null);
            }
        })
    }

    get bankFormArray(): FormArray {
        return this.form.get('bank') as FormArray;
    }

    get lifeInsuranceFormArray(): FormArray {
        return this.form.get('lifeInsurancePolicies') as FormArray;
    }

    get personalPropertyFormArray(): FormArray {
        return this.form.get('personalProperty') as FormArray;
    }


    get investmentsFormArray(): FormArray {
        return this.form.get('investments') as FormArray;
    }

    get businessFormArray(): FormArray {
        return this.form.get('business') as FormArray;
    }

    settingDefaultValueForBank() {
        const vehicles = this.vehiclesFormArray.value;
        const bankDetailsAssets = this._sideBaseService.getOpeningSurvey.decedentAssets.bankDetails;
        if (this.selectedAssets?.bank?.length > 0) {
            this.selectedAssets?.bank?.forEach((vehicle: any, index: number) => {
                const selectedVehicle = bankDetailsAssets.find((x: any) => x.id === vehicle.id);
                selectedVehicle.assetTransferringStatus = "Transferred";
                selectedVehicle.soldTransferStatus = "Transferred";
                selectedVehicle.bankAssetTransferring = new VehicleAssetTransferring();
                selectedVehicle.bankAssetTransferring.entitlement = vehicles[index].entitlement;
                selectedVehicle.bankAssetTransferring.description = vehicles[index].otherDetails;

                if (vehicles[index].beneficiaryIndex) {
                    const beneficiaries = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens;
                    selectedVehicle.bankAssetTransferring.distributee = new Distributee();
                    let selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);
                    if (selectedBeneficary != undefined) {
                        selectedVehicle.bankAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.bankAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.bankAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.bankAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.bankAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.bankAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.bankAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                    else {
                        selectedBeneficary = this.beneficiaryDuplicateForNewRecord;
                        selectedVehicle.bankAssetTransferring.distributee.firstName = selectedBeneficary.firstName;
                        selectedVehicle.bankAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.bankAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.bankAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.bankAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.bankAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.bankAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                }

                else if ((vehicles[index].beneficiaryIndex > -1 || vehicles[index].beneficiaryIndex == 0) && (vehicles[index].beneficiaryIndex != "")) {
                    const beneficiaries = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens;
                    selectedVehicle.bankAssetTransferring.distributee = new Distributee();
                    let selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);
                    if (selectedBeneficary != undefined) {
                        selectedVehicle.bankAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.bankAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.bankAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.bankAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.bankAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.bankAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.bankAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                    else {
                        selectedBeneficary = this.beneficiaryDuplicateForNewRecord;
                        selectedVehicle.bankAssetTransferring.distributee.firstName = selectedBeneficary.firstName;
                        selectedVehicle.bankAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.bankAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.bankAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.bankAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.bankAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.bankAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                }
                else if (vehicles[index].beneficiaryList.length > 0) {
                    selectedVehicle.bankAssetTransferring.distributee = new Distributee();
                    selectedVehicle.bankAssetTransferring.distributee.firstName = vehicles[index].beneficiaryList[0].name;
                    selectedVehicle.bankAssetTransferring.distributee.lastName = "";
                    selectedVehicle.bankAssetTransferring.distributee.streetAddress = vehicles[index].beneficiaryList[0].streetAddress;
                    selectedVehicle.bankAssetTransferring.distributee.city = vehicles[index].beneficiaryList[0].city;
                    selectedVehicle.bankAssetTransferring.distributee.state = vehicles[index].beneficiaryList[0].state;
                    selectedVehicle.bankAssetTransferring.distributee.country = vehicles[index].beneficiaryList[0].country;
                    selectedVehicle.bankAssetTransferring.distributee.zipCode = vehicles[index].beneficiaryList[0].zipCode;
                    selectedVehicle.bankAssetTransferring.distributee.relationship = "Others";
                }
                else {
                    const beneficiaries = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens;
                    selectedVehicle.bankAssetTransferring.distributee = new Distributee();
                    let selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);
                    if (selectedBeneficary != undefined) {
                        selectedVehicle.bankAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.bankAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.bankAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.bankAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.bankAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.bankAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.bankAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                    else {
                        selectedBeneficary = this.beneficiaryDuplicateForNewRecord;
                        selectedVehicle.bankAssetTransferring.distributee.firstName = selectedBeneficary.firstName;
                        selectedVehicle.bankAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.bankAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.bankAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.bankAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.bankAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.bankAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                }

            });
        }
    }

    settingDefaultValueForBusiness() {
        const vehicles = this.businessFormArray.value;
        const lifeInsuranceAssets = this._sideBaseService.getOpeningSurvey.decedentAssets.ownBusinessDetails;

        if (this.selectedAssets?.business?.length > 0) {
            this.selectedAssets?.business?.forEach((vehicle: any, index: number) => {
                const selectedVehicle = lifeInsuranceAssets.find((x: any) => x.id === vehicle.id);
                if (this.data.mode === 'complete' || this.selectedAssets?.business[0].assetTransferringStatus === 'saleComplete') {
                    selectedVehicle.assetTransferringStatus = "saleComplete";
                    selectedVehicle.soldTransferStatus = "Transferred";
                } else {
                    selectedVehicle.assetTransferringStatus = "salePending";
                    selectedVehicle.soldTransferStatus = "Transfer";
                }
                selectedVehicle.ownBusinessAssetTransferring = new VehicleAssetTransferring();
                selectedVehicle.ownBusinessAssetTransferring.entitlement = vehicles[index].entitlement;
                selectedVehicle.ownBusinessAssetTransferring.description = vehicles[index].otherDetails;

                if (vehicles[index].beneficiaryIndex) {
                    const beneficiaries = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens;
                    selectedVehicle.ownBusinessAssetTransferring.distributee = new Distributee();
                    let selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);

                    if (selectedBeneficary != undefined) {
                        selectedVehicle.ownBusinessAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    } else {
                        selectedBeneficary = this.beneficiaryDuplicateForNewRecord;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                } else if ((vehicles[index].beneficiaryIndex > -1 || vehicles[index].beneficiaryIndex == 0) && (vehicles[index].beneficiaryIndex != "")) {
                    const beneficiaries = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens;
                    selectedVehicle.ownBusinessAssetTransferring.distributee = new Distributee();
                    let selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);
                    if (selectedBeneficary != undefined) {
                        selectedVehicle.ownBusinessAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    } else {
                        selectedBeneficary = this.beneficiaryDuplicateForNewRecord;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                } else if (vehicles[index].beneficiaryList.length > 0) {
                    selectedVehicle.ownBusinessAssetTransferring.distributee = new Distributee();
                    selectedVehicle.ownBusinessAssetTransferring.distributee.firstName = vehicles[index].beneficiaryList[0].name;
                    selectedVehicle.ownBusinessAssetTransferring.distributee.lastName = "";
                    selectedVehicle.ownBusinessAssetTransferring.distributee.streetAddress = vehicles[index].beneficiaryList[0].streetAddress;
                    selectedVehicle.ownBusinessAssetTransferring.distributee.city = vehicles[index].beneficiaryList[0].city;
                    selectedVehicle.ownBusinessAssetTransferring.distributee.state = vehicles[index].beneficiaryList[0].state;
                    selectedVehicle.ownBusinessAssetTransferring.distributee.country = vehicles[index].beneficiaryList[0].country;
                    selectedVehicle.ownBusinessAssetTransferring.distributee.zipCode = vehicles[index].beneficiaryList[0].zipCode;
                    selectedVehicle.ownBusinessAssetTransferring.distributee.relationship = "Others";
                } else {
                    const beneficiaries = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens;
                    selectedVehicle.ownBusinessAssetTransferring.distributee = new Distributee();
                    let selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);
                    if (selectedBeneficary != undefined) {
                        selectedVehicle.ownBusinessAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    } else {
                        selectedBeneficary = this.beneficiaryDuplicateForNewRecord;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.ownBusinessAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                }
            });
        }
    }

    settingDefaultValueForInvestments() {

        const vehicles = this.investmentsFormArray.value;
        const lifeInsuranceAssets = this._sideBaseService.getOpeningSurvey.decedentAssets.investmentDetails;


        if (this.selectedAssets?.investments?.length > 0) {

            this.selectedAssets?.investments?.forEach((vehicle: any, index: number) => {
                const selectedVehicle = lifeInsuranceAssets.find((x: any) => x.id === vehicle.id);
                selectedVehicle.assetTransferringStatus = "Transferred";
                selectedVehicle.soldTransferStatus = "Transferred";
                selectedVehicle.investmentAssetTransferring = new VehicleAssetTransferring();
                selectedVehicle.investmentAssetTransferring.entitlement = vehicles[index].entitlement;
                selectedVehicle.investmentAssetTransferring.description = vehicles[index].otherDetails;

                if (vehicles[index].beneficiaryIndex) {
                    const beneficiaries = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens;
                    selectedVehicle.investmentAssetTransferring.distributee = new Distributee();
                    let selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);

                    if (selectedBeneficary != undefined) {
                        selectedVehicle.investmentAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.investmentAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.investmentAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.investmentAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.investmentAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.investmentAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.investmentAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                    else {
                        selectedBeneficary = this.beneficiaryDuplicateForNewRecord;
                        selectedVehicle.investmentAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.investmentAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.investmentAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.investmentAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.investmentAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.investmentAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.investmentAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }

                }

                else if ((vehicles[index].beneficiaryIndex > -1 || vehicles[index].beneficiaryIndex == 0) && (vehicles[index].beneficiaryIndex != "")) {
                    const beneficiaries = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens;
                    selectedVehicle.investmentAssetTransferring.distributee = new Distributee();
                    let selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);
                    if (selectedBeneficary != undefined) {
                        selectedVehicle.investmentAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.investmentAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.investmentAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.investmentAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.investmentAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.investmentAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.investmentAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                    else {
                        selectedBeneficary = this.beneficiaryDuplicateForNewRecord;
                        selectedVehicle.investmentAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.investmentAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.investmentAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.investmentAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.investmentAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.investmentAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.investmentAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                }
                else if (vehicles[index].beneficiaryList.length > 0) {
                    selectedVehicle.investmentAssetTransferring.distributee = new Distributee();
                    selectedVehicle.investmentAssetTransferring.distributee.firstName = vehicles[index].beneficiaryList[0].name;
                    selectedVehicle.investmentAssetTransferring.distributee.lastName = "";
                    selectedVehicle.investmentAssetTransferring.distributee.streetAddress = vehicles[index].beneficiaryList[0].streetAddress;
                    selectedVehicle.investmentAssetTransferring.distributee.city = vehicles[index].beneficiaryList[0].city;
                    selectedVehicle.investmentAssetTransferring.distributee.state = vehicles[index].beneficiaryList[0].state;
                    selectedVehicle.investmentAssetTransferring.distributee.country = vehicles[index].beneficiaryList[0].country;
                    selectedVehicle.investmentAssetTransferring.distributee.zipCode = vehicles[index].beneficiaryList[0].zipCode;
                    selectedVehicle.investmentAssetTransferring.distributee.relationship = "Others";
                }
                else {
                    const beneficiaries = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens;
                    selectedVehicle.investmentAssetTransferring.distributee = new Distributee();
                    let selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);
                    if (selectedBeneficary != undefined) {
                        selectedVehicle.investmentAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.investmentAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.investmentAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.investmentAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.investmentAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.investmentAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.investmentAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                    else {
                        selectedBeneficary = this.beneficiaryDuplicateForNewRecord;
                        selectedVehicle.investmentAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.investmentAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.investmentAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.investmentAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.investmentAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.investmentAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.investmentAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                }

            });
        }

    }


    settingDefaultValueForPersonalProperty() {
        const vehicles = this.personalPropertyFormArray.value;
        const lifeInsuranceAssets = this._sideBaseService.getOpeningSurvey.decedentAssets.valuablePersonalProperties;

        if (this.selectedAssets?.personalProperty?.length > 0) {
            this.selectedAssets?.personalProperty?.forEach((vehicle: any, index: number) => {
                const selectedVehicle = lifeInsuranceAssets.find((x: any) => x.id === vehicle.id);
                if (this.data.mode === 'complete' || this.selectedAssets?.personalProperty[0].assetTransferringStatus === 'saleComplete') {
                    selectedVehicle.assetTransferringStatus = "saleComplete";
                    selectedVehicle.soldTransferStatus = "Transferred";
                } else {
                    selectedVehicle.assetTransferringStatus = "salePending";
                    selectedVehicle.soldTransferStatus = "Transfer";
                }
                selectedVehicle.valuablePersonalTransferring = new VehicleAssetTransferring();
                selectedVehicle.valuablePersonalTransferring.entitlement = vehicles[index].entitlement;
                selectedVehicle.valuablePersonalTransferring.description = vehicles[index].otherDetails;

                if (vehicles[index].beneficiaryIndex) {
                    const beneficiaries = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens;
                    selectedVehicle.valuablePersonalTransferring.distributee = new Distributee();
                    let selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);

                    if (selectedBeneficary != undefined) {
                        selectedVehicle.valuablePersonalTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.valuablePersonalTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.valuablePersonalTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.valuablePersonalTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.valuablePersonalTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.valuablePersonalTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.valuablePersonalTransferring.distributee.relationship = selectedBeneficary.relationship;
                    } else {
                        selectedBeneficary = this.beneficiaryDuplicateForNewRecord;
                        selectedVehicle.valuablePersonalTransferring.distributee.firstName = selectedBeneficary.firstName;
                        selectedVehicle.valuablePersonalTransferring.distributee.streetAddress = selectedBeneficary.streetAddress;
                        selectedVehicle.valuablePersonalTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.valuablePersonalTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.valuablePersonalTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.valuablePersonalTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.valuablePersonalTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                } else if ((vehicles[index].beneficiaryIndex > -1 || vehicles[index].beneficiaryIndex == 0) && (vehicles[index].beneficiaryIndex != "")) {
                    const beneficiaries = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens;
                    selectedVehicle.valuablePersonalTransferring.distributee = new Distributee();
                    let selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);
                    if (selectedBeneficary != undefined) {
                        selectedVehicle.valuablePersonalTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.valuablePersonalTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.valuablePersonalTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.valuablePersonalTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.valuablePersonalTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.valuablePersonalTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.valuablePersonalTransferring.distributee.relationship = selectedBeneficary.relationship;
                    } else {
                        selectedBeneficary = this.beneficiaryDuplicateForNewRecord;
                        selectedVehicle.valuablePersonalTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.valuablePersonalTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.valuablePersonalTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.valuablePersonalTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.valuablePersonalTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.valuablePersonalTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.valuablePersonalTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                } else if (vehicles[index].beneficiaryList.length > 0) {
                    selectedVehicle.valuablePersonalTransferring.distributee = new Distributee();
                    selectedVehicle.valuablePersonalTransferring.distributee.firstName = vehicles[index].beneficiaryList[0].name;
                    selectedVehicle.valuablePersonalTransferring.distributee.lastName = "";
                    selectedVehicle.valuablePersonalTransferring.distributee.streetAddress = vehicles[index].beneficiaryList[0].streetAddress;
                    selectedVehicle.valuablePersonalTransferring.distributee.city = vehicles[index].beneficiaryList[0].city;
                    selectedVehicle.valuablePersonalTransferring.distributee.state = vehicles[index].beneficiaryList[0].state;
                    selectedVehicle.valuablePersonalTransferring.distributee.country = vehicles[index].beneficiaryList[0].country;
                    selectedVehicle.valuablePersonalTransferring.distributee.zipCode = vehicles[index].beneficiaryList[0].zipCode;
                    selectedVehicle.valuablePersonalTransferring.distributee.relationship = "Others";
                } else {
                    const beneficiaries = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens;
                    selectedVehicle.valuablePersonalTransferring.distributee = new Distributee();
                    let selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);
                    if (selectedBeneficary != undefined) {
                        selectedVehicle.valuablePersonalTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.valuablePersonalTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.valuablePersonalTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.valuablePersonalTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.valuablePersonalTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.valuablePersonalTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.valuablePersonalTransferring.distributee.relationship = selectedBeneficary.relationship;
                    } else {
                        selectedBeneficary = this.beneficiaryDuplicateForNewRecord;
                        selectedVehicle.valuablePersonalTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.valuablePersonalTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.valuablePersonalTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.valuablePersonalTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.valuablePersonalTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.valuablePersonalTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.valuablePersonalTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                }
            });
        }
    }

    settingDefaultValueForLifeInsurance() {
        const vehicles = this.lifeInsuranceFormArray.value;
        const lifeInsuranceAssets = this._sideBaseService.getOpeningSurvey.decedentAssets.lifeInsurancePolicies;


        if (this.selectedAssets?.lifeInsurancePolicies != undefined && this.selectedAssets?.lifeInsurancePolicies.length > 0) {

            this.selectedAssets?.lifeInsurancePolicies?.forEach((vehicle: any, index: number) => {
                const selectedVehicle = lifeInsuranceAssets.find((x: any) => x.id === vehicle.id);
                selectedVehicle.assetTransferringStatus = "Transferred";
                selectedVehicle.soldTransferStatus = "Transferred";
                selectedVehicle.lifeInsurancePolicyAssetTransferring = new VehicleAssetTransferring();
                selectedVehicle.lifeInsurancePolicyAssetTransferring.entitlement = vehicles[index].entitlement;
                selectedVehicle.lifeInsurancePolicyAssetTransferring.description = vehicles[index].otherDetails;

                if (vehicles[index].beneficiaryIndex) {
                    const beneficiaries = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens;
                    selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee = new Distributee();
                    let selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);

                    if (selectedBeneficary != undefined) {
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                    else {
                        selectedBeneficary = this.beneficiaryDuplicateForNewRecord;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }


                }

                else if ((vehicles[index].beneficiaryIndex > -1 || vehicles[index].beneficiaryIndex == 0) && (vehicles[index].beneficiaryIndex != "")) {
                    const beneficiaries = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens;
                    selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee = new Distributee();
                    let selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);

                    if (selectedBeneficary != undefined) {
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                    else {
                        selectedBeneficary = this.beneficiaryDuplicateForNewRecord;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                }
                else if (vehicles[index].beneficiaryList.length > 0) {
                    selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee = new Distributee();
                    selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.firstName = vehicles[index].beneficiaryList[0].name;
                    selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.lastName = "";
                    selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.streetAddress = vehicles[index].beneficiaryList[0].streetAddress;
                    selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.city = vehicles[index].beneficiaryList[0].city;
                    selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.state = vehicles[index].beneficiaryList[0].state;
                    selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.country = vehicles[index].beneficiaryList[0].country;
                    selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.zipCode = vehicles[index].beneficiaryList[0].zipCode;
                    selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.relationship = "Others";
                }
                else {
                    const beneficiaries = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens;
                    selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee = new Distributee();
                    let selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);

                    if (selectedBeneficary != undefined) {
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                    else {
                        selectedBeneficary = this.beneficiaryDuplicateForNewRecord;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.lifeInsurancePolicyAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                }

            });

        }
    }

    onVehicleAdd2() {
        this.assetTransferringService.saveOpeningSurvey(SAVE_OPENING_SURVERY, this._sideBaseService.getOpeningSurvey).subscribe({
            next: (response) => {
                if (response.data.updateOpeningSurvey) {
                    this.submitted = false;
                    this.dialogRef.close({ added: true });
                } else {
                    this.submitted = false;
                    this.toastService.error('Something went wrong', 'Error');
                    this.onCancel();
                }
            },
            error: (error) => {
                this.submitted = false;
                this.toastService.error('Something went wrong', 'Error');
                this.onCancel();
            }
        });
    }

    getStatusOfButton() {
        const formStatus = this.form.invalid;
        if (formStatus) {
            return true;
        }
        if (this.submitted) {
            return true;
        }

        if (this.distributionInKindForm.invalid) {
            return true;
        }
        if (this.selectedAssets?.personalProperty?.length > 0) {
            if (this.personalPropertyFormArray.invalid) {
                return true;
            }
        }
        if (this.selectedAssets?.business?.length > 0) {
            if (this.businessFormArray.invalid) {
                return true;
            }
        }
        return false;
    }


    getBenefiaryListForContentOption() {
        this.contentOptionList = [];
        if (this.data.openingSurvey.openingClientDetails.didNotLeaveWill && this.data.openingSurvey.decedentHeir.childrens != null) {

            this.data.openingSurvey.decedentHeir.childrens.forEach((propertyName: any) => {
                if (propertyName.childrenName !== undefined) {
                    if (propertyName.isBenefiaciary === true) {
                        this.contentOptionList.push(propertyName);
                    }
                }
            });
        }
        else {
            if (this.data.openingSurvey.decedentHeir !== null && this.data.openingSurvey.decedentHeir.childrens != null) {

                const isSpoursePresent = this.data.openingSurvey.decedentHeir.childrens.filter((x: any) => x.relationship == 'Surviving Spouse' && !this.data.openingSurvey.decedentHeir.spouseDetails[0]?.isDeceased);

                if (isSpoursePresent.length == 0 && this.data.openingSurvey.decedentHeir != null && this.data.openingSurvey.decedentHeir.spouseDetails.length > 0 && this.data.openingSurvey.decedentHeir.spouseDetails[0]?.spouseName != undefined && !this.data.openingSurvey.decedentHeir.spouseDetails[0]?.isDeceased) {
                    this.contentOptionList.push(this.data.openingSurvey.decedentHeir.spouseDetails[0]?.spouseName)
                }

                this.data.openingSurvey.decedentHeir.childrens.forEach((propertyName: any) => {
                    if (propertyName.childrenName !== undefined) {
                        this.contentOptionList.push(propertyName);
                    }
                });
            }
        }

    }

    getBeneficiaryFromChildren(index: number): any {
        const valueOfBeneficiary2 = this.beneficiaryDuplicate.filter((x: any) => x.value == index);
        if (valueOfBeneficiary2 != null && valueOfBeneficiary2.length > 0) {
            let valueOfBeneficiary = valueOfBeneficiary2[0];
            let selectedValue = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens.filter((x: any) => x.childrenName == valueOfBeneficiary.name && x.relationship == valueOfBeneficiary.relationShip)
            if (selectedValue.length > 0)
                return selectedValue[0];
            else {
                if (Array.isArray(this.beneficiaryDuplicateForNewRecord)) {
                    selectedValue = this.beneficiaryDuplicateForNewRecord.filter((x: any) => x.firstName == valueOfBeneficiary.name && x.relationship == valueOfBeneficiary.relationShip)
                }
                else if (typeof this.beneficiaryDuplicateForNewRecord === 'object' && this.beneficiaryDuplicateForNewRecord !== null) {
                    selectedValue.push(this.beneficiaryDuplicateForNewRecord);
                }

                if (selectedValue.length > 0) {
                    const newChild = new ISurveySpouseChildernModel();
                    newChild.childrenName = selectedValue[0].firstName;
                    newChild.zipCode = selectedValue[0].zipCode;
                    newChild.streetAddress1 = selectedValue[0].streetAddress;
                    newChild.city = selectedValue[0].city;
                    newChild.state = selectedValue[0].state;
                    newChild.relationship = selectedValue[0].relationship;
                    newChild.country = selectedValue[0].country;
                    return newChild;
                }
                else
                    return new ISurveySpouseChildernModel();
            }

        }
        return new ISurveySpouseChildernModel();
    }

}


export class IVehicleDetailsModel {
    constructor() {
        this.name = '';
        this.streetAddress = '';
        this.city = '';
        this.state = '';
        this.zipCode = '';
    }
    name?: string;
    streetAddress?: string;
    city?: string;
    state?: string;
    zipCode?: string;
}
