import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { NumericDirective } from 'src/app/core/directives/numeric.directive';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { ALL_COURTS_QUERY, ORGANIZATION_MATTERS_QUERY_FETCH } from 'modules/matter/src/lib/GraphQL/queries';
import { AdminService } from 'modules/matter/src/lib/services/admin.service';
import { SearchableDropdownComponent, ToastService } from '@kingprobate/modules/shared/ui';
import { GuardianshipService } from '../guardianship.service';
import { CREATE_GUARDIANSHIP_FETCH } from 'modules/matter/src/lib/GraphQL/mutation';
import { COUNTIES, STATES } from '../guardianship.constant';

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
    selector: 'kingprobate-guard-matter-modal',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, NumericDirective, NgxMaskDirective, SearchableDropdownComponent],
    providers: [
        provideNgxMask()
    ],
    templateUrl: './guard-matter-modal.component.html',
    styleUrls: ['./guard-matter-modal.component.scss'],
})
export class GuardMatterModalComponent implements OnInit {

    guardianshipForm!: FormGroup;
    submitted: boolean = false;
    courts: any = [];
    attorneys: any = [];
    guardianships: any = [];
    guardTypes = ['Estate', 'Person', 'Both'];
    types = ['Minor', 'Incompetent'];
    states = STATES;
    counties = COUNTIES
    isEstateSelected: boolean;
    constructor(
        public dialogRef: MatDialogRef<GuardMatterModalComponent>,
        private adminService: AdminService,
        private toastService: ToastService,
        private guardianService: GuardianshipService,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ) { this.isEstateSelected = false; }

