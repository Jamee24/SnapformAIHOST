import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SearchableDropdownComponent, ToastService } from '@kingprobate/modules/shared/ui';
import { COUNTIES, STATES } from '../guardianship.constant';
import { provideNgxMask } from 'ngx-mask';
import { NumericDirective } from 'src/app/core/directives/numeric.directive';
import { ALL_COURTS_QUERY, ALL_JUDGES_QUERY, ORGANIZATION_MATTERS_QUERY_FETCH } from 'modules/matter/src/lib/GraphQL/queries';
import { AdminService } from 'modules/matter/src/lib/services/admin.service';
import { UPDATE_GUARDIANSHIP_MATTER } from 'modules/matter/src/lib/GraphQL/mutation';
import { GuardianshipService } from '../guardianship.service';
import { MatDatepickerModule, MatDatepickerInputEvent } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

@Component({
    selector: 'kingprobate-edit-guard-matter',
    standalone: true,
    imports: [CommonModule, SearchableDropdownComponent, ReactiveFormsModule, NumericDirective, MatDatepickerModule, MatNativeDateModule],
    providers: [provideNgxMask()],
    templateUrl: './edit-guard-matter.component.html',
    styleUrls: ['./edit-guard-matter.component.scss'],
})
export class EditGuardMatterComponent {

    guardMatterForm!: FormGroup;
    prefilledData: any;
    states = STATES;
    courts: any = [];
    attorneys: any = [];
    judges: any = [];
    submitted: boolean = false;
    counties = COUNTIES;
    updatedData: any;
    guardianshipMatters: any = [];
    maxDate: Date;
    guardTypes = ['Estate', 'Person', 'Both'];
    types = ['Minor', 'Incompetent'];
    isEstateSelected = false;

    constructor(
        private adminService: AdminService,
        private toastService: ToastService,
        private guardianService: GuardianshipService,
        public dialogRef: MatDialogRef<EditGuardMatterComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ) {
        this.maxDate = new Date();
    }

    ngOnInit() {
        this.prefilledData = this.data?.data;
        console.log(this.prefilledData);
        this.getCourts();
        this.getJudges();
        this.getAttorneys();
        this.createForm()
    }

    createForm() {
        this.guardMatterForm = new FormGroup({
            jugdeId: new FormControl(this.prefilledData?.judgeId ? this.prefilledData?.judgeId : null),
            streetAddress: new FormControl(
                this.prefilledData?.wardAddress?.streetAddress
                    ? this.prefilledData?.wardAddress?.streetAddress
                    : ''
            ),
            type: new FormControl(
                this.prefilledData?.type ? this.prefilledData?.type : 'Minor'
            ),
            guardianshipType: new FormControl(
                this.prefilledData?.guardianshipType ? this.prefilledData?.guardianshipType : ''
            ),
            city: new FormControl(
                this.prefilledData?.wardAddress?.city ? this.prefilledData?.wardAddress?.city : ''
            ),
            state: new FormControl(
                this.prefilledData?.wardAddress?.state
                    ? this.prefilledData?.wardAddress?.state
                    : 'OH'
            ),
            county: new FormControl(
                this.prefilledData?.wardAddress?.county ||
                (!this.prefilledData?.wardAddress?.state && !this.prefilledData?.wardAddress?.county ? 'Franklin' : '') ||
                (this.prefilledData?.wardAddress?.state === 'OH' ? 'Franklin' : '')
            ),
            postOffice: new FormControl(this.prefilledData?.postOffice),
            zipCode: new FormControl(
                this.prefilledData?.wardAddress?.zipCode
                    ? this.prefilledData?.wardAddress?.zipCode
                    : '', [Validators.minLength(5)]
            ),
            guardianshipId: new FormControl(this.prefilledData?.guardianshipId ? this.prefilledData?.guardianshipId : null, [Validators.required, Validators.minLength(4), Validators.maxLength(12)]),
            caseNumber: new FormControl(this.prefilledData?.caseNumber ? this.prefilledData?.caseNumber : ''),
            courtId: new FormControl(this.prefilledData?.courtId ? this.prefilledData?.courtId : null, Validators.required),
            attorneyId: new FormControl(this.prefilledData?.attorneyId ? this.prefilledData?.attorneyId : null, Validators.required),
            
            matterName: new FormControl(this.prefilledData?.matterName ? this.prefilledData?.matterName : '', [Validators.required]),
            dateOfBirth: new FormControl(this.prefilledData?.dateOfBirth ? this.prefilledData?.dateOfBirth : ''),
        });

        if (this.prefilledData?.guardianshipType == "Estate") {
            this.guardMatterForm.get("type")?.disable();
            this.guardMatterForm.get("type")?.setValue(null);
            this.isEstateSelected = true;
        }
    }

    onDateChangeBirth(event: MatDatepickerInputEvent<Date>): void {
        this.guardMatterForm.patchValue({ dateOfBirth: event.value });
    }

    restrictInput(event: KeyboardEvent): void {
        const allowedSpecialCharacters = ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')', '_', '+', '=', '{', '}', '[', ']', ':', ';', '"', "'", '<', '>', ',', '.', '?', '/', '\\', '|', '`', '~'];
        if (['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.key)) {
            return;
        }
        if (/^[a-zA-Z]$/.test(event.key)) {
            return;
        }
        if (/^[0-9]$/.test(event.key)) {
            return;
        }
        if (['-', '.', ','].includes(event.key)) {
            return;
        }
        if (allowedSpecialCharacters.includes(event.key)) {
            return;
        }
        event.preventDefault();
    }

