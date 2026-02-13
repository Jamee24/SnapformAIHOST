import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { ApiService } from 'src/services/apiService.service';
import { ALL_SITENAME_QUERY, ORGANIZATION_QUERY_FETCH } from '../../GraphQL/queries';
import { AttorneyEditUpsertInput, AttorneyUpsertInput } from 'modules/add-matter/src/lib/matterModel';
import { CREATE_ATTORNEY_FETCH, REASSIGN_ATTORNEY, UPDATE_ATTORNEY_FETCH } from '../../GraphQL/mutation';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { EventEmitter, Output } from '@angular/core';
import { ConfirmationComponent } from '../confirmation/confirmation.component';
import { map, Observable } from 'rxjs';




@Component({
    selector: 'app-add-attorney',
    standalone: true,
    imports: [ReactiveFormsModule, CommonModule, NgxMaskDirective],
    providers: [
        provideNgxMask()
    ],
    templateUrl: './add-attorney.component.html',
    styleUrls: ['./add-attorney.component.scss'],
})
export class AddAttorneyComponent implements OnInit {
    public OrganizationForm!: FormGroup;
    public submitted = false;
    isAddressValid: boolean;
    isRegisterationValid: boolean;
    isFirstNameValid: boolean;
    isLastNameValid: boolean;
    isSubmiitedButtonClicked: boolean = false;
    siteNameList: any;
    registrationNo: any;
    toast!: any;
    @Output() submitClicked = new EventEmitter<AttorneyEditUpsertInput>();
    @Output() attorneyAddedOrEdited: EventEmitter<void> = new EventEmitter<void>();
    matterData: any = [];
    checkInactive: boolean = false;
    attorneyRegistrationNo: any[];
    isRegistrationNoAlreadyPresent: boolean;


    readonly NoWhitespaceRegExp: RegExp = new RegExp("\\S");
    constructor(
        private dialogRef: MatDialogRef<AddAttorneyComponent>,
        private fb: FormBuilder,
        private _apiService: ApiService,
        private toastr: ToastrService,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private dialog: MatDialog
    ) {


        this.isFirstNameValid = true;
        this.isLastNameValid = true;
        this.isRegisterationValid = true;
        this.isAddressValid = true;
        this.attorneyRegistrationNo = [];
        this.isRegistrationNoAlreadyPresent = false;

        if (data == null) {
            this.initForm();
        } else {
            this.initFormNew()
        }

        this.getSiteNameByFetch();
        this.getAttorneyByFetch();

    }


    ngOnInit(): void {


    }

    get f() {
        return this.OrganizationForm.controls;
    }

    get organizationControl() {
        return (this.OrganizationForm.controls['attorney'] as FormGroup).controls;
    }

    get fullNameControl() {
        return (this.organizationControl['fullName'] as FormGroup).controls;
    }
    get addressControl() {
        return (this.organizationControl['address'] as FormGroup).controls;
    }
    get statusDescriptionControl() {
        return (this.organizationControl['statusDescription'] as FormGroup).controls;
    }

    initForm(): void {
        const organizationDetail = this.fb.group({
            id: [null],
            fullName: this.fb.group({
                firstName: ['', [Validators.required, Validators.pattern(this.NoWhitespaceRegExp)]],
                lastName: ['', [Validators.required, Validators.pattern(this.NoWhitespaceRegExp)]],
            }),
            phoneNumber: ['', [Validators.required, Validators.minLength(10)]],
            registration: ['', [Validators.required, Validators.maxLength(10)]],
            site: ['', [Validators.required]],
            address: this.fb.group({
                street: ['', [Validators.required]],
                city: [''],
                state: ['OH'],
                zipCode: ['', [Validators.required, Validators.minLength(5)]],

            }),
            statusDescription: this.fb.group({
                status: ['active']
            })
        });

        this.OrganizationForm = this.fb.group({
            attorney: organizationDetail,
        });



    }


