import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { COUNTIES, STATES } from '../guardianship.constant';
import { NumericDirective } from 'src/app/core/directives/numeric.directive';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import {
  SearchableDropdownComponent,
  ToastService,
} from '@kingprobate/modules/shared/ui';
import { UPDATE_GUARDIANSHIP_MATTER } from 'modules/matter/src/lib/GraphQL/mutation';
import { GuardianshipService } from '../guardianship.service';

function customEmailValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value) {
      return null;
    }
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const valid = emailPattern.test(value);
    return valid ? null : { invalidEmail: true };
  };
}

@Component({
  selector: 'kingprobate-edit-guard-client',
  standalone: true,
  imports: [
    CommonModule,
    NumericDirective,
    NgxMaskDirective,
    ReactiveFormsModule,
    SearchableDropdownComponent,
  ],
  providers: [provideNgxMask()],
  templateUrl: './edit-guard-client.component.html',
  styleUrls: ['./edit-guard-client.component.scss'],
})
export class EditGuardClientComponent {
  clientForm!: FormGroup;
  prefilledData: any;
  states = STATES;
  submitted: boolean = false;
  updatedData: any;
  counties = COUNTIES;

  constructor(
    public dialogRef: MatDialogRef<EditGuardClientComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private toastService: ToastService,
    private guardianService: GuardianshipService
  ) {}

  ngOnInit() {
    this.prefilledData = this.data?.data;
    this.createForm();
  }

  createForm() {
    this.clientForm = new FormGroup({
      clientFirstName: new FormControl(this.prefilledData?.client?.firstName, [
        Validators.required,
      ]),
      clientMiddleName: new FormControl(
        this.prefilledData?.client?.middleName
          ? this.prefilledData?.client?.middleName
          : ''
      ),
      clientLastName: new FormControl(this.prefilledData?.client?.lastName, [
        Validators.required,
      ]),
      emailAddress: new FormControl(this.prefilledData?.client?.emailAddress, [
        Validators.required,
        customEmailValidator(),
      ]),
      primaryPhoneNumber: new FormControl(
        this.prefilledData?.client?.primaryPhoneNumber,
        [Validators.required, Validators.maxLength(14)]
      ),
      streetAddress: new FormControl(
        this.prefilledData?.client?.streetAddress
          ? this.prefilledData?.client?.streetAddress
          : ''
      ),
      city: new FormControl(
        this.prefilledData?.client?.city ? this.prefilledData?.client?.city : ''
      ),
      state: new FormControl(
        this.prefilledData?.client?.state
          ? this.prefilledData?.client?.state
          : ''
      ),
      county: new FormControl(
        this.prefilledData?.client?.county ||
          (!this.prefilledData?.client?.state && !this.prefilledData?.client?.county ? 'Franklin' : '') ||
          (this.prefilledData?.client?.state === 'OH' ? 'Franklin' : '')
      ),
      postOffice: new FormControl(this.prefilledData?.postOffice, [
        Validators.required,
      ]),
      zipCode: new FormControl(
        this.prefilledData?.client?.zipCode
          ? this.prefilledData?.client?.zipCode
          : '', [Validators.minLength(5)]
      ),
    });
  }

