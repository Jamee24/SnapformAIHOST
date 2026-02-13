import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import { CommonModule, DOCUMENT, DatePipe } from '@angular/common';
import {
    AbstractControl,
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
import { MatSelect, MatSelectModule } from '@angular/material/select';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { DropdownComponent, SearchableDropdownComponent, ToastService } from '@kingprobate/modules/shared/ui';
import { SidebarService } from '../services/sidebar.service';
import { Distributee, VehicleAssetTransferring } from '../../../../add-matter/src/lib/matter';
import { AssetTransferringService } from '../services/asset-transferring.service';
import { SAVE_OPENING_SURVERY } from '../GraphQL/mutation';
import { MatDialog } from '@angular/material/dialog';
import { TransferVehicleModalComponent } from '../transfer-vehicle-modal/transfer-vehicle-modal.component';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import { MatPseudoCheckboxModule } from "@angular/material/core";
import { DistributionInKindUserInterview, NoticeOfHearingPerson } from '../interfaces/matter';
import { COUNTIES, STATES } from '../matters.constant';
import { NumericDirective } from 'src/app/core/directives/numeric.directive';
import { ISurveySpouseChildernModel } from '../../../../models/matterModel';
import { DateUtilsService } from 'src/services/date-util.service';

@Component({
    selector: 'app-transfer-vehicle',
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
        SearchableDropdownComponent,
        NumericDirective,
        MatInputModule, MatNativeDateModule, ReactiveFormsModule, NgxMaterialTimepickerModule, MatFormFieldModule, MatSelectModule, MatIconModule, DropdownComponent, MatCheckboxModule, MatPseudoCheckboxModule
    ],
    templateUrl: './transfer-vehicle.component.html',
    styleUrls: ['./transfer-vehicle.component.scss'],
})
export class TransferVehicleComponent implements OnInit {
    contentOptionList: any[];
    submitted: boolean = false;
    @Input() selectedAssets: any;
    @Input() beneficiary: dropDownList[] = [];
    @Input() assetType: any;
    @Output() answeredQuestions = new EventEmitter<any>();
    @Output() selectionConfirmed = new EventEmitter<any>();
    @Output() preReqBack = new EventEmitter<void>();
    distribute: any;
    noticeHearingOptions!: any[];
    states = STATES;
    counties = COUNTIES;
    isMandatory: boolean = false;
    vehicalsListData: IVehicleDetailsModel[] = [];
    childrenClassList: any[] = [];
    selectedBeneficiary: number[] = [];
    selectedBeneficiary1: number[] = [];
    beneficiaryDuplicate: dropDownList[] = [];
    beneficiaryDuplicateWithSpouseName: dropDownList[] = [];
    form: FormGroup;
    distributionInKindForm: FormGroup;
    totalQuestions: number = 0;
    showValidationMessages = false;
    addNewBeneficiaryList: any[];
    entitlementValueList: string[] = ['By Purchase'];
    consentOptions!: { display: string, value: string, isCustom: boolean }[];
    showNewTransfereeForm = false;
    noticeOfHearingPersonsList: any[] = [];
    newTransfereeForm: FormGroup;
    survivingSpouseError: boolean = false;
    hasPendingOrCompleted: boolean = false;
    distributeList: any[] = [];
    dateFilter = (date: Date | null): boolean => {
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Set the time to midnight to compare only the date part
        return date ? date >= today : false;
    };

    constructor(
        private fb: FormBuilder,
        @Inject(DOCUMENT) private document: Document,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _sideBaseService: SidebarService,
        private assetTransferringService: AssetTransferringService,
        private toastService: ToastService,
        private dialog: MatDialog,
        public datepipe: DatePipe,
        public dialogRef: MatDialogRef<TransferVehicleComponent>,
        private _dateUtils: DateUtilsService
    ) {
        this.contentOptionList = [];
        this.addNewBeneficiaryList = [];

        this.distributionInKindForm = this.fb.group({
            areAssetsSufficientForDebts: [null],
            areDebtsPaidOrSecured: [null],
            allInterestedPersonsConsented: [null],
            allInterestedPersonsNotConsented: [null],
            consents: [[]],
            satisfyAllowanceForSupport: [false],
            includeSurvivingSpouse: [false],
            includeMinorChildren: [false],
            consentBySurvivingSpouse: [false],
            specificMonetaryShareDue: [null],
            propertyValueDistributedToSpouse: [null],
            probateAssetsPreviouslyReceived: [null],
            remainingSpecificMonetaryShare: [{ value: null, disabled: true }],
            noticeOfHearingPersons: [[]],
            hearingDate: [null],
            hearingTime: [null]
        });

        this.form = this.fb.group({
            vehicles: this.fb.array([]),
            otherAssets: this.fb.array([]),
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

        this.fieldToWatchFunction();

    }

    ngOnInit() {
        this.getBenefiaryListForContentOption();
        this.selectedAssets = this.data.selectedVehicles;
        this.data.childList = this.data.childList.filter((x: any) => x.name != '');
        this.beneficiaryDuplicate = this.data.childList;
        this.addSurvivingSpouse();

        this.consentOptions = [];
        this.consentOptions = this.data.childList.map((child: any) => ({
            display: `${child.name} | ${child.relationShip}`,
            value: child.name,
            isCustom: false
        }));




        if (this.data.mode == 'edit' || this.data.mode == 'complete' || this.data.mode == 'undoPending') {

            this.addVehicleQuestions();
            this.populateData();
        }
        else {
            this.addVehicleQuestions();
        }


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

        this.noticeHearingOptions = [];
        this.noticeHearingOptions = this.contentOptionList.map((child: any) => ({
            display: child.childrenName != undefined ? `${child.childrenName} | ${child.relationship}` : `${child.spouseName} | Surviving Spouse`,
            value: child.childrenName,
            isCustom: false
        }));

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
            this.addingValueOfOthers();
        }
    }

    onCancel() {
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

    // Check if vehicles or other assets exist and render accordingly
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
            entitlement: ['', Validators.required],
            otherDetails: [''],
            beneficiary: ['', Validators.required],
            beneficiaryIndex: [''],
            beneficiaryList: this.fb.array([]),
        });

        this.vehiclesFormArray.push(vehicleFormGroup);