    initFormNew(): void {
        const organizationDetail = this.fb.group({
            id: [null],
            fullName: this.fb.group({
                firstName: ['', [Validators.required]],
                lastName: ['', [Validators.required]],
            }),
            phoneNumber: ['', [Validators.required, Validators.minLength(10)]],
            registration: ['', [Validators.required, Validators.maxLength(10)]],
            site: ['', [Validators.required]],
            address: this.fb.group({
                street: ['', [Validators.required]],
                city: [''],
                state: ['OH'],
                zipCode: ['', [Validators.required, Validators.minLength(5)]],

            }),
            statusDescription: this.fb.group({
                status: ['active']
            })
        });

        this.OrganizationForm = this.fb.group({
            attorney: organizationDetail,
        });


        if (this.data) {

            // Split the full name into first name and last name
            const [firstName, ...lastNameArray] = this.data.name.split(' ');
            const lastName = lastNameArray.join(' ');

            this.OrganizationForm.patchValue({
                attorney: {
                    id: this.data.iid,
                    fullName: {
                        firstName: firstName,
                        lastName: lastName
                    },
                    phoneNumber: this.data.phoneNumber,
                    registration: this.data.registrationNo,
                    site: this.data.siteId,
                    address: {
                        street: this.data.address.streetAddress1,
                        city: this.data.address.city,
                        state: this.data.address.state,
                        zipCode: this.data.address.zipCode,
                        country: this.data.address.country
                    },
                    statusDescription: {
                        status: this.data.isActive ? "active" : "inactive"
                    }
                }
            });
        }

        // Set loading to false after 2 seconds
        setTimeout(() => {
            this._apiService.setLoading(false)
        }, 2000);


    }








