import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, FormGroup, FormArray, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { ToastService } from '@kingprobate/modules/shared/ui';
import { SAVE_OPENING_SURVERY } from '../GraphQL/mutation';
import { AssetTransferringService } from '../services/asset-transferring.service';
import { DropdownComponent, SearchableDropdownComponent } from '@kingprobate/modules/shared/ui';
import { COUNTIES, STATES } from '../matters.constant';
import { NumericDirective } from 'src/app/core/directives/numeric.directive';
import { MatRadioModule } from '@angular/material/radio';
import { DateUtilsService } from 'src/services/date-util.service';

@Component({
  selector: 'app-transfer-real-asset',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatRadioModule, MatFormFieldModule, NumericDirective, MatInputModule, MatDatepickerModule, MatNativeDateModule, MatSelectModule, DropdownComponent, SearchableDropdownComponent],
  templateUrl: './transfer-real-asset.component.html',
  styleUrls: ['./transfer-real-asset.component.scss'],
})
export class TransferRealAssetComponent implements OnInit {
  transferRealAssetForm: FormGroup;
  assetDistributionForm: FormGroup;
  beneficiaryOptions!: { display: string, value: string, disabled?: boolean, isCustom?: boolean }[];
  filteredBeneficiaryOptions!: { display: string, value: string, disabled?: boolean, isCustom?: boolean }[];
  filteredBeneficiaryOptionsPerAsset: { [key: number]: { display: string, value: string, disabled?: boolean, isCustom?: boolean }[] } = {};
  showNewTransfereeForm = false;
  newTransfereeForm: FormGroup;
  currentTransfereeIndex: { distributionIndex: number, transfereeIndex: number } | null = null;
  showBackdrop = false;
  percentageError: boolean = false;
  submitted = false;
  states = STATES;
  counties = COUNTIES;
  previousSelected: { [assetIndex: number]: { [transfereeIndex: number]: string } } = {}; // Update this line
  showAssetDistributionForm = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<TransferRealAssetComponent>,
    private fb: FormBuilder,
    private toastService: ToastService,
    private assetTransferringService: AssetTransferringService,
    private _dateUtils: DateUtilsService
  ) {
    this.transferRealAssetForm = this.fb.group({
      realProperties: this.fb.array([])
    });

    this.assetDistributionForm = this.fb.group({
      distributions: this.fb.array([])
    });

    this.newTransfereeForm = this.fb.group({
      name: [null, Validators.required],
      streetAddress: [null, Validators.required],
      county: ['Franklin'],
      city: [null, Validators.required],
      state: ['OH', Validators.required],
      relationship: ['Others', Validators.required],
      zipCode: [null, Validators.required]
    });

    // Trigger form validation after setting default values
    this.newTransfereeForm.get('state')?.setValue('OH');
    this.newTransfereeForm.get('county')?.setValue('Franklin');
    this.newTransfereeForm.get('relationship')?.setValue('Others');
    this.newTransfereeForm.updateValueAndValidity();
    this.beneficiaryOptions = this.data.openingSurvey.openingClientDetails.didNotLeaveWill
      ? this.data.openingSurvey.decedentHeir.childrens
          .filter((child: any) => child.isBenefiaciary)
          .map((child: any) => ({
            display: `${child.childrenName} | ${child.relationship}`,
            value: child.childrenName,
            isCustom: false,
            disabled: false
          }))
      : this.data.openingSurvey.decedentHeir.childrens.map((child: any) => ({
          display: `${child.childrenName} | ${child.relationship}`,
          value: child.childrenName,
          isCustom: false,
          disabled: false
        }));
    this.filteredBeneficiaryOptions = this.beneficiaryOptions;
  }

  ngOnInit(): void {
    this.initializeForms();
  }

  initializeForms(): void {
    if (this.data.selectedRealAssets && this.data.selectedRealAssets.realProperty.length > 0) {
      this.initializeRealProperties();
    } else {
      this.addRealPropertyForm();
      this.addDistributionForm([]);
    }
  }

  initializeRealProperties(): void {
    this.data.selectedRealAssets.realProperty.forEach((property: any, index: number) => {
      this.addRealPropertyForm(property.realEstateTransfer);
      this.addDistributionForm(property.transferees);
      if (this.data.mode !== 'edit') {
        this.filteredBeneficiaryOptionsPerAsset[index] = [...this.beneficiaryOptions];
      } else {
        const customTransferees = property.transferees.filter((transferee: any) => 
          !this.beneficiaryOptions.some(option => option.value === transferee.name)
        ).map((transferee: any) => ({
          display: transferee.name,
          value: transferee.name,
          isCustom: true,
          disabled: false
        }));

        this.filteredBeneficiaryOptionsPerAsset[index] = [
          ...this.beneficiaryOptions.map(option => ({
            ...option,
            disabled: property.transferees.some((transferee: any) => transferee.name === option.value)
          })),
          ...customTransferees
        ];
      }
      this.onInterestInMentionHouseChange(index); // Ensure validations for interest in mention house
      this.onRealPropertyTransferredChange(index); // Ensure validations for real property transferred
      this.onPercentageOrFractionChange(index, 0); // Ensure consistency for percentage or fraction
    });
  }

  get realProperties(): FormArray {
    return this.transferRealAssetForm.get('realProperties') as FormArray;
  }

  get distributions(): FormArray {
    return this.assetDistributionForm.get('distributions') as FormArray;
  }

  getTransferees(distributionIndex: number): FormArray {
    return (this.distributions.at(distributionIndex).get('transferees') as FormArray);
  }

  addRealPropertyForm(property: any = {}): void {
    this.realProperties.push(this.fb.group({
      haveWillAdmittedToProbate: [property.haveWillAdmittedToProbate || false],
      willAdmittedToProbateOn: [property.willAdmittedToProbateOn || null],
      debtsPaidOrSecured: [property.debtsPaidOrSecured || false],
      sufficientAssetsToPayDebts: [property.sufficientAssetsToPayDebts || false],
      estateInsolventTransferForSupport: [property.estateInsolventTransferForSupport || false],
      isApplicantAppointedByCourt: [property.isApplicantAppointedByCourt || false],
      applicantAppointedByCourtOn: [property.applicantAppointedByCourtOn || null],
      executorFailedToFileBeforeDischarge: [property.executorFailedToFileBeforeDischarge || false],
      applicantExecutorInAnotherState: [property.applicantExecutorInAnotherState || false],
      transferSubjectToWrittenContract: [property.transferSubjectToWrittenContract || false],
      noAdministrationOrContemplated: [property.noAdministrationOrContemplated || false],
      transferPursuantToWill: [property.transferPursuantToWill || false],
      transferPursuantToStatutes: [property.transferPursuantToStatutes || false],
      transferPursuantToSummaryRelease: [property.transferPursuantToSummaryRelease || false],
      haveRealPropertyTrasnferred: [property.haveRealPropertyTrasnferred || false],
      transferredAmount: [property.transferredAmount || null],
      haveElectionExercised: [property.haveElectionExercised || false],
      haveFiledDisclaimer: [property.haveFiledDisclaimer || false],
      isTransferInterestInMentionHouse: [property.isTransferInterestInMentionHouse || false],
      interestInMentionHouse: [property.interestInMentionHouse || null],
      interestInHouseholdGoods: [property.interestInHouseholdGoods || null],
      interestInFarmLand: [property.interestInFarmLand || null],
      decedentShare: [property.decedentShare || null],
      remainingBalanceOfMonetaryShare: [{ value: property.remainingBalanceOfMonetaryShare || null, disabled: true }]
    }));
  }

  addDistributionForm(transferees: any[]): void {
    const transfereeArray = this.fb.array(transferees && transferees.length > 0 ? transferees.map(transferee => this.createTransfereeGroup(transferee)) : [this.createTransfereeGroup()]);
    this.distributions.push(this.fb.group({
      transferees: transfereeArray
    }));
    this.onPercentageOrFractionChange(this.distributions.length - 1, 0); // Ensure consistency for percentage or fraction
  }

  createTransfereeGroup(transferee: any = {}): FormGroup {
    let percentageOrFraction = 'percentage';
    if (this.data.mode === 'edit') {
      if (transferee.percentage === null && transferee.fraction !== null) {
        percentageOrFraction = 'fraction';
      } else if (transferee.percentage !== null && transferee.fraction === null) {
        percentageOrFraction = 'percentage';
      }
    }

    return this.fb.group({
      name: [transferee.name || null, Validators.required],
      percentageOrFraction: [percentageOrFraction, Validators.required],
      percentage: [transferee.percentage || '100.00', [Validators.required, Validators.min(0), Validators.max(100)]],
      fraction: [transferee.fraction || null],
      city: [transferee.city || null],
      county: [transferee.county || null],
      state: [transferee.state || null],
      streetAddress: [transferee.streetAddress || null],
      zipCode: [transferee.zipCode || null],
      showAdditionalFields: [false]
    });
  }

  addMoreTransferee(index: number) {
    const transferees = this.getTransferees(index);
    if (transferees) {
      const firstTransferee = transferees.at(0) as FormGroup;
      const selectedOption = firstTransferee.get('percentageOrFraction')?.value;
      const newTransferee = this.createTransfereeGroup();
      newTransferee.get('percentageOrFraction')?.setValue(selectedOption);
        if (selectedOption === 'fraction') {
            newTransferee.get('percentage')?.clearValidators();
        newTransferee.get('percentage')?.setValue(null);
        newTransferee.get('percentage')?.updateValueAndValidity();
      } 
      transferees.push(newTransferee);
      if (selectedOption !== 'fraction') {
        this.updatePercentages(transferees);
      }
    }
  }

  getAddressDisplay(realProperty: any): string {
    const { streetAddress1, city, state } = realProperty;
    return [streetAddress1, city, state].filter(Boolean).join(' | ');
  }

  onWillAdmittedToProbateChange(index: number): void {
    const realProperty = this.realProperties.at(index) as FormGroup;
    const willAdmittedToProbateOn = realProperty.get('willAdmittedToProbateOn');
    if (realProperty.get('haveWillAdmittedToProbate')?.value) {
      willAdmittedToProbateOn?.setValidators([Validators.required]);
    } else {
      willAdmittedToProbateOn?.clearValidators(); // Correctly clear validators
      willAdmittedToProbateOn?.setValue(null);
    }
    willAdmittedToProbateOn?.updateValueAndValidity();
  }

  onApplicantAppointedByCourtChange(index: number): void {
    const realProperty = this.realProperties.at(index) as FormGroup;
    const applicantAppointedByCourtOn = realProperty.get('applicantAppointedByCourtOn');
    if (realProperty.get('isApplicantAppointedByCourt')?.value) {
      applicantAppointedByCourtOn?.setValidators([Validators.required]);
    } else {
        applicantAppointedByCourtOn?.clearValidators(); // Correctly clear validators
      applicantAppointedByCourtOn?.setValue(null);
    }
    applicantAppointedByCourtOn?.updateValueAndValidity();
  }

  onRealPropertyTransferredChange(index: number): void {
    const realProperty = this.realProperties.at(index) as FormGroup;
    const transferredAmount = realProperty.get('transferredAmount');
    if (realProperty.get('haveRealPropertyTrasnferred')?.value) {
      transferredAmount?.setValidators([Validators.required]);
    } else {
        transferredAmount?.clearValidators();
      transferredAmount?.setValue(null);
    }
    transferredAmount?.updateValueAndValidity();
  }

  onInterestInMentionHouseChange(index: number): void {
    const realProperty = this.realProperties.at(index) as FormGroup;
    const interestInMentionHouse = realProperty.get('interestInMentionHouse');
    const interestInHouseholdGoods = realProperty.get('interestInHouseholdGoods');
    const interestInFarmLand = realProperty.get('interestInFarmLand');
    const decedentShare = realProperty.get('decedentShare');
    if (realProperty.get('isTransferInterestInMentionHouse')?.value) {
      interestInMentionHouse?.setValidators([Validators.required]);
      interestInHouseholdGoods?.setValidators([Validators.required]);
      interestInFarmLand?.setValidators([Validators.required]);
      decedentShare?.setValidators([Validators.required]);
      interestInMentionHouse?.valueChanges.subscribe(() => this.calculateRemainingBalance(index));
      interestInHouseholdGoods?.valueChanges.subscribe(() => this.calculateRemainingBalance(index));
      interestInFarmLand?.valueChanges.subscribe(() => this.calculateRemainingBalance(index));
      decedentShare?.valueChanges.subscribe(() => this.calculateRemainingBalance(index));
    } else {
        interestInMentionHouse?.clearValidators();
        interestInHouseholdGoods?.clearValidators();
        interestInFarmLand?.clearValidators();
        decedentShare?.clearValidators();
      interestInMentionHouse?.setValue(null);
      interestInHouseholdGoods?.setValue(null);
      interestInFarmLand?.setValue(null);
      decedentShare?.setValue(null);
    }
    interestInMentionHouse?.updateValueAndValidity();
    interestInHouseholdGoods?.updateValueAndValidity();
    interestInFarmLand?.updateValueAndValidity();
    decedentShare?.updateValueAndValidity();
  }

  calculateRemainingBalance(index: number): void {
    const realProperty = this.realProperties.at(index) as FormGroup;
    const interestInMentionHouse = parseFloat(realProperty.get('interestInMentionHouse')?.value) || 0;
    const interestInHouseholdGoods = parseFloat(realProperty.get('interestInHouseholdGoods')?.value) || 0;
    const interestInFarmLand = parseFloat(realProperty.get('interestInFarmLand')?.value) || 0;
    const decedentShare = parseFloat(realProperty.get('decedentShare')?.value) || 0;

    const totalInterest = interestInMentionHouse + interestInHouseholdGoods + interestInFarmLand;
    const decedentShareControl = realProperty.get('decedentShare');

    if (decedentShare > totalInterest) {
      decedentShareControl?.setErrors({ ...decedentShareControl.errors, invalid: true });
    } else {
      if (decedentShareControl?.errors) {
        const { invalid, ...remainingErrors } = decedentShareControl.errors;
        decedentShareControl.setErrors(Object.keys(remainingErrors).length ? remainingErrors : null);
      }
    }

    const remainingBalance = totalInterest - decedentShare;
    realProperty.get('remainingBalanceOfMonetaryShare')?.setValue((remainingBalance >= 0 ? remainingBalance : 0).toFixed(2));
  }

  isFormInvalid(): boolean {
    return this.realProperties.controls.some(control => {
      return (control.get('haveWillAdmittedToProbate')?.value && !control.get('willAdmittedToProbateOn')?.value) || (control.get('haveRealPropertyTrasnferred')?.value && !control.get('transferredAmount')?.value);
    });
  }

  copyToAll(): void {
    const firstFormGroup = this.realProperties.at(0) as FormGroup;firstFormGroup.get('remainingBalanceOfMonetaryShare')?.enable();
    const firstFormValue = firstFormGroup.value;
    firstFormGroup.get('remainingBalanceOfMonetaryShare')?.disable();
    
    this.realProperties.controls.forEach((control: any, index) => {
      if (index !== 0) {
        control.patchValue(firstFormValue);
        this.onRealPropertyTransferredChange(index);
        this.onWillAdmittedToProbateChange(index);
        this.onApplicantAppointedByCourtChange(index);
        this.onInterestInMentionHouseChange(index);
        control.get('remainingBalanceOfMonetaryShare')?.setValue(firstFormValue.remainingBalanceOfMonetaryShare);
        control.get('remainingBalanceOfMonetaryShare')?.updateValueAndValidity();
      }
    });
  }

  isCopyToAllDisabled(): boolean {
    const firstFormGroup = this.realProperties.at(0) as FormGroup;
    const haveWillAdmittedToProbate = firstFormGroup.get('haveWillAdmittedToProbate')?.value;
    const willAdmittedToProbateOn = firstFormGroup.get('willAdmittedToProbateOn')?.value;
    const haveRealPropertyTrasnferred = firstFormGroup.get('haveRealPropertyTrasnferred')?.value;
    const transferredAmount = firstFormGroup.get('transferredAmount')?.value;
    const isApplicantAppointedByCourt = firstFormGroup.get('isApplicantAppointedByCourt')?.value;
    const applicantAppointedByCourtOn = firstFormGroup.get('applicantAppointedByCourtOn')?.value;
    const isTransferInterestInMentionHouse = firstFormGroup.get('isTransferInterestInMentionHouse')?.value;
    const interestInMentionHouse = firstFormGroup.get('interestInMentionHouse')?.value;
    const interestInHouseholdGoods = firstFormGroup.get('interestInHouseholdGoods')?.value;
    const interestInFarmLand = firstFormGroup.get('interestInFarmLand')?.value;
    const decedentShare = firstFormGroup.get('decedentShare')?.value;
    const decedentShareInvalid = firstFormGroup.get('decedentShare')?.errors?.['invalid'];

    return (haveWillAdmittedToProbate && !willAdmittedToProbateOn) || 
           (haveRealPropertyTrasnferred && !transferredAmount) ||
           (isApplicantAppointedByCourt && !applicantAppointedByCourtOn) ||
           (isTransferInterestInMentionHouse && (!interestInMentionHouse || !interestInHouseholdGoods || !interestInFarmLand || !decedentShare || decedentShareInvalid));
  }

  onCancel(showToaster?: boolean): void {
    if(showToaster || this.data.mode === 'success') {
      this.toastService.success('The Form is Being Completed.', 'Success');
      this.dialogRef.close({ added: true });
      return;
    }
    this.dialogRef.close({ close: true });
  }

  restrictInput(event: KeyboardEvent) {
    const regex = /^[0-9.]$/;
    if (!regex.test(event.key)) {
      event.preventDefault();
    }
  }

  formatValue(index: number, controlName: string) {
    const control = this.realProperties.at(index).get(controlName);
    if (control) {
      const value = control.value ? parseFloat(control.value.replace(/,/g, '')) : null;
      if (value !== null && !isNaN(value)) {
        control.setValue(value.toFixed(2));
      }
    }
  }

  onSubmit(): void {
    if (this.transferRealAssetForm.valid) {
      // Adjust the date for willAdmittedToProbateOn and applicantAppointedByCourtOn fields
      this.realProperties.controls.forEach((control: any) => {
        control.get('willAdmittedToProbateOn')?.setValue(this._dateUtils.formatDateForStorage(control.get('willAdmittedToProbateOn')?.value));
        control.get('applicantAppointedByCourtOn')?.setValue(this._dateUtils.formatDateForStorage(control.get('applicantAppointedByCourtOn')?.value));
      });
      this.showAssetDistributionForm = true;
    }
  }
  onBack(): void {
    this.showAssetDistributionForm = false;
  }

  onSave(): void {
    if (this.assetDistributionForm.valid && this.validatePercentages(this.distributions.value)) {
      // Temporarily enable the remainingBalanceOfMonetaryShare field to include it in the form value
      this.realProperties.controls.forEach((control: any) => {
        control.get('remainingBalanceOfMonetaryShare')?.enable();
      });

      // Generate payload for API call
      this.submitted = true;
      const realEstates = this.data.openingSurvey.decedentAssets.realEstates.map((real: any) => {
        const updatedPropertyIndex = this.data.selectedRealAssets.realProperty.findIndex((p: any) => p.id === real.id);
        if (updatedPropertyIndex !== -1) {
          const { isSelected, ...rest } = real;
          const transferees = this.getTransferees(updatedPropertyIndex).controls.map((transfereeControl: any) => {
            const { showAdditionalFields, percentageOrFraction, ...transfereeData } = transfereeControl.value;
            return transfereeData;
          });
          const realEstateTransfer = this.realProperties.at(updatedPropertyIndex).value;
          return {
            ...rest,
            realEstateTransfer,
            transferees,
            assetTransferringStatus: 'saleComplete',
            soldTransferStatus: 'transferred'
          };
        }
        return real;
      });
      const { realEstates: _, ...decedentAssets } = this.data.openingSurvey.decedentAssets;
      const { decedentAssets: __, ...openingSurvey } = this.data.openingSurvey;
        const payload = {
          decedentAssets: {
            realEstates: realEstates,
            ...decedentAssets
          },
          ...openingSurvey
        };
      
      this.percentageError = false;
      this.onRealPropertyAdd(payload, true);

      // Disable the remainingBalanceOfMonetaryShare field again
      this.realProperties.controls.forEach((control: any) => {
        control.get('remainingBalanceOfMonetaryShare')?.disable();
      });
    } else {
      this.percentageError = true;
      // this.markInvalidPercentages();
      this.toastService.error('Please enter valid Percentage/Fraction', 'Error');
    }
  }

  onRealPropertyAdd(payload: any, showSuccessScreen: boolean = false) {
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

  private markInvalidPercentages(): void {
    this.distributions.controls.forEach((distribution: any) => {
      distribution.get('transferees').controls.forEach((transferee: any) => {
        const percentage = parseFloat(transferee.get('percentage').value);
        if (percentage <= 0 || percentage > 100) {
          transferee.get('percentage').setErrors({ invalidPercentage: true });
        } else if (!transferee.get('percentage').value) {
          transferee.get('percentage').setErrors({ required: true });
        }
      });
    });
  }

  addNewTransferee() {
    if (this.newTransfereeForm.valid) {
      const newTransferee = this.newTransfereeForm.value;
      this.beneficiaryOptions.push({
        display: `${newTransferee.name}`,
        value: newTransferee.name
      });
      this.closeNewTransfereeForm();
    }
  }

  cancelNewTransferee() {
    this.closeNewTransfereeForm();
  }

  saveNewTransferee() {
    if(this.newTransfereeForm.invalid) {
      this.toastService.error('Please fill out all required fields before submitting. Thank you!', 'Error');
      return;
    }
    if (this.newTransfereeForm.valid && this.currentTransfereeIndex) {
      const { distributionIndex, transfereeIndex } = this.currentTransfereeIndex;
      const transferees = this.getTransferees(distributionIndex);
      const transferee = transferees.at(transfereeIndex) as FormGroup;
      transferee.patchValue({ ...this.newTransfereeForm.value, isCustom: true });
      // Ensure the custom transferee appears as selected
      transferee.get('name')?.setValue(this.newTransfereeForm.value.name);
      transferee.get('showAdditionalFields')?.setValue(false);
      const newTransfereeOption = {
        display: `${this.newTransfereeForm.value.name} | ${this.newTransfereeForm.value.relationship}`,
        value: this.newTransfereeForm.value.name,
        isCustom: true,
      };
      this.filteredBeneficiaryOptionsPerAsset[distributionIndex].push(newTransfereeOption);
      this.filteredBeneficiaryOptionsPerAsset = {
        ...this.filteredBeneficiaryOptionsPerAsset,
        [distributionIndex]: this.filteredBeneficiaryOptionsPerAsset[distributionIndex]
      };
      
      this.closeNewTransfereeForm();
    }
  }

  private closeNewTransfereeForm() {
    this.showNewTransfereeForm = false;
    this.showBackdrop = false;
    this.newTransfereeForm.reset();
    this.currentTransfereeIndex = null;
  }

  cancelNewTransfereeForm() {    
    if (this.currentTransfereeIndex) {
      const { distributionIndex, transfereeIndex } = this.currentTransfereeIndex;
      const transferees = this.getTransferees(distributionIndex);
      const transferee = transferees.at(transfereeIndex) as FormGroup;
      transferee.patchValue({
        name: null,
        streetAddress: null,
        city: null,
        county: null,
        state: null,
        zipCode: null
      });
      transferee.get('showAdditionalFields')?.setValue(false);
    }
    this.closeNewTransfereeForm();
  }

  onTransfereeChange(event: any, assetIndex: number, transfereeIndex: number) {
    const transferees = this.getTransferees(assetIndex);
    const transferee = transferees.at(transfereeIndex) as FormGroup;
    const previousValue = this.previousSelected[assetIndex]?.[transfereeIndex];
    if (event.value === 'add-new') {
      this.currentTransfereeIndex = { distributionIndex: assetIndex, transfereeIndex: transfereeIndex };
      this.showNewTransfereeForm = true;
      this.showBackdrop = true;
      transferee.patchValue({ name: null });
      transferee.get('showAdditionalFields')?.setValue(true);
      // Reset newTransfereeForm with default values
      this.newTransfereeForm.reset({
        name: null,
        streetAddress: null,
        county: 'Franklin',
        city: null,
        state: 'OH',
        relationship: 'Others',
        zipCode: null
      });

      if (previousValue) {
        const previousOption = this.filteredBeneficiaryOptionsPerAsset[assetIndex].find(b => b.value === previousValue && !b.isCustom);
        if (previousOption) {
          previousOption.disabled = false;
        }
      } else {
        if (this.data.mode === 'edit') {
          const propertyTransferees = this.data.selectedRealAssets.realProperty[assetIndex].transferees;
          const option = this.filteredBeneficiaryOptionsPerAsset[assetIndex].find(b => b.value === propertyTransferees[transfereeIndex].name);
          if (option) {
            option.disabled = false;
          }
        }
      }
    } else {
      transferee.get('showAdditionalFields')?.setValue(false);
      const selectedChild = this.data.openingSurvey.decedentHeir.childrens.find((child: any) => child.childrenName === event.value);
      if (selectedChild) {
        transferee.patchValue({
          name: selectedChild.childrenName,
          city: selectedChild.city,
          county: selectedChild.county,
          state: selectedChild.state,
          zipCode: selectedChild.zipCode,
          streetAddress: selectedChild.streetAddress1
        });
      } else {
        transferee.get('name')?.setValue(event.value);
      }

      if (previousValue) {
        const previousOption = this.filteredBeneficiaryOptionsPerAsset[assetIndex].find(b => b.value === previousValue);
        if (previousOption) {
          previousOption.disabled = false;
        }
      } else {
        if (this.data.mode === 'edit') {
          const filterWRTAssetIndex = this.filteredBeneficiaryOptionsPerAsset[assetIndex];
          const updatedOptions = filterWRTAssetIndex.map(option => 
            option.value === event.value ? { ...option, disabled: true } : option
          );
          this.filteredBeneficiaryOptionsPerAsset = {
            ...this.filteredBeneficiaryOptionsPerAsset,
            [assetIndex]: updatedOptions
          };
          const propertyTransferees = this.data.selectedRealAssets.realProperty[assetIndex].transferees;
          const option = this.filteredBeneficiaryOptionsPerAsset[assetIndex].find(b => b.value === propertyTransferees[transfereeIndex].name);
          if (option) {
            option.disabled = false;
          }
        }
      }
      const filterWRTAssetIndex = this.filteredBeneficiaryOptionsPerAsset[assetIndex];
      const updatedOptions = filterWRTAssetIndex.map(option => 
        option.value === event.value ? { ...option, disabled: true } : option
      );
      this.filteredBeneficiaryOptionsPerAsset = {
        ...this.filteredBeneficiaryOptionsPerAsset,
        [assetIndex]: updatedOptions
      };
      this.closeNewTransfereeForm();
    }
    if (!this.previousSelected[assetIndex]) {
      this.previousSelected[assetIndex] = {};
    }
    this.previousSelected[assetIndex][transfereeIndex] = event.value;
  }

  filterTransfereeOptions(assetIndex: number) {
    const transferees = this.getTransferees(assetIndex).controls.map((transferee: any) => transferee.get('name').value);
    this.filteredBeneficiaryOptionsPerAsset[assetIndex] = this.beneficiaryOptions.map((option: any) => ({
      ...option,
      disabled: transferees.includes(option.value)
    }));
  }

  removeTransferee(distributionIndex: number, transfereeIndex: number): void {
    const transferees = this.getTransferees(distributionIndex);
    if (transferees.length > 1) {
      const removedTransferee = transferees.at(transfereeIndex).get('name')?.value;
      transferees.removeAt(transfereeIndex);

      const selectedOption = transferees.at(0).get('percentageOrFraction')?.value;
      if (selectedOption === 'fraction') {
        transferees.controls.forEach((transferee: any) => {
          transferee.get('percentage')?.clearValidators();
          transferee.get('percentage')?.setValue(null);
          transferee.get('percentage')?.updateValueAndValidity();
        });
      } else {
        this.updatePercentages(transferees);
      }

      // Enable the removed transferee option in filteredBeneficiaryOptionsPerAsset if it is not custom
      const removedOption = this.filteredBeneficiaryOptionsPerAsset[distributionIndex].find(b => b.value === removedTransferee);
      if (removedOption && !removedOption.isCustom) {
        removedOption.disabled = false;
      }
    }
  }

  private updatePercentages(transferees: FormArray) {
    const percentage = 100 / transferees.length;
    transferees.controls.forEach((transferee: any) => {
      transferee.get('percentage')?.setValue(percentage.toFixed(2));
    });
  }

  validatePercentages(distributions: any): boolean {
    return distributions.every((distribution: any) => {
      const totalPercentage = distribution.transferees.reduce((total: number, transferee: any) => {
        if (transferee.percentageOrFraction === 'percentage') {
          const percentageValue = transferee.percentage;
          const percentage = percentageValue ? parseFloat(percentageValue) : 0;
          return total + percentage;
        } else if (transferee.percentageOrFraction === 'fraction') {
          const fractionValue = transferee.fraction;
          const fraction = fractionValue ? this.evaluateFraction(fractionValue) : 0;
          return total + fraction;
        }
        return total;
      }, 0);
  
      const isPercentage = distribution.transferees.every((transferee: any) => transferee.percentageOrFraction === 'percentage');
      const isFraction = distribution.transferees.every((transferee: any) => transferee.percentageOrFraction === 'fraction');
  
      if (isPercentage) {
        return Math.abs(totalPercentage - 100) < 0.1; // Use a small tolerance value to handle floating-point precision issues
      } else if (isFraction) {
        return Math.abs(totalPercentage - 1) < 0.01; // Use a small tolerance value to handle floating-point precision issues
      }
      return false;
    });
  }
  
  private evaluateFraction(fraction: string): number {
    const [numerator, denominator] = fraction.split('/').map(Number);
    return denominator ? numerator / denominator : 0;
  }

  clearSelection(index: number, transfereeIndex: number, event: Event) {
    event.stopPropagation();
    const transferees = this.getTransferees(index);
    const transferee = transferees.at(transfereeIndex) as FormGroup;
    const clearedValue = transferee.get('name')?.value;
    transferee.patchValue({ name: null });
    // Enable the cleared beneficiary option in filteredBeneficiaryOptionsPerAsset if it is not custom
    const clearedOption = this.filteredBeneficiaryOptionsPerAsset[index].find(b => b.value === clearedValue);
    if (clearedOption && !clearedOption.isCustom) {
      clearedOption.disabled = false;
    }
    if (this.previousSelected[index]) {
      delete this.previousSelected[index][transfereeIndex];
    }
  }

  getBeneficiaryDisplay(value: string, assetIndex: number): string {
    const beneficiary = this.filteredBeneficiaryOptionsPerAsset[assetIndex].find(b => b.value === value);
    return beneficiary ? beneficiary.display : value;
  }

  onStateSelect(event: any) {
    this.newTransfereeForm.get('state')?.setValue(event);
    if (event === 'OH') {
      this.newTransfereeForm.get('county')?.setValue('Franklin');
    } else {
      this.newTransfereeForm.get('county')?.setValue('');
    }
  }

  onSuccess() {
    const realEstates = this.data.openingSurvey.decedentAssets.realEstates.map((real: any) => {
      const updatedPropertyIndex = this.data.selectedRealAssets.realProperty.findIndex((p: any) => p.id === real.id);
      if (updatedPropertyIndex !== -1) {
        const { isSelected, ...rest } = real;
        return {
          ...rest,
          soldTransferStatus: null,
          assetTransferringStatus: null,
          transferees: [],
          realEstateTransfer: {
            haveWillAdmittedToProbate: false,
            willAdmittedToProbateOn: null,
            debtsPaidOrSecured: false,
            sufficientAssetsToPayDebts: false,
            estateInsolventTransferForSupport: false,
            isApplicantAppointedByCourt: false,
            applicantAppointedByCourtOn: null,
            executorFailedToFileBeforeDischarge: false,
            applicantExecutorInAnotherState: false,
            transferSubjectToWrittenContract: false,
            noAdministrationOrContemplated: false,
            transferPursuantToWill: false,
            transferPursuantToStatutes: false,
            transferPursuantToSummaryRelease: false,
            haveRealPropertyTrasnferred: false,
            transferredAmount: null,
            haveElectionExercised: false,
            haveFiledDisclaimer: false,
            isTransferInterestInMentionHouse: false,
            interestInMentionHouse: null,
            interestInHouseholdGoods: null,
            interestInFarmLand: null,
            decedentShare: null,
            remainingBalanceOfMonetaryShare: null
          }
        };
      }
      return real;
    });
    const { realEstates: _, ...decedentAssets } = this.data.openingSurvey.decedentAssets;
    const { decedentAssets: __, ...openingSurvey } = this.data.openingSurvey;
    const payload = {
      decedentAssets: {
        realEstates: realEstates,
        ...decedentAssets
      },
      ...openingSurvey
    };
    this.onRealPropertyAdd(payload);
  }

  onPercentageOrFractionChange(distributionIndex: number, transfereeIndex: number): void {
    const transferees = this.getTransferees(distributionIndex);
    const selectedOption = transferees.at(transfereeIndex).get('percentageOrFraction')?.value;

    transferees.controls.forEach((transferee: any) => {
      transferee.get('percentageOrFraction')?.setValue(selectedOption);
      if (selectedOption === 'percentage') {
        transferee.get('fraction')?.clearValidators();
        transferee.get('fraction')?.setValue(null);
        transferee.get('percentage')?.setValidators([Validators.required, Validators.min(0), Validators.max(100)]);
      } else if (selectedOption === 'fraction') {
        transferee.get('percentage')?.clearValidators();
        transferee.get('percentage')?.setValue(null);
        transferee.get('percentage')?.clearValidators();
        transferee.get('fraction')?.setValidators([Validators.required]);
      }
      transferee.get('percentage')?.updateValueAndValidity();
      transferee.get('fraction')?.updateValueAndValidity();
    });
  }

}