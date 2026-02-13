import { Component, Inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, FormArray, Validators, AbstractControl } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { DropdownComponent, SearchableDropdownComponent, ToastService } from '@kingprobate/modules/shared/ui';
import { AssetTransferringService } from '../services/asset-transferring.service';
import { SAVE_OPENING_SURVERY } from '../GraphQL/mutation';
import { NumericDirective } from 'src/app/core/directives/numeric.directive';
import { COUNTIES, STATES } from '../matters.constant';
import { NgxMaterialTimepickerModule, NgxMaterialTimepickerComponent } from 'ngx-material-timepicker';
import { DateUtilsService } from 'src/services/date-util.service';

@Component({
    selector: 'app-sold-vehicle',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, NgxMaterialTimepickerModule, MatFormFieldModule, MatInputModule, MatDatepickerModule, MatNativeDateModule, SearchableDropdownComponent, NumericDirective, MatSelectModule, MatIconModule, DropdownComponent],
    templateUrl: './sold-vehicle.component.html',
    styleUrls: ['./sold-vehicle.component.scss'],
})
export class SoldVehicleComponent {
    @ViewChild('timePicker') timePicker!: NgxMaterialTimepickerComponent;
    soldVehicleForm!: FormGroup;
    saleForm!: FormGroup;
    saleForms!: FormArray;
    beneficiaryOptions!: { display: string, value: string }[];
    submitted: boolean = false;
    showSaleForms: boolean = false;
    states = STATES;
    counties = COUNTIES
    contentOptionList: any[];
    constructor(
        public dialogRef: MatDialogRef<SoldVehicleComponent>,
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

            const vehicalDetails = this.data.selectedVehicles.vehicles;

            this.soldVehicleForm = new FormGroup({
                beforeExpirationSale: new FormControl(this.data.openingSurvey.decedentAssets.vehicalUserInterview?.beforeExpirationSale || false),
                spouseConsentToSale: new FormControl(this.data.openingSurvey.decedentAssets.vehicalUserInterview?.spouseConsentToSale || false),
                spouseDoesNotConsentToSale: new FormControl(this.data.openingSurvey.decedentAssets.vehicalUserInterview?.spouseDoesNotConsentToSale || false),
                propertyNotPerishable: new FormControl(this.data.openingSurvey.decedentAssets.vehicalUserInterview?.propertyNotPerishable || false),
                anySpecialAllegation: new FormControl(this.data.openingSurvey.decedentAssets.vehicalUserInterview?.anySpecialAllegation || false),
                specialAllegationText: new FormControl(this.data.openingSurvey.decedentAssets.vehicalUserInterview?.specialAllegationText || ''),
                beneficiaries: new FormControl(this.data.openingSurvey.decedentAssets.vehicalUserInterview?.beneficiaries || [], { validators: [Validators.required] }),
                vehicles: new FormArray(vehicalDetails.map((vehicle: any) => {
                    return new FormGroup({
                        saleMethod: new FormControl(vehicle.soldDistribution?.saleMethod || '', { validators: [Validators.required] }),
                        price: new FormControl(vehicle.soldDistribution?.price || '', { validators: [Validators.required] }),
                        payment: new FormControl(vehicle.soldDistribution?.payment || '', { validators: [Validators.required] }),
                    });
                })),
            });

            this.soldVehicleForm.get('anySpecialAllegation')?.valueChanges.subscribe(value => {
                const specialAllegationTextControl = this.soldVehicleForm.get('specialAllegationText');
                if (value) {
                    specialAllegationTextControl?.setValidators(Validators.required);
                } else {
                    specialAllegationTextControl?.clearValidators();
                }
                specialAllegationTextControl?.updateValueAndValidity();
            });

            this.soldVehicleForm.get('spouseConsentToSale')?.valueChanges.subscribe(value => {
                if (value) {
                    this.soldVehicleForm.get('spouseDoesNotConsentToSale')?.setValue(false);
                }
            });

            this.soldVehicleForm.get('spouseDoesNotConsentToSale')?.valueChanges.subscribe(value => {
                if (value) {
                    this.soldVehicleForm.get('spouseConsentToSale')?.setValue(false);
                }
            });
            this.applySpecialAllegationValidation();
        }

