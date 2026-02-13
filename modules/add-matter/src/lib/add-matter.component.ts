import { Component, EventEmitter, Inject, OnInit, Output, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { IconsComponent } from '@kingprobate/modules/icons';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { IDialogData, IMatter } from './matter';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { MatterUpsertInput, } from '../../../models/matterUpsertInput';
import { CREATE_MATTER_FETCH } from '../../../matter/src/lib/GraphQL/mutation';
import { ALL_ATTORNEY_QUERY, ALL_COURTS_QUERY, ALL_MATTERS_QUERY_FETCH_MATTERID, GET_COURT_BY_ZIPCODE } from '../../../matter/src/lib/GraphQL/queries';
import { ApiService } from "../../../../src/services/apiService.service";
import { CurrentUserService } from '../../../../src/services/current-user.service';
import { MatterIdModel } from './matterModel';
import { SearchableDropdownComponent } from '@kingprobate/modules/shared/ui';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TrimInputDirective } from 'modules/auth/src/lib/dir/trimInput';
import { NumericDirective } from 'src/app/core/directives/numeric.directive';

@Component({
    selector: 'app-add-matter',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, IconsComponent, NumericDirective, TrimInputDirective, MatDialogModule, MatInputModule, NgxMaskDirective, SearchableDropdownComponent, MatTooltipModule],
    providers: [
        provideNgxMask()
    ],
    templateUrl: './add-matter.component.html',
    styleUrls: ['./add-matter.component.scss'],
    encapsulation: ViewEncapsulation.None,
})
export class AddMatterComponent implements OnInit {
    isMatterIdAlreadyPresent: boolean = false;
    matterIdCollection!: MatterIdModel[];
    isSubmiitedButtonClicked: boolean = false;
    toast!: any;
    attorneyList: any;
    selectedAttorney: any[] = [];
    selectedCourt: any[] = [];
    courtList: any;
    isAttorneyTouched: boolean = false;
    isLoadingCourts: boolean = false;
    @Output() submitClicked = new EventEmitter<IMatter>();
    public matterForm!: FormGroup;
    public submitted = false;

    constructor(
        private readonly fb: FormBuilder,
        @Inject(MAT_DIALOG_DATA) public data: IDialogData,
        private readonly toastr: ToastrService,
        private readonly _apiService: ApiService,
        private readonly currentUserService: CurrentUserService
    ) {
        this.getCourtsByFetch();
        this.getAttorneyByFetch();
        this.initForm();
    }
    
    ngOnInit(): void {
        this.getListByFetch();
        this.getCourtsByFetch().then(() => this.getCourtByZipcode());
    }

    get f() {
        return this.matterForm.controls;
    }
    get clientControl() {
        return (this.matterForm.controls['client'] as FormGroup).controls;
    }
    get matterControl() {
        return (this.matterForm.controls['matter'] as FormGroup).controls;
    }
    get fullNameControl() {
        return (this.clientControl['fullName'] as FormGroup).controls;
    }