    getCourts() {
        this.adminService.getCourts(ALL_COURTS_QUERY).subscribe({
            next: (response) => {
                const courts = response.data.courtFileList;
                this.courts = courts.filter((court: any) => court.isActive);
            },
            error: (error) => {
                this.toastService.error('Something went wrong', 'Error');
            }
        });
    }

    getJudges() {
        this.adminService.getJudges(ALL_JUDGES_QUERY).subscribe({
            next: (response) => {
                const judges = response?.data?.judgesFileList;
                this.judges = judges.filter((court: any) => court.isActive);
            },
            error: (error) => {
                this.toastService.error('Something went wrong', 'Error');
            }
        });
    }

    getAttorneys() {
        this.adminService.getListByFetch(ORGANIZATION_MATTERS_QUERY_FETCH).subscribe({
            next: (response) => {
                const attorneys = response.data.attorneyList.nodes;
                this.attorneys = attorneys.filter((attorney: any) => attorney.isActive);
            },
            error: (error) => {
                this.toastService.error('Something went wrong', 'Error');
            }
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
        if (event !== 'OH') {
            this.guardMatterForm.get('county')?.patchValue('')
        } else {
            this.guardMatterForm.get('county')?.patchValue('Franklin')
        }
        this.guardMatterForm.get('state')?.patchValue(event);
    }

    onAttorneySelect(event: any) {
        this.guardMatterForm.get('attorneyId')?.patchValue(event);
    }

    onJudgeSelect(event: any) {
        this.guardMatterForm.get('jugdeId')?.patchValue(event);
    }

    onCourtSelect(event: any) {
        this.guardMatterForm.get('courtId')?.patchValue(event);
    }

    onCountySelect(event: any) {
        this.guardMatterForm.get('county')?.patchValue(event);
    }

    closeDialog() {
        this.dialogRef.close(false);
    }

    onSubmit() {
        if (this.guardMatterForm.invalid) {
            this.toastService.error('Please fill out all required fields before submitting. Thank you!', 'Error');
            return;
        }
        const payload = this.generatePayload();
        this.submitted = true;
        this.updateGuardianshipMatter(payload);
    }

    generatePayload() {
        const trimmedPostOffice = this.guardMatterForm.value.postOffice.trim();
        const trimmedCity = this.guardMatterForm.value.city.trim();
        const trimmedCounty = this.guardMatterForm.value.county.trim();
        const trimmedStreetAddress = this.guardMatterForm.value.streetAddress.trim();
        const trimmedCaseNumber = this.guardMatterForm.value.caseNumber.trim();
        const trimmedMatterName = this.guardMatterForm.value.matterName.trim();
        const payload = {
            type: this.guardMatterForm.value.type,
            attorneyId: this.guardMatterForm.value.attorneyId,
            courtId: this.guardMatterForm.value.courtId,
            guardianshipId: this.guardMatterForm.value.guardianshipId,
            postOffice: trimmedPostOffice,
            wardCity: trimmedCity,
            wardCounty: trimmedCounty,
            wardStreetAddress: trimmedStreetAddress,
            wardState: this.guardMatterForm?.value?.state,
            wardZipCode: this.guardMatterForm?.value?.zipCode,
            judgeId: this.guardMatterForm?.value?.jugdeId,
            caseNumber: trimmedCaseNumber,
            dateOfBirth: this.guardMatterForm?.value?.dateOfBirth,
            openingSurveyFillingDate: this.prefilledData?.openingSurveyFillingDate,
            inventorySurveyFillingDate: this.prefilledData?.inventorySurveyFillingDate,
            guardianshipType: this.guardMatterForm?.value?.guardianshipType,
            matterName: trimmedMatterName,
            status: this.prefilledData?.status,
            isArchive: this.prefilledData?.isArchive,
            accountingSurveyFillingDate: this.prefilledData?.accountingSurveyFillingDate,
            clientFirstName: this.prefilledData?.client?.firstName,
            clientLastName: this.prefilledData?.client?.lastName,
            clientMiddleName: this.prefilledData?.client?.middleName,
            city: this.prefilledData?.client?.city,
            primaryPhoneNumber: this.prefilledData?.client?.primaryPhoneNumber,
            country: this.prefilledData?.client?.country,
            emailAddress: this.prefilledData?.client?.emailAddress,
            streetAddress: this.prefilledData?.client?.streetAddress,
            state: this.prefilledData?.client?.state,
            zipCode: this.prefilledData?.client?.zipCode,
            county: this.prefilledData?.client?.county,
            wardFirstName: this.prefilledData?.wardFirstName,
            wardLastName: this.prefilledData?.wardLastName,
            wardMiddleName: this.prefilledData?.wardMiddleName,
            wardPhoneNumber: this.prefilledData?.wardPhoneNumber,
            wardCountry: this.prefilledData?.wardCountry,
            wardEmailId: this.prefilledData?.wardEmailId,
            createdOn: this.prefilledData?.createdOn,
            uploadedOn: this.prefilledData?.uploadedOn,
            stage: this.prefilledData?.stage,
            stageStatus: this.prefilledData?.stageStatus,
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
                if (response?.data?.updateGuardianship) {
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


    guardianshipTypeChanged(event: any) {
        this.guardMatterForm.get("guardianshipType")?.setValue(event.target.value);
        if (event.target.value === 'Estate') {
            this.guardMatterForm.get("type")?.disable();
            this.guardMatterForm.get("type")?.setValue(null);
            this.isEstateSelected = true;
        } else {
            this.guardMatterForm.get("type")?.enable();
            this.isEstateSelected = false;
        }
    }
}