        if (this.data.mode === 'complete') {
            this.saleForms = new FormArray(this.data.selectedVehicles.vehicles.map(() => new FormGroup({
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
        this.soldVehicleForm.get('anySpecialAllegation')?.valueChanges.subscribe(value => {
            const specialAllegationTextControl = this.soldVehicleForm.get('specialAllegationText');
            if (value) {
                specialAllegationTextControl?.setValidators(Validators.required);
            } else {
                specialAllegationTextControl?.clearValidators();
                specialAllegationTextControl?.setValue(''); // Clear the field when unchecked
            }
            specialAllegationTextControl?.updateValueAndValidity();
        });

        // Apply validation on initialization for edit case
        const anySpecialAllegationValue = this.soldVehicleForm.get('anySpecialAllegation')?.value;
        if (anySpecialAllegationValue) {
            this.soldVehicleForm.get('specialAllegationText')?.setValidators(Validators.required);
        } else {
            this.soldVehicleForm.get('specialAllegationText')?.clearValidators();
        }
        this.soldVehicleForm.get('specialAllegationText')?.updateValueAndValidity();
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
        const vehicles = this.soldVehicleForm.get('vehicles') as FormArray;
        const vehicle = vehicles.at(index) as FormGroup;
        vehicle.get('saleMethod')?.setValue(event);
    }

    selectedPayment(event: any, index: number) {
        const vehicles = this.soldVehicleForm.get('vehicles') as FormArray;
        const vehicle = vehicles.at(index) as FormGroup;
        vehicle.get('payment')?.setValue(event);
    }

    selectedPrice(event: any, index: number) {
        const vehicles = this.soldVehicleForm.get('vehicles') as FormArray;
        const vehicle = vehicles.at(index) as FormGroup;
        vehicle.get('price')?.setValue(event);
    }

    onSubmit() {
        if (this.soldVehicleForm.invalid) {
            this.toastService.error('Please fill out all required fields before submitting. Thank you!', 'Error');
        }
        this.submitted = true;
        const vehicalUserInterview = {
            anySpecialAllegation: this.soldVehicleForm.value.anySpecialAllegation,
            beforeExpirationSale: this.soldVehicleForm.value.beforeExpirationSale,
            beneficiaries: this.soldVehicleForm.value.beneficiaries,
            propertyNotPerishable: this.soldVehicleForm.value.propertyNotPerishable,
            specialAllegationText: this.soldVehicleForm.value.specialAllegationText.trim(),
            spouseConsentToSale: this.soldVehicleForm.value.spouseConsentToSale,
            spouseDoesNotConsentToSale: this.soldVehicleForm.value.spouseDoesNotConsentToSale,
        };
        const vehicalDetails = this.data.openingSurvey.decedentAssets.vehicalDetails.map((vehicle: any) => {
            const updatedVehicle = this.data.selectedVehicles.vehicles.find((v: any, index: number) => {
                return v.id === vehicle.id && v.make === vehicle.make && v.id == vehicle.id && v.titleNo == vehicle.titleNo && v.type == vehicle.type && this.soldVehicleForm.value.vehicles[index];
            });
            if (updatedVehicle) {
                const { isSelected, ...rest } = vehicle;
                const formVehicle = this.soldVehicleForm.value.vehicles.find((v: any, index: number) => {
                    return this.data.selectedVehicles.vehicles[index].id === vehicle.id;
                });
                return {
                    ...rest,
                    soldDistribution: {
                        saleMethod: formVehicle.saleMethod,
                        price: formVehicle.price,
                        payment: formVehicle.payment,
                    },
                    assetTransferringStatus: 'salePending',
                    soldTransferStatus: 'sold',
                };
            }
            return vehicle;
        });

        const { vehicalUserInterview: _, vehicalDetails: __, ...decedentAssets } = this.data.openingSurvey.decedentAssets;
        const { decedentAssets: ___, ...openingSurvey } = this.data.openingSurvey;

        const payload = {
            decedentAssets: {
                vehicalUserInterview,
                vehicalDetails: vehicalDetails.map(({ isSelected, ...rest }: any) => rest),
                ...decedentAssets
            },
            ...openingSurvey
        };
        this.onVehicleAdd(payload);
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
        const vehicalDetails = this.data.openingSurvey.decedentAssets.vehicalDetails.map((vehicle: any) => {
            const updatedVehicle = this.data.selectedVehicles.vehicles.find((v: any) => v.id === vehicle.id);
            if (updatedVehicle) {
                const { isSelected, vehicalUserInterview, ...rest } = vehicle;
                return {
                    ...rest,
                    vehicalUserInterview,
                };
            }
            return vehicle;
        });

        const { vehicalUserInterview: _, vehicalDetails: __, propertySaleLocations: ___, ...decedentAssets } = this.data.openingSurvey.decedentAssets;
        const { decedentAssets: ____, ...openingSurvey } = this.data.openingSurvey;

        const payload = {
            decedentAssets: {
                vehicalUserInterview,
                vehicalDetails: vehicalDetails.map(({ isSelected, ...rest }: any) => rest),
                propertySaleLocations,
                ...decedentAssets,
            },
            ...openingSurvey
        };

        this.onVehicleAdd(payload);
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
        }
        const vehicalDetails = this.data.openingSurvey.decedentAssets.vehicalDetails.map((vehicle: any) => {
            const updatedVehicleIndex = this.data.selectedVehicles.vehicles.findIndex((v: any) => v.id === vehicle.id);
            if (updatedVehicleIndex !== -1) {
                const { isSelected, vehicalUserInterview, ...rest } = vehicle;
                const saleForm = saleFormsValue[updatedVehicleIndex];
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
                    soldTransferStatus: 'sold',
                };
            }
            return vehicle;
        });
        const vehicalUserInterview = this.data.openingSurvey.decedentAssets.vehicalUserInterview;
        const { vehicalUserInterview: _, vehicalDetails: __, propertySaleLocations: ___, ...decedentAssets } = this.data.openingSurvey.decedentAssets;
        const { decedentAssets: ____, ...openingSurvey } = this.data.openingSurvey;

        const payload = {
            decedentAssets: {
                vehicalUserInterview,
                vehicalDetails: vehicalDetails.map(({ isSelected, ...rest }: any) => rest),
                propertySaleLocations,
                ...decedentAssets,
            },
            ...openingSurvey
        };

        this.onVehicleAdd(payload, true);
    }

    onBack() {
        if (this.showSaleForms) {
            this.showSaleForms = false;
        } else {
            this.onCancel();
        }
    }

    deselectItem(item: string) {
        const beneficiaries = this.soldVehicleForm.get('beneficiaries')?.value as string[];
        this.soldVehicleForm.get('beneficiaries')?.setValue(beneficiaries.filter(b => b !== item));
    }

    onCheckboxChange(changedControl: string, otherControl: string): void {
        const changedControlValue = this.soldVehicleForm.get(changedControl)?.value;
        if (changedControlValue) {
            this.soldVehicleForm.get(otherControl)?.setValue(false);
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

    onVehicleAdd(payload: any, showSuccessScreen: boolean = false) {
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
        const vehicalDetails = this.data.openingSurvey.decedentAssets.vehicalDetails.map((vehicle: any) => {
            const selectedVehicle = this.data.selectedVehicles.vehicles.find((v: any) => v.id === vehicle.id);
            if (selectedVehicle) {
                const { isSelected, ...rest } = vehicle;
                return {
                    ...rest,
                    soldDistribution: null,
                    assetTransferringStatus: null,
                    soldTransferStatus: null,
                    vehicleAssetTransferring: null,
                };
            }
            return vehicle;
        });
        const ownBusinessDetails = this.data.openingSurvey.decedentAssets.ownBusinessDetails || [];
        const valuablePersonalProperties = this.data.openingSurvey.decedentAssets.valuablePersonalProperties || [];

        const hasPendingOrCompleted = vehicalDetails.some((item: any) => 
            (item.assetTransferringStatus === 'salePending' || item.assetTransferringStatus === 'saleComplete') &&
            (item.soldTransferStatus === 'sold' || item.soldTransferStatus === 'Sold')
        ) || ownBusinessDetails.some((item: any) => 
            (item.assetTransferringStatus === 'salePending' || item.assetTransferringStatus === 'saleComplete') &&
            (item.soldTransferStatus === 'sold' || item.soldTransferStatus === 'Sold')
        ) || valuablePersonalProperties.some((item: any) => 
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

        const { vehicalUserInterview: _, vehicalDetails: __, ...decedentAssets } = this.data.openingSurvey.decedentAssets;
        const { decedentAssets: ____, ...openingSurvey } = this.data.openingSurvey;

        const payload = {
            decedentAssets: {
                vehicalUserInterview,
                vehicalDetails: vehicalDetails.map(({ isSelected, ...rest }: any) => rest),
                ...decedentAssets
            },
            ...openingSurvey
        };
        this.onVehicleAdd(payload);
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

    restrictInput(event: KeyboardEvent) {
        const regex = /^[0-9.]$/;
        if (!regex.test(event.key)) {
            event.preventDefault();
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

}