    ngOnInit(): void {
        this.getAttorneys();
        this.getCourts()
        this.createForm();
        this.guardianships = this.data.guardList;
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

    onStateSelect(event: any) {
        if(event === 'OH') {
            this.guardianshipForm.get('county')?.patchValue('Franklin');
        } else {
            this.guardianshipForm.get('county')?.patchValue('');
        }
        this.guardianshipForm.get('state')?.patchValue(event);
    }

    onAttorneySelect(event: any) {
        this.guardianshipForm.get('attorneyId')?.patchValue(event);
    }

    onCourtSelect(event: any) {
        this.guardianshipForm.get('courtId')?.patchValue(event);
    }

    onCountySelect(event: any) {
        this.guardianshipForm.get('county')?.patchValue(event);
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

    changeLimited() {
        if (!this.guardianshipForm.value.isLimited) {
            this.guardianshipForm.patchValue({
                isInterim: false,
                isEmergency: false
            });
        }
    }

    createForm() {
        this.guardianshipForm = new FormGroup({
            guardianshipType: new FormControl(this.data.guardianshipType),
            type: new FormControl(this.data.type == undefined ? 'Minor' : this.data.type),
            isLimited: new FormControl(false),
            isInterim: new FormControl(false),
            isEmergency: new FormControl(false),
            clientFirstName: new FormControl('', [Validators.required]),
            clientMiddleName: new FormControl(''),
            clientLastName: new FormControl('', [Validators.required]),
            emailAddress: new FormControl('', [Validators.required, customEmailValidator()]),
            primaryPhoneNumber: new FormControl('', [Validators.required, Validators.maxLength(14)]),
            streetAddress: new FormControl(''),
            city: new FormControl(''),
            state: new FormControl('OH'),
            county: new FormControl('Franklin'),
            zipCode: new FormControl('', [Validators.minLength(5)]),
            postOffice: new FormControl('', [Validators.required]),
            matterName: new FormControl('', [Validators.required]),
            guardianshipId: new FormControl(null, [Validators.required, Validators.minLength(4), Validators.maxLength(12)]),
            courtId: new FormControl(''),
            attorneyId: new FormControl(''),
        });

        if (this.data.guardianshipType === 'Estate') {
            this.guardianshipForm.get("type")?.disable();
            this.guardianshipForm.get("type")?.setValue(null);
            this.isEstateSelected = true;
        }
    }

    validateString(e: any): boolean {
        const charCode = e.which ? e.which : e.keyCode;
        if (charCode > 31 && (charCode < 48 || charCode > 57)) {
            return true
        }
        return false
    }

    get checkLimited() {
        return this.guardianshipForm.get('isLimited')?.value;
    }

    closeDialog() {
        this.dialogRef.close(false);
    }

    onSubmit() {
        if (this.guardianshipForm.invalid) {
            this.toastService.error('Please fill out all required fields before submitting. Thank you!', 'Error');
            return;
        }
        const payload = this.generatePayload();
        const isDuplicate = this.guardianships.some((guardian: any) =>
            guardian.guardianshipId.toLowerCase() === payload.guardianshipId.toLowerCase()
        );
        if (isDuplicate) {
            this.toastService.error('Matter ID already exists', 'Error');
            return;
        }
        if (!payload.isLimited) {
            payload.isInterim = false;
            payload.isEmergency = false;
        }
        this.submitted = true;
        this.addGuardianship(payload);
    }

    addGuardianship(payload: any) {
        this.guardianService.addGuardianship(CREATE_GUARDIANSHIP_FETCH, payload).subscribe({
            next: (response) => {
                if (response.data.createGuardianship.id) {
                    this.submitted = false;
                    this.toastService.success('Matter Created Successfully', 'Success');
                    this.dialogRef.close({ added: true });
                } else {
                    this.submitted = false;
                    this.toastService.error('Something went wrong', 'Error');
                    this.closeDialog();
                }
            },
            error: (error) => {
                this.submitted = false;
                this.toastService.error('Something went wrong', 'Error');
                this.closeDialog();
            }
        });
    }

    generatePayload() {
        const trimmedFirstName = this.guardianshipForm.value.clientFirstName.trim()
        const trimmedMiddletName = this.guardianshipForm.value.clientMiddleName.trim()
        const trimmedLastName = this.guardianshipForm.value.clientLastName.trim()
        const trimmedEmail = this.guardianshipForm.value.emailAddress.trim()
        const trimmedStreetAddress = this.guardianshipForm.value.streetAddress?.trim()
        const trimmedCity = this.guardianshipForm.value.city?.trim()
        const trimmedPostOffice = this.guardianshipForm.value.postOffice?.trim()
        const trimmedMatterName = this.guardianshipForm.value.matterName?.trim()
        const trimmedCounty = this.guardianshipForm.value.county?.trim()
        const payload: any = {
            accountingSurveyFillingDate: "",
            openingSurveyFillingDate: "",
            inventorySurveyFillingDate: "",
            guardianshipType: this.guardianshipForm.value.guardianshipType,
            type: this.guardianshipForm.value.type,
            matterName: trimmedMatterName,
            clientFirstName: trimmedFirstName,
            clientMiddleName: trimmedMiddletName,
            clientLastName: trimmedLastName,
            emailAddress: trimmedEmail,
            primaryPhoneNumber: this.guardianshipForm.value.primaryPhoneNumber,
            streetAddress: trimmedStreetAddress,
            city: trimmedCity,
            county: trimmedCounty,
            state: this.guardianshipForm.value.state,
            country: "",
            zipCode: this.guardianshipForm.value.zipCode,
            status: "active",
            isArchive: false,
            attorneyId: this.guardianshipForm.value.attorneyId,
            courtId: this.guardianshipForm.value.courtId,
            guardianshipId: this.guardianshipForm.value.guardianshipId,
            judgeId: null,
            stage: "Opening",
            stageStatus: "Survey",
            wardStreetAddress: null,
            wardCity: null,
            wardState: null,
            wardCountry: null,
            wardZipCode: null,
            wardStatus: null,
            wardCounty: null,
            isEmergency: this.guardianshipForm.value.isEmergency,
            isInterim: this.guardianshipForm.value.isInterim,
            isLimited: this.guardianshipForm.value.isLimited,
            postOffice: trimmedPostOffice
        }
        return payload;
    }

    guardianshipTypeChanged(event: any) {
        if (event.target.value === 'Estate') {
            this.guardianshipForm.get("type")?.disable();
            this.guardianshipForm.get("type")?.setValue(null);
            this.isEstateSelected = true;
        } else {
            this.guardianshipForm.get("type")?.enable();
            this.isEstateSelected = false;
        }
    }

}