  validateString(e: any): boolean {
    const charCode = e.which ? e.which : e.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return true;
    }
    return false;
  }

  onStateSelect(event: any) {
    if(event !== 'OH') {
      this.clientForm.get('county')?.patchValue('')
    } else if (event === 'OH') {
      this.clientForm.get('county')?.patchValue('Franklin')
    }
    this.clientForm.get('state')?.patchValue(event);
  }

  onCountySelect(event: any) {
    this.clientForm.get('county')?.patchValue(event);
  }

  closeDialog() {
    this.dialogRef.close(false);
  }

  onSubmit() {
    if (this.clientForm.invalid) {
      this.toastService.error('Please fill out all required fields before submitting. Thank you!', 'Error');
      return;
    }
    const payload = this.generatePayload();
    this.submitted = true;
    this.updateGuardianshipMatter(payload);
  }

  generatePayload() {
    const trimmedFirstName = this.clientForm.value.clientFirstName.trim()
    const trimmedMiddletName = this.clientForm.value.clientMiddleName.trim()
    const trimmedLastName = this.clientForm.value.clientLastName.trim()
    const trimmedEmail = this.clientForm.value.emailAddress.trim()
    const trimmedStreetAddress = this.clientForm.value.streetAddress?.trim()
    const trimmedCity = this.clientForm.value.city?.trim()
    const trimmedPostOffice = this.clientForm.value.postOffice?.trim()
    const trimmedCounty = this.clientForm.value.county?.trim()
    const payload = {
      openingSurveyFillingDate: this.prefilledData?.openingSurveyFillingDate,
      inventorySurveyFillingDate: this.prefilledData?.inventorySurveyFillingDate,
      guardianshipType: this.prefilledData?.guardianshipType,
      matterName: this.prefilledData?.matterName,
      status: this.prefilledData?.status,
      isArchive: this.prefilledData?.isArchive,
      attorneyId: this.prefilledData?.attorneyId,
      courtId: this.prefilledData?.courtId,
      guardianshipId: this.prefilledData?.guardianshipId,
      accountingSurveyFillingDate: this.prefilledData?.accountingSurveyFillingDate,
      postOffice: trimmedPostOffice,
      clientFirstName: trimmedFirstName,
      clientLastName: trimmedLastName,
      clientMiddleName: trimmedMiddletName,
      city: trimmedCity,
      primaryPhoneNumber: this.clientForm.value.primaryPhoneNumber,
      country: this.prefilledData?.country,
      emailAddress: trimmedEmail,
      streetAddress: trimmedStreetAddress,
      state: this.clientForm.value.state,
      zipCode: this.clientForm.value.zipCode,
      county: trimmedCounty,
      wardFirstName: this.prefilledData?.wardFirstName,
      wardLastName: this.prefilledData?.wardLastName,
      wardMiddleName: this.prefilledData?.wardMiddleName,
      wardCity: this.prefilledData?.wardCity,
      wardPhoneNumber: this.prefilledData?.wardPhoneNumber,
      wardCountry: this.prefilledData?.wardCountry,
      wardCounty: this.prefilledData?.wardCounty,
      wardEmailId: this.prefilledData?.wardEmailId,
      wardStreetAddress: this.prefilledData?.wardStreetAddress,
      wardState: this.prefilledData?.wardState,
      wardZipCode: this.prefilledData?.wardZipCode,
      createdOn: this.prefilledData?.createdOn,
      uploadedOn: this.prefilledData?.uploadedOn,
      stage: this.prefilledData?.stage,
      stageStatus: this.prefilledData?.stageStatus,
      judgeId: this.prefilledData?.judgeId,
      dateOfBirth: this.prefilledData?.dateOfBirth,
      dateOfDeath: this.prefilledData?.dateOfDeath,
      isEmergency: this.prefilledData?.isEmergency,
      isInterim: this.prefilledData?.isInterim,
      isLimited: this.prefilledData?.isLimited,
      id: this.prefilledData?.iid,
      matterId: ""
    }
    return payload;
  }

  updateGuardianshipMatter(payload: any) {
    this.guardianService.updateGuardianship(UPDATE_GUARDIANSHIP_MATTER, payload).subscribe({
      next: (response) => {
        if(response?.data?.updateGuardianship) {
          this.updatedData = response?.data?.updateGuardianship;
          this.submitted = false;
          this.toastService.success('Updated Client Details Successfully', 'Success');
          this.dialogRef.close({ updated: this.updatedData });
          location.reload();
        } else {
          this.submitted = false;
          this.toastService.error('Something went wrong', 'Error');
          this.closeDialog();
        }
      }, 
      error: (error) => {
        this.toastService.error('Something went wrong', 'Error');
        this.submitted = false;
        this.closeDialog();
      }
    });
  }

}