    async onSubmit(): Promise<void> {
        this.isRegistrationNoAlreadyPresent = false;
        if (this.data == null) {
            this.submitted = true;
            this.isSubmiitedButtonClicked = false;
            if (this.OrganizationForm.invalid) {

                if (this.fullNameControl['firstName'].value == '') {
                    this.isAddressValid = false;
                    return;
                }
                else {
                    this.isAddressValid = true;
                }
                if (this.fullNameControl['lastName'].value == '') {
                    this.isAddressValid = false;
                    return;
                }
                else {
                    this.isAddressValid = true;
                }
                if (this.organizationControl['registration'].value != '' && this.organizationControl['registration'].value == "000000") {
                    this.isRegisterationValid = false;
                    this.isAddressValid = false;
                    return;
                }
                else {
                    this.isRegisterationValid = true;
                    this.isAddressValid = true;
                }
                if (this.addressControl['street'].value == '') {
                    this.isAddressValid = false;
                    return;
                }
                else {
                    this.isAddressValid = true;
                }
                this.isSubmiitedButtonClicked = true;
                this.submitted = false;

            } else {
                if (this.addressControl['street'].value == '') {
                    this.isSubmiitedButtonClicked = true;
                    this.isAddressValid = false;
                    this.submitted = false
                    return;
                }
                if (this.organizationControl['registration'].value != '' && this.organizationControl['registration'].value == "000000") {
                    this.isAddressValid = false;
                    this.isRegisterationValid = false;
                    this.isSubmiitedButtonClicked = true;
                    return;
                }
                else {
                    this.isRegisterationValid = true;
                    this.isAddressValid = true;
                }
                this.isAddressValid = true;;
                this.isSubmiitedButtonClicked = false;
                var matterModel = this.getModelBindings();
                console.log(this.attorneyRegistrationNo);

                const isAttorneyRegistrationNoPresent = this.attorneyRegistrationNo.filter((x: any) => x.registrationNo == matterModel.registrationNo);

                if (isAttorneyRegistrationNoPresent.length > 0) {
                    this.isRegistrationNoAlreadyPresent = true;
                    this.isRegisterationValid = false;
                    return;
                }
                else {
                    this.isRegistrationNoAlreadyPresent = false;
                    this.isRegisterationValid = true;
                }
                const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
                    method: 'POST',
                    headers: {
                        'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
                    },
                    body: JSON.stringify({
                        query: CREATE_ATTORNEY_FETCH,
                        variables: {
                            model: matterModel,
                        },
                    })
                })
                const rsponseBody = await response.json();
                if (rsponseBody.data.createAttorney != null) {
                    this.toast = {
                        message: 'Attorney Created Successfully!!',
                        title: 'Created',
                        type: "s",
                        ic: {
                            timeOut: 2500,
                            closeButton: true,
                        } as IndividualConfig,
                    };
                    this.toastr.success(
                        this.toast.message,
                        this.toast.title,
                        this.toast.ic,
                    );
                    this.closeDialog();
                    this.attorneyAddedOrEdited.emit();
                }
                else {
                    this.submitted = false;
                }
            }
        } else {



            if (this.checkInactive) {
                this.toast = {
                    message: 'Unable to Inactive Attorney!!',
                    title: 'Error',
                    type: "e",
                    ic: {
                        timeOut: 2500,
                        closeButton: true,
                    } as IndividualConfig,
                };
                this.toastr.error(this.toast.message, this.toast.title, this.toast.ic);
                this.closeDialog();
                this.attorneyAddedOrEdited.emit();
                return;
            }
            if (this.OrganizationForm.invalid) {
                const invalid = [];
                for (const name in this.OrganizationForm.controls) {
                    if (this.OrganizationForm.controls[name].invalid) {
                        invalid.push(name);
                    }
                }
                return;
            } else {

                var mattersModel = this.getModelBinding();



                const isAttorneyRegistrationNoPresent = this.attorneyRegistrationNo.filter((x: any) => x.registrationNo == mattersModel.registrationNo && x.iid != mattersModel.id);
                console.log(this.attorneyRegistrationNo);
                if (isAttorneyRegistrationNoPresent.length > 0) {
                    this.isRegistrationNoAlreadyPresent = true;
                    this.isRegisterationValid = false;
                    return;
                }
                else {
                    this.isRegistrationNoAlreadyPresent = false;
                    this.isRegisterationValid = true;
                }



                const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
                    method: 'POST',
                    headers: {
                        'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
                    },
                    body: JSON.stringify({
                        query: REASSIGN_ATTORNEY,
                        variables: {
                            model: mattersModel,
                            matterData: this.matterData
                        },
                    })
                });
                const rsponseBody = await response.json();
                if (rsponseBody.data.updateAttorney != null) {
                    this.toast = {
                        message: 'Attorney Updated Successfully!!',
                        title: 'Created',
                        type: "s",
                        ic: {
                            timeOut: 2500,
                            closeButton: true,
                        } as IndividualConfig,
                    };
                    this.toastr.success(
                        this.toast.message,
                        this.toast.title,
                        this.toast.ic,
                    );
                    this.closeDialog();
                    this.attorneyAddedOrEdited.emit();

                    this.submitClicked.emit(this.OrganizationForm.value);
                }
            }

        }


    }




    getModelBinding(): AttorneyEditUpsertInput {
        const model = new AttorneyEditUpsertInput();
        model.id = this.data.iid
        model.name = this.fullNameControl['firstName'].value + " " + this.fullNameControl['lastName'].value;
        model.phoneNumber = this.organizationControl['phoneNumber'].value;
        model.registrationNo = this.organizationControl['registration'].value;
        model.siteId = this.organizationControl['site'].value;
        model.address.city = this.addressControl['city'].value;
        model.address.state = this.addressControl['state'].value;
        model.address.streetAddress1 = this.addressControl['street'].value;
        model.address.zipCode = this.addressControl['zipCode'].value;
        model.isActive = this.statusDescriptionControl['status'].value == "inactive" ? false : true;
        return model;
    }


    getModelBindings(): AttorneyUpsertInput {
        const model = new AttorneyUpsertInput();
        model.name = this.fullNameControl['firstName'].value + " " + this.fullNameControl['lastName'].value;
        model.phoneNumber = this.organizationControl['phoneNumber'].value;
        model.registrationNo = this.organizationControl['registration'].value;
        model.siteId = this.organizationControl['site'].value;
        model.address.city = this.addressControl['city'].value;
        model.address.state = this.addressControl['state'].value;
        model.address.streetAddress1 = this.addressControl['street'].value;
        model.address.zipCode = this.addressControl['zipCode'].value;
        model.isActive = this.statusDescriptionControl['status'].value == "inactive" ? false : true;
        return model;
    }





    // ===========================UPDATE ATTORNEY FETCH ENDS====================


    validateNo(e: any): boolean {
        const charCode = e.which ? e.which : e.keyCode;
        if (charCode > 31 && (charCode < 48 || charCode > 57)) {
            return false
        }
        return true
    }
    public async getSiteNameByFetch() {

        const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
            },
            body: JSON.stringify({
                query: ALL_SITENAME_QUERY

            })
        })
        const rsponseBody = await response.json();
        this.siteNameList = rsponseBody.data.locationList;
        const location = this.data && this.data.siteId ? this.siteNameList.find((site: any) => site.iid === this.data.siteId) : this.siteNameList[0].iid;
        this.organizationControl['site'].patchValue(location.iid);
    }


    closeDialog() {
        this.dialogRef.close();
    }

    openConfirmationDialog(item: any): Observable<any> {
        const dialogRef = this.dialog.open(ConfirmationComponent, {
            width: '720px',
            height: 'auto',
            data: {
                ...item,
                action: 'Inactive'
            }
        });
        return dialogRef.afterClosed().pipe(
            map(res => {
                if (res && res.result) {
                    return res;
                }
                return null;
            })
        );
    }

    async changeStatus() {
        if (this.data && this.data.isActive) {
            const confirmation = await this.openConfirmationDialog(this.data).toPromise();
            if (!confirmation) {
                this.checkInactive = true;
                return;
            }
            this.matterData = confirmation.reassignedAttorney;
            this.checkInactive = false;
        }
    }

    public async getAttorneyByFetch() {

        const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
            },
            body: JSON.stringify({
                query: ORGANIZATION_QUERY_FETCH

            })
        })
        const rsponseBody = await response.json();
        if (rsponseBody.data != null && rsponseBody.data.attorneyList != null && rsponseBody.data.attorneyList.nodes != null)
            this.attorneyRegistrationNo = rsponseBody.data.attorneyList.nodes;
    }

    public async checkForRegistrationNo() {
        console.log(this.data);
        console.log(this.attorneyRegistrationNo);
        let registrationNo = this.organizationControl["registration"].value;
        if (registrationNo == null || registrationNo == "") {
            return;
        }
        if (this.data == null) {
            const isAttorneyRegistrationNoPresent = this.attorneyRegistrationNo.filter((x: any) => x.registrationNo == registrationNo);

            if (isAttorneyRegistrationNoPresent.length > 0) {
                this.isRegistrationNoAlreadyPresent = true;
                this.isRegisterationValid = false;
                return;
            }
            else {
                this.isRegistrationNoAlreadyPresent = false;
                this.isRegisterationValid = true;
            }
        }
        else {
            const isAttorneyRegistrationNoPresent = this.attorneyRegistrationNo.filter((x: any) => x.registrationNo == registrationNo && x.iid != this.data.iid);

            if (isAttorneyRegistrationNoPresent.length > 0) {
                this.isRegistrationNoAlreadyPresent = true;
                this.isRegisterationValid = false;
                return;
            }
            else {
                this.isRegistrationNoAlreadyPresent = false;
                this.isRegisterationValid = true;
            }
        }
    }

}
