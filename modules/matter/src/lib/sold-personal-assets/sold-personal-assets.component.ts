import { Component, Inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, FormArray, Validators, AbstractControl } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { DropdownComponent, SearchableDropdownComponent, ToastService } from '@kingprobate/modules/shared/ui';
import { AssetTransferringService } from '../services/asset-transferring.service';
import { SAVE_OPENING_SURVERY } from '../GraphQL/mutation';
import { NumericDirective } from 'src/app/core/directives/numeric.directive';
import { COUNTIES, STATES } from '../matters.constant';
import { NgxMaterialTimepickerComponent, NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import { DateUtilsService } from 'src/services/date-util.service';

@Component({
    selector: 'app-sold-personal-assets',
    standalone: true,
    imports: [CommonModule, MatInputModule, MatDatepickerModule, MatNativeDateModule, ReactiveFormsModule, NgxMaterialTimepickerModule, MatFormFieldModule, SearchableDropdownComponent, NumericDirective, MatSelectModule, MatIconModule, DropdownComponent],
    templateUrl: './sold-personal-assets.component.html',
    styleUrls: ['./sold-personal-assets.component.scss'],
})
export class SoldPersonalAssetsComponent {
    @ViewChild('timePicker') timePicker!: NgxMaterialTimepickerComponent;
    soldPersonalAssetForm!: FormGroup;
    saleForm!: FormGroup;
    saleForms!: FormArray;
    beneficiaryOptions!: { display: string, value: string }[];
    submitted: boolean = false;
    showSaleForms: boolean = false;
    states = STATES;
    counties = COUNTIES;
    contentOptionList: any[];
    constructor(
        public dialogRef: MatDialogRef<SoldPersonalAssetsComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private assetTransferringService: AssetTransferringService,
        private toastService: ToastService,
        private _dateUtils: DateUtilsService
    ) {
        this.contentOptionList = [];
        this.getBenefiaryListForContentOption();
        this.beneficiaryOptions = [];
        if (!this.data.mode) {
            this.beneficiaryOptions = this.contentOptionList.map((child: any) => ({
                display: `${child.childrenName} | ${child.relationship}`,
                value: child.childrenName
            }));

            // Check if "Surviving Spouse" exists in beneficiaryOptions
            const hasSurvivingSpouse = this.beneficiaryOptions.some(option => option.display.includes('Surviving Spouse'));

            // If not, add spouseDetails to beneficiaryOptions only if isDeceased !== true
            if (!hasSurvivingSpouse && this.data.openingSurvey.decedentHeir.spouseDetails.length > 0 && !this.data.openingSurvey.decedentHeir.spouseDetails[0]?.isDeceased) {
                this.beneficiaryOptions.push({
                    display: `${this.data.openingSurvey.decedentHeir.spouseDetails[0].spouseName} | Surviving Spouse`,
                    value: this.data.openingSurvey.decedentHeir.spouseDetails[0].spouseName
                });
            }

            const personalPropertyDetails = this.data.selectedPersonalAssets.personalProperty;

            this.soldPersonalAssetForm = new FormGroup({
                beforeExpirationSale: new FormControl(this.data.openingSurvey.decedentAssets.vehicalUserInterview?.beforeExpirationSale || false),
                spouseConsentToSale: new FormControl(this.data.openingSurvey.decedentAssets.vehicalUserInterview?.spouseConsentToSale || false),
                spouseDoesNotConsentToSale: new FormControl(this.data.openingSurvey.decedentAssets.vehicalUserInterview?.spouseDoesNotConsentToSale || false),
                propertyNotPerishable: new FormControl(this.data.openingSurvey.decedentAssets.vehicalUserInterview?.propertyNotPerishable || false),
                anySpecialAllegation: new FormControl(this.data.openingSurvey.decedentAssets.vehicalUserInterview?.anySpecialAllegation || false),
                specialAllegationText: new FormControl(this.data.openingSurvey.decedentAssets.vehicalUserInterview?.specialAllegationText || ''),
                beneficiaries: new FormControl(this.data.openingSurvey.decedentAssets.vehicalUserInterview?.beneficiaries || [], { validators: [Validators.required] }),
                personalProperty: new FormArray(personalPropertyDetails.map((property: any) => {
                    return new FormGroup({
                        saleMethod: new FormControl(property.soldDistribution?.saleMethod || '', { validators: [Validators.required] }),
                        price: new FormControl(property.soldDistribution?.price || '', { validators: [Validators.required] }),
                        payment: new FormControl(property.soldDistribution?.payment || '', { validators: [Validators.required] }),
                    });
                })),
            });

            this.soldPersonalAssetForm.get('anySpecialAllegation')?.valueChanges.subscribe(value => {
                const specialAllegationTextControl = this.soldPersonalAssetForm.get('specialAllegationText');
                if (value) {
                    specialAllegationTextControl?.setValidators(Validators.required);
                } else {
                    specialAllegationTextControl?.clearValidators();
                }
                specialAllegationTextControl?.updateValueAndValidity();
            });

            this.soldPersonalAssetForm.get('spouseConsentToSale')?.valueChanges.subscribe(value => {
                if (value) {
                    this.soldPersonalAssetForm.get('spouseDoesNotConsentToSale')?.setValue(false);
                }
            });

            this.soldPersonalAssetForm.get('spouseDoesNotConsentToSale')?.valueChanges.subscribe(value => {
                if (value) {
                    this.soldPersonalAssetForm.get('spouseConsentToSale')?.setValue(false);
                }
            });
            this.applySpecialAllegationValidation();
        }

        if (this.data.mode === 'complete') {
            this.saleForms = new FormArray(this.data.selectedPersonalAssets.personalProperty.map(() => new FormGroup({
                soldAsDescribed: new FormControl(false),
                date: new FormControl({ value: '', disabled: true }, Validators.required),
                time: new FormControl({ value: '', disabled: true }, Validators.required),
                name: new FormControl({ value: '', disabled: false }, Validators.required),
                value: new FormControl({ value: '', disabled: false }, Validators.required),
            })));

            const propertySaleLocations = this.data.openingSurvey.decedentAssets.propertySaleLocations || [];
            const saleLocationsArray = propertySaleLocations.length > 0 ? propertySaleLocations.map((location: any) => this.createPropertySaleFormGroup(location)) : [this.createPropertySaleFormGroup({})];

            this.saleForm = new FormGroup({
                propertySaleLocations: new FormArray(saleLocationsArray),
            });

            this.saleForm.valueChanges.subscribe(() => {
                this.saleForms.controls.forEach((control: AbstractControl) => {
                    const formGroup = control as FormGroup;
                    if (formGroup.get('soldAsDescribed')?.value && !this.hasValidDate()) {
                        formGroup.get('soldAsDescribed')?.setValue(false, { emitEvent: false });
                    }
                });
            });

            this.propertySaleLocations.controls.forEach((control: AbstractControl) => {
                control.get('date')?.valueChanges.subscribe(() => {
                    this.checkAndResetSaleForms();
                    this.saleForms.controls.forEach((saleControl: AbstractControl) => {
                        saleControl.get('soldAsDescribed')?.setValue(false, { emitEvent: false });
                    });
                    this.saleForms.reset();
                });
            });
        }
    }

    private createPropertySaleFormGroup(location: any): FormGroup {
        return new FormGroup({
            date: new FormControl(location.authorizedPropertySoldDate || '', Validators.required),
            time: new FormControl(location.authorizedPropertySoldTime || '', Validators.required),
            streetAddress: new FormControl(location.saleStreetAddress || '', Validators.required),
            state: new FormControl(location.saleState || 'OH', Validators.required),
            county: new FormControl(
                location.saleCounty
                    ? location.saleCounty
                    : (location.saleState && location.saleState !== 'OH' ? '' : 'Franklin'),
            ),
            city: new FormControl(location.saleCity || '', Validators.required),
            zipCode: new FormControl(location.saleZipCode || '', [Validators.minLength(5)]),
        });
    }

    private applySpecialAllegationValidation() {
        this.soldPersonalAssetForm.get('anySpecialAllegation')?.valueChanges.subscribe(value => {
            const specialAllegationTextControl = this.soldPersonalAssetForm.get('specialAllegationText');
            if (value) {
                specialAllegationTextControl?.setValidators(Validators.required);
            } else {
                specialAllegationTextControl?.clearValidators();
                specialAllegationTextControl?.setValue(''); // Clear the field when unchecked
            }
            specialAllegationTextControl?.updateValueAndValidity();
        });

        // Apply validation on initialization for edit case
        const anySpecialAllegationValue = this.soldPersonalAssetForm.get('anySpecialAllegation')?.value;
        if (anySpecialAllegationValue) {
            this.soldPersonalAssetForm.get('specialAllegationText')?.setValidators(Validators.required);
        } else {
            this.soldPersonalAssetForm.get('specialAllegationText')?.clearValidators();
        }
        this.soldPersonalAssetForm.get('specialAllegationText')?.updateValueAndValidity();
    }

    get propertySaleLocations(): FormArray {
        return this.saleForm.get('propertySaleLocations') as FormArray;
    }

    addNewPropertySaleLocation() {
        this.propertySaleLocations.push(this.createPropertySaleFormGroup({}));
    }

    // Method to remove a property sale location
    removePropertySaleLocation(index: number) {
        this.propertySaleLocations.removeAt(index);
    }

    onStateSelect(event: any, index: number) {
        const propertySaleLocations = this.saleForm.get('propertySaleLocations') as FormArray;
        const saleLocation = propertySaleLocations.at(index) as FormGroup;

        saleLocation.get('state')?.patchValue(event);

        if (event === 'OH') {
            saleLocation.get('county')?.setValue('Franklin'); // Set county to "Franklin" for Ohio
        } else {
            saleLocation.get('county')?.setValue(''); // Clear county for other states
        }
    }

    onCountySelect(event: any, index: number) {
        const propertySaleLocations = this.saleForm.get('propertySaleLocations') as FormArray;
        const saleLocation = propertySaleLocations.at(index) as FormGroup;
        saleLocation.get('county')?.patchValue(event);
    }

    onCancel(showToaster?: boolean) {
        if (showToaster || this.data.mode === 'success') {
            this.toastService.success('The Form is Being Completed.', 'Success');
            this.dialogRef.close({ added: true });
            return;
        }
        this.dialogRef.close({ close: true });
    }

    selectedSaleMethod(event: any, index: number) {
        const personalProperty = this.soldPersonalAssetForm.get('personalProperty') as FormArray;
        const property = personalProperty.at(index) as FormGroup;
        property.get('saleMethod')?.setValue(event);
    }

    selectedPayment(event: any, index: number) {
        const personalProperty = this.soldPersonalAssetForm.get('personalProperty') as FormArray;
        const property = personalProperty.at(index) as FormGroup;
        property.get('payment')?.setValue(event);
    }

    selectedPrice(event: any, index: number) {
        const personalProperty = this.soldPersonalAssetForm.get('personalProperty') as FormArray;
        const property = personalProperty.at(index) as FormGroup;
        property.get('price')?.setValue(event);
    }

    onSubmit() {
        if (this.soldPersonalAssetForm.invalid) {
            this.toastService.error('Please fill out all required fields before submitting. Thank you!', 'Error');
        }
        this.submitted = true;
        const vehicalUserInterview = {
            anySpecialAllegation: this.soldPersonalAssetForm.value.anySpecialAllegation,
            beforeExpirationSale: this.soldPersonalAssetForm.value.beforeExpirationSale,
            beneficiaries: this.soldPersonalAssetForm.value.beneficiaries,
            propertyNotPerishable: this.soldPersonalAssetForm.value.propertyNotPerishable,
            specialAllegationText: this.soldPersonalAssetForm.value.specialAllegationText.trim(),
            spouseConsentToSale: this.soldPersonalAssetForm.value.spouseConsentToSale,
            spouseDoesNotConsentToSale: this.soldPersonalAssetForm.value.spouseDoesNotConsentToSale,
        };
        const personalPropertyDetails = this.data.openingSurvey.decedentAssets.valuablePersonalProperties.map((property: any) => {
            const updatedProperty = this.data.selectedPersonalAssets.personalProperty.find((p: any, index: number) => {
                return p.id === property.id && this.soldPersonalAssetForm.value.personalProperty[index];
            });
            if (updatedProperty) {
                const { isSelected, ...rest } = property;
                const formProperty = this.soldPersonalAssetForm.value.personalProperty.find((p: any, index: number) => {
                    return this.data.selectedPersonalAssets.personalProperty[index].id === property.id;
                });
                return {
                    ...rest,
                    soldDistribution: {
                        saleMethod: formProperty.saleMethod,
                        price: formProperty.price,
                        payment: formProperty.payment,
                    },
                    assetTransferringStatus: 'salePending',
                    soldTransferStatus: 'sold'
                };
            }
            return property;
        });

        const { vehicalUserInterview: _, valuablePersonalProperties: __, ...decedentAssets } = this.data.openingSurvey.decedentAssets;
        const { decedentAssets: ___, ...openingSurvey } = this.data.openingSurvey;

        const payload = {
            decedentAssets: {
                vehicalUserInterview,
                valuablePersonalProperties: personalPropertyDetails.map(({ isSelected, ...rest }: any) => rest),
                ...decedentAssets
            },
            ...openingSurvey
        };
        this.onPropertyAdd(payload);
    }

    onSaveAndClose() {
        const propertySaleLocations = this.saleForm.value.propertySaleLocations.map((location: any) => {
            const date = this._dateUtils.formatDateForStorage(location.date);
            return {
                authorizedPropertySoldDate: date,
                authorizedPropertySoldTime: location.time,
                saleStreetAddress: location.streetAddress,
                saleCity: location.city,
                saleCounty: location.county,
                saleState: location.state,
                saleZipCode: location.zipCode,
            };
        });
        const vehicalUserInterview = this.data.openingSurvey.decedentAssets.vehicalUserInterview;
        const personalPropertyDetails = this.data.openingSurvey.decedentAssets.valuablePersonalProperties.map((property: any) => {
            const updatedProperty = this.data.selectedPersonalAssets.personalProperty.find((p: any) => p.id === property.id);
            if (updatedProperty) {
                const { isSelected, vehicalUserInterview, ...rest } = property;
                return {
                    ...rest,
                    vehicalUserInterview
                };
            }
            return property;
        });

        const { vehicalUserInterview: _, valuablePersonalProperties: __, propertySaleLocations: ___, ...decedentAssets } = this.data.openingSurvey.decedentAssets;
        const { decedentAssets: ____, ...openingSurvey } = this.data.openingSurvey;

        const payload = {
            decedentAssets: {
                vehicalUserInterview,
                valuablePersonalProperties: personalPropertyDetails.map(({ isSelected, ...rest }: any) => rest),
                propertySaleLocations,
                ...decedentAssets
            },
            ...openingSurvey
        };

        this.onPropertyAdd(payload);
    }

    onSaveAndContinue() {
        this.showSaleForms = true;
        this.saleForms.reset();
    }

    onSaveSaleForms() {
        if (this.saleForms.invalid) {
            this.toastService.error('Please fill out all required fields before submitting. Thank you!', 'Error');
            return;
        }

        const saleFormsValue = this.saleForms.value;
        let propertySaleLocations: any = null;

        if (this.saleForm) {
            propertySaleLocations = this.saleForm.value.propertySaleLocations.map((location: any) => {
                const date = this._dateUtils.formatDateForStorage(location.date)
                return {
                    authorizedPropertySoldDate: date,
                    authorizedPropertySoldTime: location.time,
                    saleStreetAddress: location.streetAddress,
                    saleCity: location.city,
                    saleCounty: location.county,
                    saleState: location.state,
                    saleZipCode: location.zipCode,
                };
            });
        }

        const personalPropertyDetails = this.data.openingSurvey.decedentAssets.valuablePersonalProperties.map((property: any) => {
            const updatedPropertyIndex = this.data.selectedPersonalAssets.personalProperty.findIndex((p: any) => p.id === property.id);
            if (updatedPropertyIndex !== -1) {
                const { isSelected, vehicalUserInterview, ...rest } = property;
                const saleForm = saleFormsValue[updatedPropertyIndex];
                return {
                    ...rest,
                    vehicalUserInterview,
                    salePending: {
                        isDescribedInNoticeOfSale: saleForm.soldAsDescribed,
                        purchaseValue: saleForm.soldAsDescribed ? null : saleForm.value,
                        purchaserName: saleForm.soldAsDescribed ? null : saleForm.name,
                        soldDateAs92Form: saleForm.soldAsDescribed ? this._dateUtils.formatDateForStorage(saleForm.date) : null,
                        soldTimeAs92Form: saleForm.soldAsDescribed ? saleForm.time : null,
                    },
                    assetTransferringStatus: 'saleComplete',
                    soldTransferStatus: 'sold'
                };
            }
            return property;
        });
        const vehicalUserInterview = this.data.openingSurvey.decedentAssets.vehicalUserInterview;
        const { vehicalUserInterview: _, valuablePersonalProperties: __, propertySaleLocations: ___, ...decedentAssets } = this.data.openingSurvey.decedentAssets;
        const { decedentAssets: ____, ...openingSurvey } = this.data.openingSurvey;

        const payload = {
            decedentAssets: {
                vehicalUserInterview,
                valuablePersonalProperties: personalPropertyDetails.map(({ isSelected, ...rest }: any) => rest),
                propertySaleLocations,
                ...decedentAssets
            },
            ...openingSurvey
        };

        this.onPropertyAdd(payload, true);
    }

    onBack() {
        if (this.showSaleForms) {
            this.showSaleForms = false;
        } else {
            this.onCancel();
        }
    }

    deselectItem(item: string) {
        const beneficiaries = this.soldPersonalAssetForm.get('beneficiaries')?.value as string[];
        this.soldPersonalAssetForm.get('beneficiaries')?.setValue(beneficiaries.filter(b => b !== item));
    }

    onCheckboxChange(changedControl: string, otherControl: string): void {
        const changedControlValue = this.soldPersonalAssetForm.get(changedControl)?.value;
        if (changedControlValue) {
            this.soldPersonalAssetForm.get(otherControl)?.setValue(false);
        }
    }

    getBeneficiaryDisplay(value: string): string {
        const option = this.beneficiaryOptions.find(option => option.value === value);
        return option ? option.display : value;
    }

    getSaleFormGroup(index: number): FormGroup {
        return this.saleForms.at(index) as FormGroup;
    }

    formatSerialNo(serialNo: string): string {
        return serialNo.slice(-5);
    }

    formatValue(index: number) {
        const control = this.saleForms.at(index).get('value');
        if (control) {
            const value = parseFloat(control.value.replace(/,/g, ''));
            if (!isNaN(value)) {
                control.setValue(value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
            }
        }
    }

    onPropertyAdd(payload: any, showSuccessScreen: boolean = false) {
        this.assetTransferringService.saveOpeningSurvey(SAVE_OPENING_SURVERY, payload).subscribe({
            next: (response) => {
                if (response.data.updateOpeningSurvey) {
                    this.submitted = false;
                    if (showSuccessScreen) {
                        this.data.mode = 'success';
                        return
                    }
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
        const personalPropertyDetails = this.data.openingSurvey.decedentAssets.valuablePersonalProperties.map((property: any) => {
            const selectedProperty = this.data.selectedPersonalAssets.personalProperty.find((p: any) => p.id === property.id);
            if (selectedProperty) {
                const { isSelected, ...rest } = property;
                return {
                    ...rest,
                    soldDistribution: null,
                    assetTransferringStatus: null,
                    soldTransferStatus: null
                };
            }
            return property;
        });

        const ownBusinessDetails = this.data.openingSurvey.decedentAssets.ownBusinessDetails || [];
        const vehicalDetails = this.data.openingSurvey.decedentAssets.vehicalDetails || [];

        const hasPendingOrCompleted = vehicalDetails.some((item: any) =>
            (item.assetTransferringStatus === 'salePending' || item.assetTransferringStatus === 'saleComplete') &&
            (item.soldTransferStatus === 'sold' || item.soldTransferStatus === 'Sold')
        ) || ownBusinessDetails.some((item: any) =>
            (item.assetTransferringStatus === 'salePending' || item.assetTransferringStatus === 'saleComplete') &&
            (item.soldTransferStatus === 'sold' || item.soldTransferStatus === 'Sold')
        ) || personalPropertyDetails.some((item: any) =>
            (item.assetTransferringStatus === 'salePending' || item.assetTransferringStatus === 'saleComplete') &&
            (item.soldTransferStatus === 'sold' || item.soldTransferStatus === 'Sold')
        );

        const vehicalUserInterview = hasPendingOrCompleted ? this.data.openingSurvey.decedentAssets.vehicalUserInterview : {
            anySpecialAllegation: false,
            beforeExpirationSale: false,
            beneficiaries: [],
            propertyNotPerishable: false,
            specialAllegationText: '',
            spouseConsentToSale: false,
            spouseDoesNotConsentToSale: false,
        };

        const { vehicalUserInterview: _, valuablePersonalProperties: __, ...decedentAssets } = this.data.openingSurvey.decedentAssets;
        const { decedentAssets: ___, ...openingSurvey } = this.data.openingSurvey;

        const payload = {
            decedentAssets: {
                vehicalUserInterview,
                valuablePersonalProperties: personalPropertyDetails.map(({ isSelected, ...rest }: any) => rest),
                ...decedentAssets
            },
            ...openingSurvey
        };
        this.onPropertyAdd(payload);
    }

    hasValidDate(): boolean {
        return this.saleForm.value.propertySaleLocations.some((location: any) => location.date);
    }

    onSoldAsDescribedChange(event: Event, index: number) {
        const checkbox = event.target as HTMLInputElement;
        const formGroup = this.getSaleFormGroup(index);
        if (checkbox.checked && !this.hasValidDate()) {
            checkbox.checked = false;
            this.toastService.error('Please select a valid date in the sale form before checking this box.', 'Error');
            formGroup.get('date')?.setValue('');
            formGroup.get('time')?.setValue('');
            formGroup.get('date')?.disable();
            formGroup.get('time')?.disable();
            formGroup.get('name')?.enable();
            formGroup.get('value')?.enable();
        } else if (checkbox.checked) {
            formGroup.get('date')?.enable();
            formGroup.get('time')?.enable();
            formGroup.get('name')?.setValue('');
            formGroup.get('name')?.disable();
            formGroup.get('value')?.setValue('');
            formGroup.get('value')?.disable();
        } else {
            formGroup.get('date')?.setValue('');
            formGroup.get('time')?.setValue('');
            formGroup.get('date')?.disable();
            formGroup.get('time')?.disable();
            formGroup.get('name')?.enable();
            formGroup.get('value')?.enable();
        }
    }

    // Add this method to check if the date exists in propertySaleLocations
    checkAndResetSaleForms() {
        const dates = this.propertySaleLocations.controls.map(control => control.get('date')?.value);
        const hasValidDate = dates.some(date => date);
        if (!hasValidDate) {
            this.saleForms.controls.forEach((control: AbstractControl) => {
                const formGroup = control as FormGroup;
                formGroup.get('soldAsDescribed')?.setValue(false, { emitEvent: false });
                formGroup.get('date')?.setValue('');
                formGroup.get('time')?.setValue('');
                formGroup.get('date')?.disable();
                formGroup.get('time')?.disable();
                formGroup.get('name')?.enable();
                formGroup.get('value')?.enable();
            });
        }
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

                const isSpoursePresent = this.data.openingSurvey.decedentHeir.childrens.filter((x: any) => x.relationship == 'Surviving Spouse' && !this.data.openingSurvey.decedentHeir.childrens.spouseDetails[0]?.isDeceased);

                if (isSpoursePresent.length == 0 && this.data.openingSurvey.decedentHeir != null && this.data.openingSurvey.decedentHeir.spouseDetails.length > 0 && this.data.openingSurvey.decedentHeir.childrens.spouseDetails[0]?.spouseName != undefined && !this.data.openingSurvey.decedentHeir.childrens.spouseDetails[0]?.isDeceased) {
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

    restrictInput(event: KeyboardEvent) {
        const regex = /^[0-9.]$/;
        if (!regex.test(event.key)) {
            event.preventDefault();
        }
    }

}