        vehicleFormGroup.get('entitlement')?.valueChanges.subscribe((value) => {
            const otherDetailsControl = vehicleFormGroup.get('otherDetails');
            if (value === 'Other (please specify)') {
                otherDetailsControl?.setValidators(Validators.required);
            } else {
                otherDetailsControl?.clearAsyncValidators();
            }
            otherDetailsControl?.updateValueAndValidity();
        });
    }

    get vehiclesFormArray() {
        return this.form.get('vehicles') as FormArray;
    }

    get otherAssetsFormArray() {
        return this.form.get('otherAssets') as FormArray;
    }

    addVehicleQuestions() {
        this.selectedAssets.vehicles.forEach((vehicle: any, index: any) => {
            const vehicleFormGroup = this.fb.group({
                entitlement: ['', Validators.required],
                otherDetails: [''],
                beneficiary: ['', Validators.required],
                beneficiaryIndex: [''],
                beneficiaryList: this.fb.array([]),
            });
            this.vehiclesFormArray.push(vehicleFormGroup);
        });
    }

    populateData() {
        this.fieldToWatchFunction();
        this.addingBeneficies();
        this.distributionInKind();
        this.bindData();
    }

    addingBeneficies() {
        this.distributeList = [];
        if (this.data.selectedVehicles.vehicles[0].vehicleAssetTransferring != null) {
            this.distribute = this.data.selectedVehicles.vehicles[0].vehicleAssetTransferring.distributee;
            const selectedVehicles = this.beneficiaryDuplicate.filter(x => x.name == this.data.selectedVehicles.vehicles[0].vehicleAssetTransferring.distributee.firstName);
            if (selectedVehicles.length == 0) {

                this.distributeList.push(this.data.selectedVehicles.vehicles[0].vehicleAssetTransferring.distributee);
                this.beneficiaryDuplicate.push({
                    name: this.data.selectedVehicles.vehicles[0].vehicleAssetTransferring.distributee.firstName,
                    relationShip: this.data.selectedVehicles.vehicles[0].vehicleAssetTransferring.distributee.relationship,
                    value: this.beneficiaryDuplicate.length
                })
            }
            this.beneficiaryDuplicate = this.beneficiaryDuplicate.filter((x: any) => x.name != "");

        }
        this.addSurvivingSpouse();
    }


    distributionInKind() {

        let values: { display: string, value: string }[] = [];
        if (this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview && this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.noticeOfHearingPersons != null) {
            values = this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.noticeOfHearingPersons.map((person: any) => ({
                display: `${person.name} | ${person.relationship}`,
                value: person.name,
                isCustom: false
            }));
        }

        if (this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview != null) {
            const distributionInKind = this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview;
            this.distributionInKindForm = this.fb.group({
                areAssetsSufficientForDebts: [distributionInKind.areAssetsSufficientForDebts || null],
                areDebtsPaidOrSecured: [distributionInKind.areDebtsPaidOrSecured || null],
                allInterestedPersonsConsented: [distributionInKind.allInterestedPersonsConsented || null],
                allInterestedPersonsNotConsented: [distributionInKind.allInterestedPersonsNotConsented || null],
                consents: [distributionInKind.consents || []],
                satisfyAllowanceForSupport: [distributionInKind.satisfyAllowanceForSupport || false],
                includeSurvivingSpouse: [distributionInKind.includeSurvivingSpouse || false],
                includeMinorChildren: [distributionInKind.includeMinorChildren || false],
                consentBySurvivingSpouse: [distributionInKind.consentBySurvivingSpouse || false],
                specificMonetaryShareDue: [distributionInKind.specificMonetaryShareDue || null],
                propertyValueDistributedToSpouse: [distributionInKind.propertyValueDistributedToSpouse || null],
                probateAssetsPreviouslyReceived: [distributionInKind.probateAssetsPreviouslyReceived || null],
                remainingSpecificMonetaryShare: [{ value: distributionInKind.remainingSpecificMonetaryShare || null, disabled: true }],
                noticeOfHearingPersons: [distributionInKind.noticeOfHearingPersons || []],
                hearingDate: [distributionInKind.hearingDate || null],
                hearingTime: [distributionInKind.hearingTime || null]
            });
            this.noticeOfHearingPersonsList = distributionInKind.noticeOfHearingPersons;
            this.distributionInKindForm.get('noticeOfHearingPersons')?.patchValue(this.noticeOfHearingPersonsList);
            this.distributionInKindForm.updateValueAndValidity();
            this.calculateRemainingSpecificMonetaryShare();
            this.fieldToWatchFunction();
        }
    }
    bindData() {
        if (this.data.selectedVehicles.vehicles[0].vehicleAssetTransferring == null) {
            return;
        }

        this.form.value.vehicles[0].entitlement = this.data.selectedVehicles.vehicles[0].vehicleAssetTransferring.entitlement;
        this.vehiclesFormArray.controls[0]
            .get('entitlement')
            ?.setValue(this.data.selectedVehicles.vehicles[0].vehicleAssetTransferring.entitlement);

        this.vehiclesFormArray.controls[0]
            .get('otherDetails')
            ?.setValue(this.data.selectedVehicles.vehicles[0].vehicleAssetTransferring.description);

        this.vehiclesFormArray.controls[0]
            .get('beneficiary')
            ?.setValue(this.data.selectedVehicles.vehicles[0].vehicleAssetTransferring.distributee.firstName);


        this.vehiclesFormArray.controls[0]
            .get('beneficiary')
            ?.setValue(this.data.selectedVehicles.vehicles[0].vehicleAssetTransferring.distributee.firstName);


        if (this.data.selectedVehicles.vehicles[0].vehicleAssetTransferring.distributee.firstName != null) {
            const index = this.beneficiaryDuplicateWithSpouseName.findIndex(x => x.name == this.data.selectedVehicles.vehicles[0].vehicleAssetTransferring.distributee.firstName);
            this.selectedBeneficiary.push(index);
            this.vehiclesFormArray.controls[0]
                .get('beneficiaryIndex')
                ?.setValue(index);
        }


        this.vehiclesFormArray?.updateValueAndValidity();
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
        if (this.vehiclesFormArray.length > 1) {
            this.vehiclesFormArray.removeAt(index);
            this.selectedAssets.vehicles.splice(index, 1);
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


    onCompleted() {
        const defaulAssets = this._sideBaseService.getOpeningSurvey.decedentAssets;
        if (this.vehiclesFormArray.valid) {
            this.setValueForAssetsToComplete();

            if (this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview == null) {
                this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview = new DistributionInKindUserInterview
            }
            this.distributionInKindForm.get('hearingDate')?.setValue(this._dateUtils.formatDateForStorage(this.distributionInKindForm.get('hearingDate')?.value));
            this.distributionInKindForm.get('remainingSpecificMonetaryShare')?.enable();
            this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview = this.distributionInKindForm.value;
            this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.noticeOfHearingPersons = this.noticeOfHearingPersonsList;
            this.distributionInKindForm.get('remainingSpecificMonetaryShare')?.disable();

            this.onVehicleAdd();
        } else {
            this.submitted = true;
            this.vehiclesFormArray.updateValueAndValidity();
            this.toastService.error('Something went wrong', 'Error');
        }

    }
    onSaveNext() {
        if (this.vehiclesFormArray.valid) {
            this.setValueForAssets();

            if (this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview == null) {
                this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview = new DistributionInKindUserInterview
            }

            this.distributionInKindForm.get('remainingSpecificMonetaryShare')?.enable();
            this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview = this.distributionInKindForm.value;
            this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview.noticeOfHearingPersons = this.noticeOfHearingPersonsList;
            this.distributionInKindForm.get('remainingSpecificMonetaryShare')?.disable();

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
        const found = this.beneficiaryDuplicate.find((x) => x.value === val);
        if (found?.relationShip != null) {
            return found ? found.name + ' | ' + found.relationShip : '';
        }
        return found ? found.name : '';
    }

    getBeneficiariesWithSpouse(val?: any) {
        const found = this.beneficiaryDuplicateWithSpouseName.find((x) => x.value === val);
        if (found?.relationShip != null) {
            return found ? found.name + ' | ' + found.relationShip : '';
        }
        return found ? found.name : '';
    }

    onRemoved(index: number) {
        this.selectedBeneficiary[index] = -1;
        this.vehiclesFormArray.controls[index]
            .get('beneficiary')
            ?.setValue("");
        this.vehiclesFormArray.controls[index]
            .get('beneficiaryIndex')
            ?.setValue('');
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

        this.selectedBeneficiary[index] = indexOfElement;

        if (this.vehiclesFormArray.controls[index].get('beneficiaryList')?.value.length > 0) {
            this.removeVehicleList(index);
        }
    }

    vehicalDetailsListForm(index: number): AbstractControl[] {
        const beneficiaryList = this.vehiclesFormArray.controls[index].get('beneficiaryList') as FormArray;
        return beneficiaryList ? beneficiaryList.controls : [];
    }

    addNewBeneficiary(vehicle: any, i: number) {
        const formArray = this.vehiclesFormArray.controls[i].get('beneficiaryList') as FormArray;

        if (formArray.length == 0) {
            this.selectedBeneficiary[i] = -1;
            formArray.push(this.createVehicalFormGroup(vehicle));
            this.vehiclesFormArray.controls[i].get('beneficiaryList')?.setValue(formArray.value);
            this.vehiclesFormArray.controls[i].get('beneficiary')?.removeValidators(Validators.required);
            this.vehiclesFormArray.controls[i].get("beneficiary")?.setValue(null);
            this.vehiclesFormArray.controls[i].get("beneficiary")?.setErrors(null);
            this.vehiclesFormArray.controls[i].get('beneficiary')?.clearAsyncValidators();
            this.vehiclesFormArray.controls[i].get('beneficiary')?.updateValueAndValidity();
            this.vehiclesFormArray.controls[i].get('beneficiaryList')?.updateValueAndValidity();
            this.vehiclesFormArray.updateValueAndValidity();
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

    removeVehicleList(index: number) {
        const beneficiaryList = this.vehiclesFormArray.controls[index].get('beneficiaryList') as FormArray;
        this.vehiclesFormArray.controls[index].get('beneficiary')?.addValidators(Validators.required);
        this.vehiclesFormArray.controls[index].get('beneficiary')?.updateValueAndValidity();
        this.vehiclesFormArray.updateValueAndValidity();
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

    setValueForAssetsToComplete() {
        this._sideBaseService.getOpeningSurvey.decedentAssets.vehicalDetails.forEach((x: any) => {
            delete x.isSelected;
        })

        const vehicles = this.vehiclesFormArray.value;
        const decentAssets = this._sideBaseService.getOpeningSurvey.decedentAssets.vehicalDetails;


        this.selectedAssets.vehicles.forEach((vehicle: any, index: number) => {
            const selectedVehicle = decentAssets.find((x: any) => x.make === vehicle.make && x.serialNo == vehicle.serialNo && x.titleNo == vehicle.titleNo && x.type == vehicle.type);
            if (this.entitlementValueList.indexOf(vehicles[index].entitlement) == -1) {
                selectedVehicle.assetTransferringStatus = "saleComplete";
                selectedVehicle.soldTransferStatus = "transferred";
                selectedVehicle.salePending = null;
                selectedVehicle.vehicleAssetTransferring = null;
                selectedVehicle.soldDistribution = null;
            }
            else {
                selectedVehicle.assetTransferringStatus = "saleComplete";
                selectedVehicle.soldTransferStatus = "sold";
                selectedVehicle.vehicleAssetTransferring = null;
                selectedVehicle.salePending = null;
                selectedVehicle.soldDistribution = null;
            }
            selectedVehicle.vehicleAssetTransferring = new VehicleAssetTransferring();
            selectedVehicle.vehicleAssetTransferring.entitlement = vehicles[index].entitlement;
            selectedVehicle.vehicleAssetTransferring.description = vehicles[index].otherDetails;

            if (vehicles[index].beneficiaryIndex) {
                const beneficiaries = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens;
                if (this._sideBaseService.getOpeningSurvey.decedentHeir.isMarried && vehicles[index].beneficiaryIndex == 0) {
                    const spouseDetails = this._sideBaseService.getOpeningSurvey.decedentHeir.spouseDetails;
                    if (spouseDetails.length > 0 && !spouseDetails[0].isDeceased) {
                        const selectedBeneficary = beneficiaries[vehicles[index].beneficiaryIndex];
                        selectedVehicle.vehicleAssetTransferring.distributee.firstName = spouseDetails[0].spouseName;
                        selectedVehicle.vehicleAssetTransferring.distributee.streetAddress = spouseDetails[0].streetAddress1;
                        selectedVehicle.vehicleAssetTransferring.distributee.city = spouseDetails[0].city;
                        selectedVehicle.vehicleAssetTransferring.distributee.state = spouseDetails[0].state;
                        selectedVehicle.vehicleAssetTransferring.distributee.country = spouseDetails[0].country;
                        selectedVehicle.vehicleAssetTransferring.distributee.zipCode = spouseDetails[0].zipCode;
                        selectedVehicle.vehicleAssetTransferring.distributee.relationship = "Surviving Spouse";
                    }
                }
                else {
                    const selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);
                    selectedVehicle.vehicleAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                    selectedVehicle.vehicleAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                    selectedVehicle.vehicleAssetTransferring.distributee.city = selectedBeneficary.city;
                    selectedVehicle.vehicleAssetTransferring.distributee.state = selectedBeneficary.state;
                    selectedVehicle.vehicleAssetTransferring.distributee.country = selectedBeneficary.country;
                    selectedVehicle.vehicleAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                    selectedVehicle.vehicleAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                }
            }

            else if ((vehicles[index].beneficiaryIndex > -1 || vehicles[index].beneficiaryIndex == 0) && (vehicles[index].beneficiaryIndex != "")) {

                selectedVehicle.vehicleAssetTransferring.distributee = new Distributee();
                const selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);
                selectedVehicle.vehicleAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                selectedVehicle.vehicleAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                selectedVehicle.vehicleAssetTransferring.distributee.city = selectedBeneficary.city;
                selectedVehicle.vehicleAssetTransferring.distributee.state = selectedBeneficary.state;
                selectedVehicle.vehicleAssetTransferring.distributee.country = selectedBeneficary.country;
                selectedVehicle.vehicleAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                selectedVehicle.vehicleAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
            }
            else if (vehicles[index].beneficiaryList.length > 0) {
                selectedVehicle.vehicleAssetTransferring.distributee = new Distributee();
                selectedVehicle.vehicleAssetTransferring.distributee.firstName = vehicles[index].beneficiaryList[0].name;
                selectedVehicle.vehicleAssetTransferring.distributee.lastName = "";
                selectedVehicle.vehicleAssetTransferring.distributee.streetAddress = vehicles[index].beneficiaryList[0].streetAddress;
                selectedVehicle.vehicleAssetTransferring.distributee.city = vehicles[index].beneficiaryList[0].city;
                selectedVehicle.vehicleAssetTransferring.distributee.state = vehicles[index].beneficiaryList[0].state;
                selectedVehicle.vehicleAssetTransferring.distributee.country = vehicles[index].beneficiaryList[0].country;
                selectedVehicle.vehicleAssetTransferring.distributee.zipCode = vehicles[index].beneficiaryList[0].zipCode;
                selectedVehicle.vehicleAssetTransferring.distributee.relationship = "Others";
            }
            else {
                const beneficiaries = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens;
                selectedVehicle.vehicleAssetTransferring.distributee = new Distributee();
                if (this._sideBaseService.getOpeningSurvey.decedentHeir.isMarried) {
                    const spouseDetails = this._sideBaseService.getOpeningSurvey.decedentHeir.spouseDetails;
                    if (spouseDetails.length > 0 && !spouseDetails[0].isDeceased) {
                        const selectedBeneficary = beneficiaries[vehicles[index].beneficiaryIndex];
                        selectedVehicle.vehicleAssetTransferring.distributee.firstName = spouseDetails[0].spouseName;
                        selectedVehicle.vehicleAssetTransferring.distributee.streetAddress = spouseDetails[0].streetAddress1;
                        selectedVehicle.vehicleAssetTransferring.distributee.city = spouseDetails[0].city;
                        selectedVehicle.vehicleAssetTransferring.distributee.state = spouseDetails[0].state;
                        selectedVehicle.vehicleAssetTransferring.distributee.country = spouseDetails[0].country;
                        selectedVehicle.vehicleAssetTransferring.distributee.zipCode = spouseDetails[0].zipCode;
                        selectedVehicle.vehicleAssetTransferring.distributee.relationship = "Surviving Spouse";
                    }
                }
                else {
                    const selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);;
                    selectedVehicle.vehicleAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                    selectedVehicle.vehicleAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                    selectedVehicle.vehicleAssetTransferring.distributee.city = selectedBeneficary.city;
                    selectedVehicle.vehicleAssetTransferring.distributee.state = selectedBeneficary.state;
                    selectedVehicle.vehicleAssetTransferring.distributee.country = selectedBeneficary.country;
                    selectedVehicle.vehicleAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                    selectedVehicle.vehicleAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                }
            }

        });
    }

    setValueForAssets() {
        this._sideBaseService.getOpeningSurvey.decedentAssets.vehicalDetails.forEach((x: any) => {
            delete x.isSelected;
        })

        const vehicles = this.vehiclesFormArray.value;
        const decentAssets = this._sideBaseService.getOpeningSurvey.decedentAssets.vehicalDetails;


        console.log(this.data.tabType);
        this.selectedAssets.vehicles.forEach((vehicle: any, index: number) => {
            const selectedVehicle = decentAssets.find((x: any) => x.make === vehicle.make && x.serialNo == vehicle.serialNo && x.titleNo == vehicle.titleNo && x.type == vehicle.type);
            if (this.entitlementValueList.indexOf(vehicles[index].entitlement) == -1) {

                if (this.data.mode !== 'edit' && this.data.tabType !== "Completed") {
                    selectedVehicle.assetTransferringStatus = "salePending";
                    selectedVehicle.soldTransferStatus = "transferred";
                    selectedVehicle.salePending = null;
                    selectedVehicle.soldDistribution = null;
                }

                else if (this.data.mode === 'edit' && (this.data.tabType === "Available" || this.data.tabType === "Pending")) {
                    selectedVehicle.assetTransferringStatus = "salePending";
                    selectedVehicle.soldTransferStatus = "transferred";
                    selectedVehicle.salePending = null;
                    selectedVehicle.soldDistribution = null;
                }
                else {
                    selectedVehicle.assetTransferringStatus = selectedVehicle.assetTransferringStatus;
                    selectedVehicle.soldTransferStatus = selectedVehicle.soldTransferStatus;
                    selectedVehicle.salePending = null;
                    selectedVehicle.soldDistribution = null;
                }

            }
            else {
                if (this.data.mode !== 'edit' && this.data.tabType !== "Completed") {
                    selectedVehicle.assetTransferringStatus = "salePending";
                    selectedVehicle.soldTransferStatus = "sold";
                    selectedVehicle.salePending = null;
                    selectedVehicle.soldDistribution = null;
                }
                else {
                    if (this.entitlementValueList.indexOf(vehicles[index].entitlement) == -1) {
                        selectedVehicle.assetTransferringStatus = selectedVehicle.assetTransferringStatus;
                        selectedVehicle.soldTransferStatus = "transferred";
                        selectedVehicle.salePending = null;
                        selectedVehicle.soldDistribution = null;
                    }
                    else {
                        if (this.data.tabType == "Completed") {
                            selectedVehicle.assetTransferringStatus = "saleComplete";
                            selectedVehicle.soldTransferStatus = "sold";
                            selectedVehicle.salePending = null;
                            selectedVehicle.soldDistribution = null;
                        }
                        else {
                            selectedVehicle.assetTransferringStatus = "salePending";
                            selectedVehicle.soldTransferStatus = "sold";
                            selectedVehicle.salePending = null;
                            selectedVehicle.soldDistribution = null;
                        }
                    }

                }
            }
            selectedVehicle.vehicleAssetTransferring = new VehicleAssetTransferring();
            selectedVehicle.vehicleAssetTransferring.entitlement = vehicles[index].entitlement;
            selectedVehicle.vehicleAssetTransferring.description = vehicles[index].otherDetails;

            if (vehicles[index].beneficiaryIndex) {
                const beneficiaries = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens;
                selectedVehicle.vehicleAssetTransferring.distributee = new Distributee();
                if (this._sideBaseService.getOpeningSurvey.decedentHeir.isMarried) {
                    const spouseDetails = this._sideBaseService.getOpeningSurvey.decedentHeir.spouseDetails;
                    if (spouseDetails.length > 0 && !spouseDetails[0].isDeceased && vehicles[index].beneficiaryIndex == 0) {

                        selectedVehicle.vehicleAssetTransferring.distributee.firstName = spouseDetails[0].spouseName;
                        selectedVehicle.vehicleAssetTransferring.distributee.streetAddress = spouseDetails[0].streetAddress1;
                        selectedVehicle.vehicleAssetTransferring.distributee.city = spouseDetails[0].city;
                        selectedVehicle.vehicleAssetTransferring.distributee.state = spouseDetails[0].state;
                        selectedVehicle.vehicleAssetTransferring.distributee.country = spouseDetails[0].country;
                        selectedVehicle.vehicleAssetTransferring.distributee.zipCode = spouseDetails[0].zipCode;
                        selectedVehicle.vehicleAssetTransferring.distributee.relationship = "Surviving Spouse";
                    }
                    else if (vehicles[index].beneficiaryList.length > 0) {
                        const selectedBeneficary = beneficiaries[vehicles[index].beneficiaryIndex - 1];
                        selectedVehicle.vehicleAssetTransferring.distributee.firstName = vehicles[index].beneficiaryList[0].name;
                        selectedVehicle.vehicleAssetTransferring.distributee.streetAddress = vehicles[index].beneficiaryList[0].streetAddress;
                        selectedVehicle.vehicleAssetTransferring.distributee.city = vehicles[index].beneficiaryList[0].city;
                        selectedVehicle.vehicleAssetTransferring.distributee.state = vehicles[index].beneficiaryList[0].state;
                        selectedVehicle.vehicleAssetTransferring.distributee.country = vehicles[index].beneficiaryList[0].country;
                        selectedVehicle.vehicleAssetTransferring.distributee.zipCode = vehicles[index].beneficiaryList[0].zipCode;
                        if (vehicles[index].beneficiaryList[0].relationship != undefined)
                            selectedVehicle.vehicleAssetTransferring.distributee.relationship = vehicles[index].beneficiaryList[0].relationship;
                        else
                            selectedVehicle.vehicleAssetTransferring.distributee.relationship = "Others";

                    }
                    else {
                        const selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);
                        if (selectedBeneficary != undefined) {
                            selectedVehicle.vehicleAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                            selectedVehicle.vehicleAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                            selectedVehicle.vehicleAssetTransferring.distributee.city = selectedBeneficary.city;
                            selectedVehicle.vehicleAssetTransferring.distributee.state = selectedBeneficary.state;
                            selectedVehicle.vehicleAssetTransferring.distributee.country = selectedBeneficary.country;
                            selectedVehicle.vehicleAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                            selectedVehicle.vehicleAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                        }
                        else {
                            if (vehicles[index].beneficiaryList.length > 0) {
                                selectedVehicle.vehicleAssetTransferring.distributee.firstName = vehicles[index].beneficiaryList[0].childrenName;
                                selectedVehicle.vehicleAssetTransferring.distributee.streetAddress = vehicles[index].beneficiaryList[0].streetAddress1;
                                selectedVehicle.vehicleAssetTransferring.distributee.city = vehicles[index].beneficiaryList[0].city;
                                selectedVehicle.vehicleAssetTransferring.distributee.state = vehicles[index].beneficiaryList[0].state;
                                selectedVehicle.vehicleAssetTransferring.distributee.country = vehicles[index].beneficiaryList[0].country;
                                selectedVehicle.vehicleAssetTransferring.distributee.zipCode = vehicles[index].beneficiaryList[0].zipCode;
                                selectedVehicle.vehicleAssetTransferring.distributee.relationship = vehicles[index].beneficiaryList[0].relationship;
                            }
                            else {
                                selectedVehicle.vehicleAssetTransferring.distributee.firstName = this.distribute.firstName;
                                selectedVehicle.vehicleAssetTransferring.distributee.streetAddress = this.distribute.streetAddress;
                                selectedVehicle.vehicleAssetTransferring.distributee.city = this.distribute.city;
                                selectedVehicle.vehicleAssetTransferring.distributee.state = this.distribute.state;
                                selectedVehicle.vehicleAssetTransferring.distributee.country = this.distribute.country;
                                selectedVehicle.vehicleAssetTransferring.distributee.zipCode = this.distribute.zipCode;
                                selectedVehicle.vehicleAssetTransferring.distributee.relationship = this.distribute.relationship;
                            }
                        }
                    }
                }
                else {
                    const selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);
                    selectedVehicle.vehicleAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                    selectedVehicle.vehicleAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                    selectedVehicle.vehicleAssetTransferring.distributee.city = selectedBeneficary.city;
                    selectedVehicle.vehicleAssetTransferring.distributee.state = selectedBeneficary.state;
                    selectedVehicle.vehicleAssetTransferring.distributee.country = selectedBeneficary.country;
                    selectedVehicle.vehicleAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                    selectedVehicle.vehicleAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                }
            }

            else if ((vehicles[index].beneficiaryIndex > -1 || vehicles[index].beneficiaryIndex == 0) && (vehicles[index].beneficiaryIndex != "")) {
                const beneficiaries = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens;
                selectedVehicle.vehicleAssetTransferring.distributee = new Distributee();
                const selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);
                selectedVehicle.vehicleAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                selectedVehicle.vehicleAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                selectedVehicle.vehicleAssetTransferring.distributee.city = selectedBeneficary.city;
                selectedVehicle.vehicleAssetTransferring.distributee.state = selectedBeneficary.state;
                selectedVehicle.vehicleAssetTransferring.distributee.country = selectedBeneficary.country;
                selectedVehicle.vehicleAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                selectedVehicle.vehicleAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
            }
            else if (vehicles[index].beneficiaryList.length > 0) {
                selectedVehicle.vehicleAssetTransferring.distributee = new Distributee();
                selectedVehicle.vehicleAssetTransferring.distributee.firstName = vehicles[index].beneficiaryList[0].name;
                selectedVehicle.vehicleAssetTransferring.distributee.lastName = "";
                selectedVehicle.vehicleAssetTransferring.distributee.streetAddress = vehicles[index].beneficiaryList[0].streetAddress;
                selectedVehicle.vehicleAssetTransferring.distributee.city = vehicles[index].beneficiaryList[0].city;
                selectedVehicle.vehicleAssetTransferring.distributee.state = vehicles[index].beneficiaryList[0].state;
                selectedVehicle.vehicleAssetTransferring.distributee.country = vehicles[index].beneficiaryList[0].country;
                selectedVehicle.vehicleAssetTransferring.distributee.zipCode = vehicles[index].beneficiaryList[0].zipCode;
                selectedVehicle.vehicleAssetTransferring.distributee.relationship = "Others";
            }
            else {
                const beneficiaries = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens;
                selectedVehicle.vehicleAssetTransferring.distributee = new Distributee();
                if (this._sideBaseService.getOpeningSurvey.decedentHeir.isMarried && vehicles[index].beneficiaryIndex == 0) {
                    const spouseDetails = this._sideBaseService.getOpeningSurvey.decedentHeir.spouseDetails;
                    if (spouseDetails.length > 0 && !spouseDetails[0].isDeceased) {
                        const selectedBeneficary = beneficiaries[vehicles[index].beneficiaryIndex];
                        selectedVehicle.vehicleAssetTransferring.distributee.firstName = spouseDetails[0].spouseName;
                        selectedVehicle.vehicleAssetTransferring.distributee.streetAddress = spouseDetails[0].streetAddress1;
                        selectedVehicle.vehicleAssetTransferring.distributee.city = spouseDetails[0].city;
                        selectedVehicle.vehicleAssetTransferring.distributee.state = spouseDetails[0].state;
                        selectedVehicle.vehicleAssetTransferring.distributee.country = spouseDetails[0].country;
                        selectedVehicle.vehicleAssetTransferring.distributee.zipCode = spouseDetails[0].zipCode;
                        selectedVehicle.vehicleAssetTransferring.distributee.relationship = "Surviving Spouse";
                    }
                }
                else {
                    const selectedBeneficary = this.getBeneficiaryFromChildren(vehicles[index].beneficiaryIndex);
                    if (selectedBeneficary != undefined) {
                        selectedVehicle.vehicleAssetTransferring.distributee.firstName = selectedBeneficary.childrenName;
                        selectedVehicle.vehicleAssetTransferring.distributee.streetAddress = selectedBeneficary.streetAddress1;
                        selectedVehicle.vehicleAssetTransferring.distributee.city = selectedBeneficary.city;
                        selectedVehicle.vehicleAssetTransferring.distributee.state = selectedBeneficary.state;
                        selectedVehicle.vehicleAssetTransferring.distributee.country = selectedBeneficary.country;
                        selectedVehicle.vehicleAssetTransferring.distributee.zipCode = selectedBeneficary.zipCode;
                        selectedVehicle.vehicleAssetTransferring.distributee.relationship = selectedBeneficary.relationship;
                    }
                    else {
                        if (vehicles[index].beneficiaryList.length > 0) {
                            const selectedBeneficary = beneficiaries[vehicles[index].beneficiaryIndex];
                            selectedVehicle.vehicleAssetTransferring.distributee.firstName = vehicles[index].beneficiaryList[0].childrenName;
                            selectedVehicle.vehicleAssetTransferring.distributee.streetAddress = vehicles[index].beneficiaryList[0].streetAddress1;
                            selectedVehicle.vehicleAssetTransferring.distributee.city = vehicles[index].beneficiaryList[0].city;
                            selectedVehicle.vehicleAssetTransferring.distributee.state = vehicles[index].beneficiaryList[0].state;
                            selectedVehicle.vehicleAssetTransferring.distributee.country = vehicles[index].beneficiaryList[0].country;
                            selectedVehicle.vehicleAssetTransferring.distributee.zipCode = vehicles[index].beneficiaryList[0].zipCode;
                            selectedVehicle.vehicleAssetTransferring.distributee.relationship = vehicles[index].beneficiaryList[0].relationship;
                        }
                        else {
                            selectedVehicle.vehicleAssetTransferring.distributee.firstName = this.distribute.firstName;
                            selectedVehicle.vehicleAssetTransferring.distributee.streetAddress = this.distribute.streetAddress;
                            selectedVehicle.vehicleAssetTransferring.distributee.city = this.distribute.city;
                            selectedVehicle.vehicleAssetTransferring.distributee.state = this.distribute.state;
                            selectedVehicle.vehicleAssetTransferring.distributee.country = this.distribute.country;
                            selectedVehicle.vehicleAssetTransferring.distributee.zipCode = this.distribute.zipCode;
                            selectedVehicle.vehicleAssetTransferring.distributee.relationship = this.distribute.relationship;
                        }
                    }
                }
            }

        });

        this.generatePayloadDistributionKind()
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
            if (person.isCustom === true) {
                const { isCustom, ...rest } = person;
                return rest;
            } else {
                const child = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens.find((child: any) => child.childrenName === person.value);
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

        const valueOfSatisfyAllowanceForSupport = this.distributionInKindForm.get('satisfyAllowanceForSupport')?.value;
        if (!valueOfSatisfyAllowanceForSupport) {
            this.survivingSpouseError = false;
        }
        else {
            const valueOfIncludeSurvivingSpouse = this.distributionInKindForm.get('includeSurvivingSpouse')?.value;
            const valueOfIncludeMinorChildren = this.distributionInKindForm.get('includeMinorChildren')?.value;
            if (valueOfIncludeSurvivingSpouse || valueOfIncludeMinorChildren) {
                this.survivingSpouseError = false;
            }
            else {
                this.survivingSpouseError = true;
            }
        }

    }

    openLocationModal(index: number) {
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
                this.removeVehicle(index);
            }
        });
    }

    onVehicleAdd() {

        this.assetTransferringService.saveOpeningSurvey(SAVE_OPENING_SURVERY, this._sideBaseService.getOpeningSurvey).subscribe({
            next: (response) => {
                if (response.data.updateOpeningSurvey) {
                    this.submitted = false;
                    this.toastService.success('Data added successfully', 'Success');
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


    onSuccess() {
        this._sideBaseService.getOpeningSurvey.decedentAssets.vehicalDetails.forEach((x: any) => {
            delete x.isSelected;
        })

        this.selectedAssets.vehicles.forEach((vehicle: any, index: number) => {
            const selectedVehicle = this._sideBaseService.getOpeningSurvey.decedentAssets.vehicalDetails.find((x: any) => x.make === vehicle.make && x.serialNo == vehicle.serialNo && x.titleNo == vehicle.titleNo && x.type == vehicle.type);
            if (selectedVehicle) {
                selectedVehicle.vehicleAssetTransferring = null;
                selectedVehicle.soldDistribution = null;
                selectedVehicle.soldTransferStatus = null;
                selectedVehicle.assetTransferringStatus = null;
                selectedVehicle.salePending = null;
            }
        });
        this.checkingForVehicleForDistribution();
        this.onVehicleAdd2();
    }

    checkingForVehicleForDistribution() {
        this.hasPendingOrCompleted = false;
        const valuablePersonalProperties = this._sideBaseService.getOpeningSurvey.decedentAssets.valuablePersonalProperties || [];
        const ownBusinessDetails = this._sideBaseService.getOpeningSurvey.decedentAssets.ownBusinessDetails || [];
        const vehicalDetails = this._sideBaseService.getOpeningSurvey.decedentAssets.vehicalDetails || [];

        this.hasPendingOrCompleted = valuablePersonalProperties.some((item: any) =>
            (item.soldTransferStatus === 'Transfer' || item.soldTransferStatus === 'transfer' || item.soldTransferStatus === 'Transferred' || item.soldTransferStatus === 'transferred') &&
            (item.assetTransferringStatus === 'salePending' || item.assetTransferringStatus === 'saleComplete')
        ) || ownBusinessDetails.some((item: any) =>
            (item.soldTransferStatus === 'Transfer' || item.soldTransferStatus === 'transfer' || item.soldTransferStatus === 'Transferred' || item.soldTransferStatus === 'transferred') &&
            (item.assetTransferringStatus === 'salePending' || item.assetTransferringStatus === 'saleComplete')
        ) || vehicalDetails.some((item: any) =>
            (item.soldTransferStatus === 'Transfer' || item.soldTransferStatus === 'transfer' || item.soldTransferStatus === 'Transferred' || item.soldTransferStatus === 'transferred') &&
            (item.assetTransferringStatus === 'salePending' || item.assetTransferringStatus === 'saleComplete')
        );

        if (!this.hasPendingOrCompleted) {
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


    getConsentDisplay(value: string): string {
        const consent = this.consentOptions.find(option => option.value === value);
        return consent ? consent.display : value;
    }

    getNoticeHearingDisplay(value: any): string {
        if (value.hasOwnProperty('isCustom') && value.isCustom === false) {
            return value.display;
        } else if (!value.hasOwnProperty('isCustom')) {
            return value.name + " | " + value.relationship;
        }
        return value.name;
    }

    removeConsentForNoticeOfHearing(value: any, index2?: number): void {
        const noticeOfHearingPersons = this.distributionInKindForm.get('noticeOfHearingPersons')?.value || [];
        const index = noticeOfHearingPersons.indexOf(value);
        if (index >= 0) {
            noticeOfHearingPersons.splice(index, 1);
            this.distributionInKindForm.get('noticeOfHearingPersons')?.setValue(noticeOfHearingPersons);
            this.distributionInKindForm.get('noticeOfHearingPersons')?.updateValueAndValidity();
            this.distributionInKindForm.updateValueAndValidity();
        }
    }


    removeConsent(value: string): void {
        const consents = this.distributionInKindForm.get('consents')?.value || [];
        const index = consents.indexOf(value);
        if (index >= 0) {
            consents.splice(index, 1);
            this.distributionInKindForm.get('consents')?.setValue(consents);
        }


    }

    shouldShowDependentCheckboxes(): boolean {
        return this.distributionInKindForm.get('satisfyAllowanceForSupport')?.value;
    }

    shouldShowMonetaryShareFields(): boolean {
        return this.distributionInKindForm.get('consentBySurvivingSpouse')?.value;
    }

    formatCurrency(event: any): void {
        const value = parseFloat(event.target.value.replace(/[^0-9.-]+/g, ''));
        event.target.value = isNaN(value) ? '' : value.toFixed(2);
    }

    onSaveDistribution(): void {
        this.distributionInKindForm.get('remainingSpecificMonetaryShare')?.enable();
        console.log('Distribution saved:', this.distributionInKindForm.value);
        this.distributionInKindForm.get('remainingSpecificMonetaryShare')?.disable();
    }

    addNewTransferee(): void {
        this.showNewTransfereeForm = true;
    }

    preventNonNumericInput(event: KeyboardEvent): void {
        if (event.key && !/[\d.]/.test(event.key)) {
            event.preventDefault();
        }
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

    onVehicleAdd2() {
        this.assetTransferringService.saveOpeningSurvey(SAVE_OPENING_SURVERY, this._sideBaseService.getOpeningSurvey).subscribe({
            next: (response) => {
                if (response.data.updateOpeningSurvey) {
                    this.submitted = false;
                    this.toastService.success('Data Updated successfully', 'Success');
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

    addNewTransfereeForDistribution(matSelect: MatSelect): void {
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

    cancelNewTransfereeForm(): void {
        this.showNewTransfereeForm = false;
        this.newTransfereeForm.reset();
    }

    saveNewTransferee(): void {
        if (this.newTransfereeForm.valid) {
            const newTransferee = this.newTransfereeForm.value;
            newTransferee.relationship = "Others"
            // Add the new transferee to the consents list
            const consents = this.distributionInKindForm.get('noticeOfHearingPersons')?.value || [];
            consents.push(newTransferee);
            this.distributionInKindForm.get('noticeOfHearingPersons')?.setValue(consents);

            const transfereePresent = this.noticeOfHearingPersonsList.filter((x: any) => x.name == newTransferee.name && x.relationship == newTransferee.relationship && x.county == newTransferee.county && x.state == newTransferee.state && x.city == newTransferee.city);

            if (transfereePresent.length == 0) {
                this.noticeOfHearingPersonsList.push(newTransferee);
            }

            newTransferee.name = newTransferee.name;
            this.noticeHearingOptions.push({
                display: `${newTransferee.name} | ${newTransferee.relationship}`,
                value: newTransferee.name,
                isCustom: false
            })
            this.noticeHearingOptions.push(newTransferee);
            // Hide the new transferee form
            this.showNewTransfereeForm = false;
            this.newTransfereeForm.reset();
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

    beneficiarySelectedForDistributionInKind(
        indexOfElement: number,
        value?: any,
        property?: string
    ) {
        const relationship = property?.split('|')[1]?.trim();
        if (relationship) {
            const value2 = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens.filter((x: any) => x.childrenName == value && x.relationship == relationship);
            const value3 = this.noticeOfHearingPersonsList.filter((x: any) => x.name == value && x.relationship == relationship);
            if (value3.length == 0) {
                this.noticeOfHearingPersonsList.push({
                    name: value2[0].childrenName,
                    streetAddress: value2[0].streetAddress1,
                    city: value2[0].city,
                    state: value2[0].state,
                    zip: value2[0].zipCode,
                    county: value2[0].county,
                    relationship: value2[0].relationship
                })
            }
            else {
                const value3Find = this.noticeOfHearingPersonsList.find((x: any) => x.name == value && x.relationship == relationship);
                const value3Index = this.noticeOfHearingPersonsList.indexOf(value3Find);
                this.noticeOfHearingPersonsList.splice(value3Index, 1);
            }
            this.distributionInKindForm.get('noticeOfHearingPersons')?.patchValue(this.noticeOfHearingPersonsList);

        }
    }

    checkIfSurvivingSpousePresent(): boolean {
        const value2 = this._sideBaseService.getOpeningSurvey.decedentHeir.childrens.find((child: any) => child.relationship === 'Surviving Spouse');
        if (value2) {
            return true;
        }
        else {
            return false;
        }
    }

    addSurvivingSpouse() {
        this.beneficiaryDuplicateWithSpouseName = [];
        const isSpousePresent = this.checkIfSurvivingSpousePresent();


        if (this._sideBaseService.getOpeningSurvey.decedentHeir.isMarried) {
            const spouseDetails = this._sideBaseService.getOpeningSurvey.decedentHeir.spouseDetails;
            if (spouseDetails.length > 0 && !spouseDetails[0].isDeceased) {
                if (!isSpousePresent) {

                    this.beneficiaryDuplicateWithSpouseName.push({
                        name: spouseDetails[0].spouseName,
                        relationShip: 'Surviving Spouse',
                        value: 0
                    });
                }
                this.beneficiaryDuplicate.forEach((x: any) => {
                    this.beneficiaryDuplicateWithSpouseName.push({
                        name: x.name,
                        relationShip: x.relationShip,
                        value: this.beneficiaryDuplicateWithSpouseName.length
                    })
                });
            }
            else {
                this.beneficiaryDuplicate.forEach((x: any) => {
                    this.beneficiaryDuplicateWithSpouseName.push({
                        name: x.name,
                        relationShip: x.relationShip,
                        value: this.beneficiaryDuplicateWithSpouseName.length
                    })
                })
            }
        }

        else {
            this.beneficiaryDuplicate.forEach((x: any) => {
                this.beneficiaryDuplicateWithSpouseName.push({
                    name: x.name,
                    relationShip: x.relationShip,
                    value: this.beneficiaryDuplicateWithSpouseName.length
                })
            })
        }
    }

    compareNoticeOfHearingPersons(p1: any, p2: any): boolean {
        if (p1 && p2) {
            if (p1.value != undefined && p2.name != undefined)
                return p1.value === p2.name;
            else if (p1.name != undefined && p2.name != undefined)
                return p1.name === p2.name;
            else if (p1.value != undefined && p2.name != undefined)
                return p1.value === p2.name;
            else if (p1.name != undefined && p2.value != undefined)
                return p1.name === p2.value;
            else if (p1.value != undefined && p2.value != undefined)
                return p1.value === p2.value;
        }
        return false;
    }


    addingValueOfOthers() {
        if (this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview != null) {
            const distributionInKind = this._sideBaseService.getOpeningSurvey.decedentAssets.distributionInKindUserInterview;
            const otherRelationShips = distributionInKind.noticeOfHearingPersons.filter((x: any) => x.relationship === "Others");
            otherRelationShips.forEach((x: any) => {
                this.noticeHearingOptions.push({
                    display: `${x.name} | ${x.relationship}`,
                    value: x.name,
                    isCustom: false
                })
            });
        }
    }

    onStateSelect(event: any) {
        this.newTransfereeForm.get('state')?.setValue(event);
        if (event === 'OH') {
            this.newTransfereeForm.get('county')?.setValue('Franklin'); // Set county to "Franklin" for Ohio
        } else {
            this.newTransfereeForm.get('county')?.setValue(''); // Clear county for other states
        }
    }

    getBenefiaryListForContentOption() {
        this.contentOptionList = [];
        if (this._sideBaseService.getOpeningSurvey.openingClientDetails.didNotLeaveWill && this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens != null) {


            const isSpousePresent = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens.filter((x: any) => x.relationship == 'Surviving Spouse');
            if (isSpousePresent.length == 0) {
                if (this._sideBaseService.getOpeningSurvey.decedentHeir != null && this._sideBaseService.getOpeningSurvey.decedentHeir.spouseDetails.length > 0 && this._sideBaseService.getOpeningSurvey.decedentHeir?.spouseDetails[0]?.spouseName != undefined && !this._sideBaseService.getOpeningSurvey.decedentHeir?.spouseDetails[0]?.isDeceased) {
                    this.contentOptionList.push(this._sideBaseService.getOpeningSurvey.decedentHeir.spouseDetails[0])
                }
            }
            this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens.forEach((propertyName: any) => {
                const isAlreadyPresent = this.contentOptionList.filter(x => x.childrenName != undefined && x.childrenName == propertyName.childrenName);
                if (propertyName.childrenName !== undefined && isAlreadyPresent.length == 0) {
                    if (propertyName.isBenefiaciary === true) {
                        this.contentOptionList.push(propertyName);
                    }
                }
            });
        }
        else {
            if (this._sideBaseService.getOpeningSurvey.decedentHeir !== null && this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens != null) {

                const isSpoursePresent = this._sideBaseService.getOpeningSurvey.decedentHeir.childrens.filter((x: any) => x.relationship == 'Surviving Spouse' && !this._sideBaseService.getOpeningSurvey.decedentHeir?.spouseDetails[0]?.isDeceased);

                if (isSpoursePresent.length == 0 && this._sideBaseService.getOpeningSurvey.decedentHeir != null && this._sideBaseService.getOpeningSurvey.decedentHeir.spouseDetails.length > 0 && this._sideBaseService.getOpeningSurvey.decedentHeir?.spouseDetails[0]?.spouseName != undefined && !this._sideBaseService.getOpeningSurvey.decedentHeir?.spouseDetails[0]?.isDeceased) {
                    this.contentOptionList.push(this._sideBaseService.getOpeningSurvey.decedentHeir.spouseDetails[0])
                }

                this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens.forEach((propertyName: any) => {
                    const isAlreadyPresent = this.contentOptionList.filter(x => x.spouseName != undefined && x.spouseName == propertyName.childrenName);
                    if (isAlreadyPresent.length == 0) {
                        if (propertyName.childrenName !== undefined) {
                            this.contentOptionList.push(propertyName);
                        }
                    }
                });
            }
        }

    }

    fieldToWatchFunction() {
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
                            this.distributionInKindForm.get(mandatoryField)?.clearAsyncValidators();
                            this.distributionInKindForm.get(mandatoryField)?.updateValueAndValidity();
                        });
                    }
                }
                this.updateMandatoryFields();
            });
        });
    }

    getBeneficiaryFromChildren(index: number): any {
        const valueOfBeneficiary = this.beneficiaryDuplicateWithSpouseName[index];
        if (valueOfBeneficiary != null) {
            let selectedValue = this._sideBaseService.getOpeningSurvey.decedentHeir?.childrens.filter((x: any) => x.childrenName == valueOfBeneficiary.name && x.relationship == valueOfBeneficiary.relationShip)
            if (selectedValue.length > 0)
                return selectedValue[0];
            else {
                selectedValue = this.distributeList.filter((x: any) => x.firstName == valueOfBeneficiary.name && x.relationship == valueOfBeneficiary.relationShip)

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