    initForm(): void {
        const clientDetail = this.fb.group({
            id: [null],
            fullName: this.fb.group({
                firstName: ['', [Validators.required]],
                middleName: [''],
                lastName: ['', [Validators.required]],

            }),
            email: ['', [Validators.required, Validators.email, Validators.pattern(/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,4})+$/)]],
            phoneNumber: ['', [Validators.required, Validators.minLength(10)]],
        });

        const matterDetail = this.fb.group({
            matterName: ['', [Validators.required]],
            matterId: [null, [Validators.required, Validators.minLength(4), Validators.maxLength(12)]],
            courtName: ['Franklin Co. Probate Court'],
            assignedAttorney: [''],
            signingAuthority: ['ATTORNEY'],
        });

        this.matterForm = this.fb.group({
            client: clientDetail,
            matter: matterDetail,
        });
    }

    restrictInput(event: KeyboardEvent): void {
        const allowedSpecialCharacters = ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')', '_', '+', '=', '{', '}', '[', ']', ':', ';', '"', "'", '<', '>', ',', '.', '?', '/', '\\', '|', '`', '~'];
      
        // Allow navigation keys, delete, backspace, and tab
        if (
          ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.key)
        ) {
          return;
        }
      
        // Allow alphabets (A-Z, a-z)
        if (/^[a-zA-Z]$/.test(event.key)) {
          return;
        }
      
        // Allow numbers (0-9)
        if (/^[0-9]$/.test(event.key)) {
          return;
        }
      
        // Allow specific symbols (-, ., ,)
        if (['-', '.', ','].includes(event.key)) {
          return;
        }
      
        // Allow predefined special characters
        if (allowedSpecialCharacters.includes(event.key)) {
          return;
        }
      
        // Prevent input if none of the above conditions are met
        event.preventDefault();
    }

    async onSubmit(): Promise<void> {

        if (this.submitted) {

            return;
        }
        var model =
            this.toast = {
                message: 'Matter Created Successfully!!',
                title: 'Created',
                type: "s",
                ic: {
                    timeOut: 2500,
                    closeButton: true,
                } as IndividualConfig,
            };

        if (this.submitted) {
            this.submitted = false;
            return;
        }
        this.submitted = true;

        if (this.matterForm.invalid) {
            this.isSubmiitedButtonClicked = true;
            this.submitted = false;
           
        } else {
            this.isSubmiitedButtonClicked = false;
            var matterModel = this.getModelBinding();

            const isMatterIdPresent = this.matterIdCollection.filter(x => x.matterId == matterModel.matterId)
            if (isMatterIdPresent.length != 0) {
                this.isMatterIdAlreadyPresent = true;
                this.submitted = false;
                return;
            }

            try {
                const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
                    method: 'POST',
                    headers: {
                        'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
                    },
                    body: JSON.stringify({
                        query: CREATE_MATTER_FETCH,
                        variables: {
                            model: matterModel,
                        },
                    })
                })
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                const rsponseBody = await response.json();
                
                if (rsponseBody?.data?.createMatter != null) {
                    this.toastr.success(
                        this.toast.message,
                        this.toast.title,
                        this.toast.ic,
                    );
                    this.submitClicked.emit(this.matterForm.value);
                } else {
                    this.toastr.error('Failed to create matter. Please try again.', 'Error');
                }
            } catch (error) {
                console.error('Error creating matter:', error);
                this.toastr.error('An error occurred while creating the matter.', 'Error');
            } finally {
                this.submitted = false;
            }
        }

    }


    getModelBinding(): MatterUpsertInput {
        var model = new MatterUpsertInput();
        model.matterName = this.matterControl['matterName'].value;
        model.matterId = this.matterControl['matterId'].value;
        model.courtId = this.matterControl['courtName'].value;
        model.attorneyId = this.matterControl['assignedAttorney'].value;
        model.clientFirstName = this.fullNameControl['firstName'].value;
        model.clientMiddleName = this.fullNameControl['middleName'].value;
        model.clientLastName = this.fullNameControl['lastName'].value;
        model.emailAddress = this.clientControl['email'].value;
        model.primaryPhoneNumber = this.clientControl['phoneNumber'].value;
        model.signingAuthority = this.matterControl['signingAuthority'].value;
        model.judgeId = '';
        model.isArchive = false;
        model.stage = "Opening";
        model.stageStatus = "Survey";
        return model;
    }

    async getAttorneyByFetch() {
        const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
            },
            body: JSON.stringify({
                query: ALL_ATTORNEY_QUERY
            })
        })
        const rsponseBody = await response.json();
        this.attorneyList = rsponseBody.data.attorneyList.nodes;
        this.attorneyList = this.attorneyList.filter((attorney: any) => attorney.isActive);
        this.selectedAttorney = this.attorneyList.filter((x: any) => x.name === "Philip A. Kings");    
        //var index = this.attorneyList.findIndex(((x: { name: string; }) => x.name == "Philip A. King"));
        this.matterControl['assignedAttorney'].patchValue(this.selectedAttorney[0]?.iid);
    }


    public async getCourtsByFetch() {
        const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
            },
            body: JSON.stringify({
                query: ALL_COURTS_QUERY

            })
        })
        const rsponseBody = await response.json();
        this.courtList = rsponseBody.data.courtFileList;
        this.selectedCourt = this.courtList.filter((court: any) => court.name === "Franklin Co. Probate Court")
        this.matterControl['courtName'].patchValue(this.selectedCourt[0]?.iid);
    }

    private async getCourtByZipcode(): Promise<void> {
        this.isLoadingCourts = true;
        const currentUser    = this.currentUserService.getCurrentUser();
        const tenantAddress  = currentUser?.tenantAddress || '';
        const zipcode = this.extractZipcodeFromAddress(tenantAddress);
        
        if (!zipcode) {
            this.selectedCourt = this.courtList.filter((court: any) => court.name === "Franklin Co. Probate Court");
            this.matterControl['courtName'].patchValue(this.selectedCourt[0]?.iid);
            this.isLoadingCourts = false;
            return;
        }

        try {
            const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
                method: 'POST',
                headers: {
                    'content-type': 'application/json',
                    tenantId: this._apiService.ConfigurationModel.tenantId,
                    Authorization: 'Bearer ' + this._apiService.ConfigurationModel.token
                },
                body: JSON.stringify({
                    query: GET_COURT_BY_ZIPCODE,
                    variables: { input: { zipCode: zipcode } }
                })
            });

            if (response.ok) {
                const responseBody = await response.json();
                if (responseBody?.data?.courtByCounty) {
                    const courtFromZip = responseBody.data.courtByCounty;
                    const foundCourt = this.courtList.find((court: any) => court.iid === courtFromZip.courtId);
                    if (foundCourt) {
                        this.selectedCourt = [foundCourt];
                        this.matterControl['courtName'].patchValue(foundCourt.iid);
                    } else {
                        this.selectedCourt = this.courtList.filter((court: any) => court.name === "Franklin Co. Probate Court");
                        this.matterControl['courtName'].patchValue(this.selectedCourt[0]?.iid);
                    }
                } else {
                    this.selectedCourt = this.courtList.filter((court: any) => court.name === "Franklin Co. Probate Court");
                    this.matterControl['courtName'].patchValue(this.selectedCourt[0]?.iid);
                }
            }
        } catch (error) {
            console.error('Error fetching court by zipcode:', error);
            this.selectedCourt = this.courtList.filter((court: any) => court.name === "Franklin Co. Probate Court");
            this.matterControl['courtName'].patchValue(this.selectedCourt[0]?.iid);
        } finally {
            this.isLoadingCourts = false;
        }
    }

    private extractZipcodeFromAddress(address: string): string {
        if (!address) {
            return '';
        }
        const match = address.match(/(\d{5}(?:-\d{4})?)/);
        return match ? match[1] : '';
    }

    _keyUp(e: any) {
        const charCode = e.which ? e.which : e.keyCode;

        if (charCode > 31 && (charCode < 48 || charCode > 57)) {
            return false;
        }
        var matterModel = this.getModelBinding();
        var matterId = matterModel.matterId + e.key;
        const isMatterIdPresent = this.matterIdCollection.filter(x => x.matterId == matterId)
        if (isMatterIdPresent.length != 0) {
            this.isMatterIdAlreadyPresent = true;
        }
        else {
            this.isMatterIdAlreadyPresent = false;
        }
        return true;
    }

    onChangeMatterId() {
        this.isMatterIdAlreadyPresent = false;
    }

    validateNo(e: any): boolean {
        const charCode = e.which ? e.which : e.keyCode;
        if (charCode > 31 && (charCode < 48 || charCode > 57)) {
            return false
        }
        return true
    }

    validateString(e: any): boolean {
        const charCode = e.which ? e.which : e.keyCode;
        if (charCode > 31 && (charCode < 48 || charCode > 57)) {
            return true
        }
        return false
    }

    async getListByFetch() {
        const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
            },
            body: JSON.stringify({
                query: ALL_MATTERS_QUERY_FETCH_MATTERID
            })
        })
        const rsponseBody = await response.json();
        this.matterIdCollection = rsponseBody.data.mattersList.nodes;
    }

    phoneNumberValidator(): ValidatorFn {
        return (control: AbstractControl): { [key: string]: any } | null => {
            const valid = /^\d{10}$/.test(control.value);

            return valid ? null : { 'invalidPhoneNumber': { value: control.value } };
        };
    }

    onCourtSelect(value: any): void {
        this.matterControl['courtName'].patchValue(value)
    }

    onAttorneySelect(value: any): void {
        this.matterControl['assignedAttorney'].patchValue(value);
        this.isAttorneyTouched = true;
        this.matterControl['assignedAttorney'].markAsTouched();
    }

    onAttorneyDropdownInteraction(): void {
        this.isAttorneyTouched = true;
        this.matterControl['assignedAttorney'].markAsTouched();
    }
}

export class OptionList {

    constructor() {
        this.option = "";
        this.value = "";
    }

    option: string;
    value: string;
}