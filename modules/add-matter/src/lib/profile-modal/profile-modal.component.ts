import { Component, EventEmitter, Inject, OnDestroy, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IconsComponent } from '@kingprobate/modules/icons';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { ActivatedRoute } from '@angular/router';
import { IDialogData, IMatterClientDetail } from '../matter';
import { matterDetails } from '../../../../models/matterModel';
import { Apollo } from 'apollo-angular';
import { UPDATE_MATTER_FETCH } from '../../../../matter/src/lib/GraphQL/mutation';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { MatterEditUpsertInput } from '../../../../models/matterUpsertInput';
import { ALL_ATTORNEY_QUERY, ALL_COURTS_QUERY } from '../../../../matter/src/lib/GraphQL/queries';
import { ApiService } from '../../../../../src/services/apiService.service';
import { SearchableDropdownComponent } from '@kingprobate/modules/shared/ui';
import { STATES } from '../matter.constants';
import { OptionList } from '../add-matter.component';
import { NumericDirective } from 'src/app/core/directives/numeric.directive';
import { TrimInputDirective } from 'modules/auth/src/lib/dir/trimInput';

@Component({
    selector: 'app-profile-modal',
    standalone: true,
    providers: [
        provideNgxMask()
    ],
    imports: [CommonModule, ReactiveFormsModule, NumericDirective, TrimInputDirective, IconsComponent, MatDialogModule, MatInputModule, NgxMaskDirective, SearchableDropdownComponent],
    templateUrl: './profile-modal.component.html',
    styleUrls: ['./profile-modal.component.scss'],
})
export class ProfileModalComponent implements OnInit {
    countyList: OptionList[] = [];
    isAddressValid: boolean;
    toast!: any;
    attorneyList: any;
    emailPattern: string;
    courtList: any;
    @Output() submitClicked = new EventEmitter<IMatterClientDetail>();
    public profileForm!: FormGroup;
    public submitted = false;
    matterDetail!: matterDetails;
    states = STATES
    originalStateValue: any = "";
    originalCountyValue: string = "";
    constructor(
        private fb: FormBuilder,
        private activatedRoute: ActivatedRoute,
        @Inject(MAT_DIALOG_DATA) public data: IDialogData,
        private apollo: Apollo,
        private toastr: ToastrService,
        private _apiService: ApiService
    ) {
        
        this.matterDetail = this.data.value;
        this.countyNameDropDown();
        this.initForm();
        this.patchValue();
        // this.getAttorneyByFetch();
        // this.getCourtsByFetch();
        this.emailPattern = '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z0-9]{2,4}$';;
        this.isAddressValid = true;
    }
    ngOnInit(): void {
    }

    get f() {
        return this.profileForm.controls;
    }
    get fullNameControl() {
        return (this.f['fullName'] as FormGroup).controls;
    }

    get emailControl() {
        return this.profileForm.get('email');
      }

      get phoneNumberControl() {
        return this.profileForm.get('phoneNumber');
      }
   
   

    initForm(): void {
        this.profileForm = this.fb.group({
            id: [null],
            fullName: this.fb.group({
                firstName: ['', [Validators.required]],
                middleName: [''],
                lastName: ['', [Validators.required]],
            }),
            email: ['', [
                Validators.required,
                Validators.pattern(/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z0-9]{2,4}$/),
            ]],
            phoneNumber: ['', [
                Validators.required,
                Validators.maxLength(14),
                Validators.minLength(10),
            ]],
            address: this.fb.group({
                street: [''],
                city: [''],
                state: ['OH'],
                zipCode: ['', [Validators.minLength(5)]],
                country: ['US'],
                county: [''],
                postalOffice:['']
            }),
        });
    }

    async onSubmit(): Promise<void> {

        this.submitted = true;
        this.toast = {
            message: 'Matter Updated Successfully!!',
            title: 'Updated',
            type: "s",
            ic: {
                timeOut: 2500,
                closeButton: true,
            } as IndividualConfig,
        };

        if (this.profileForm.invalid) {
            return;
        } else {
            var matterModel = this.getModelBinding();

            const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
                method: 'POST',
                headers: {
                    'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
                },
                body: JSON.stringify({
                    query: UPDATE_MATTER_FETCH,
                    variables: {
                        model: matterModel,
                    },
                })
            });
            const rsponseBody = await response.json();
            if (rsponseBody.data.updateMatter != null) {
                this.toastr.success(
                    this.toast.message,
                    this.toast.title,
                    this.toast.ic,
                );
                location.reload();
                this.submitClicked.emit(this.profileForm.value);
            }
        }
    }


    patchValue(): void {
        this._apiService.setLoading(true)
        
        const contactInfo = this.matterDetail.openingSurvey?.decedentContactInformation;
        const client = this.matterDetail.client;
        
        // Priority: decedentContactInformation, Fallback: client
        
        // Get primary email with fallback
        let primaryEmail: any = '';
        if (contactInfo && contactInfo.emails && contactInfo.emails.length > 0) {
            const primaryEmailObj = contactInfo.emails.find(email => email.isPrimary === true);
            primaryEmail = primaryEmailObj ? primaryEmailObj.emailAddress : contactInfo.emails[0].emailAddress;
        } else if (client && client.emailAddress) {
            primaryEmail = client.emailAddress;
        }
        
        // Get primary phone number with fallback
        let primaryPhone: any = '';
        if (contactInfo && contactInfo.phoneNumbers && contactInfo.phoneNumbers.length > 0) {
            const primaryPhoneObj = contactInfo.phoneNumbers.find(phone => phone.isPrimary === true);
            primaryPhone = primaryPhoneObj ? primaryPhoneObj.phoneNumber : contactInfo.phoneNumbers[0].phoneNumber;
        } else if (client && client.primaryPhoneNumber) {
            primaryPhone = client.primaryPhoneNumber;
        }
        
        // Get primary address with fallback
        let primaryAddress = null;
        if (contactInfo && contactInfo.addresses && contactInfo.addresses.length > 0) {
            primaryAddress = contactInfo.addresses.find(address => address.isPrimary === true) || contactInfo.addresses[0];
        }
        
        // Get name fields with fallback
        const firstName = (contactInfo && contactInfo.firstName) || (client && client.firstName) || '';
        const middleName = (contactInfo && contactInfo.middleName) || (client && client.middleName) || '';
        const lastName = (contactInfo && contactInfo.lastName) || (client && client.lastName) || '';
        
        // Patch form values
        this.profileForm.patchValue({ email: primaryEmail });
        this.profileForm.patchValue({ phoneNumber: primaryPhone });
        this.profileForm.patchValue({ id: this.matterDetail.iid });
        this.profileForm.patchValue({ id: this.matterDetail.id });
        this.profileForm.patchValue({ fullName: { firstName: firstName } });
        this.profileForm.patchValue({ fullName: { middleName: middleName } });
        this.profileForm.patchValue({ fullName: { lastName: lastName } });
        
        // Address handling with priority and fallback
        if (primaryAddress) {
            // Use decedentContactInformation address as priority
            this.profileForm.patchValue({ address: { country: primaryAddress.country || (client && client.country) || '' } });
            this.profileForm.patchValue({ address: { street: primaryAddress.streetAddress1 || (client && client.streetAddress) || '' } });
            this.profileForm.patchValue({ address: { city: primaryAddress.city || (client && client.city) || '' } });
            this.profileForm.patchValue({ address: { state: primaryAddress.state || (client && client.state) || '' } });
            this.profileForm.patchValue({ address: { zipCode: primaryAddress.zipCode || (client && client.zipCode) || '' } });
            this.profileForm.patchValue({ address: { county: (client && client.county) || '' } });
            this.profileForm.patchValue({ address: { postalOffice: (client && client.postalOffice) || '' } });
            
            this.originalStateValue = primaryAddress.state || (client && client.state) || '';
            this.originalCountyValue = (client && client.county) || '';
        } else if (client) {
            // Fallback to client address if no decedentContactInformation address
            this.profileForm.patchValue({ address: { country: client.country || '' } });
            this.profileForm.patchValue({ address: { street: client.streetAddress || '' } });
            this.profileForm.patchValue({ address: { city: client.city || '' } });
            this.profileForm.patchValue({ address: { state: client.state || '' } });
            this.profileForm.patchValue({ address: { zipCode: client.zipCode || '' } });
            this.profileForm.patchValue({ address: { county: client.county || '' } });
            this.profileForm.patchValue({ address: { postalOffice: client.postalOffice || '' } });

            this.originalStateValue = client.state || '';
            this.originalCountyValue = client.county || '';
        }

        setTimeout(() => {
            this._apiService.setLoading(false)
        }, 2000)
    }

    saveChanges() {
    }


    get addressControl() {
        return (this.profileForm.controls['address'] as FormGroup).controls;
    }

   

    getModelBinding(): MatterEditUpsertInput {
        var model = new MatterEditUpsertInput();
        model.id = this.matterDetail.iid;
        model.matterType = this.matterDetail.matterType;
        model.matterName = this.matterDetail.matterName;
        model.attorneyId = this.matterDetail.attorneyId;
        model.courtId = this.matterDetail.courtId;
        model.stage = this.matterDetail.stage;
        model.stageStatus = this.matterDetail.stageStatus;
        model.matterId = this.matterDetail.matterId;
        model.judgeId = this.matterDetail.judgeId != null ? this.matterDetail.judgeId : '';
        model.clientFirstName = this.fullNameControl['firstName'].value.trim();
        model.clientMiddleName = this.fullNameControl['middleName'].value.trim();
        model.clientLastName = this.fullNameControl['lastName'].value.trim();
        model.emailAddress = this.f['email'].value;
        model.city = this.profileForm.controls['address'].value.city.trim();
        model.state = this.profileForm.controls['address'].value.state;
        model.streetAddress = this.profileForm.controls['address'].value.street.trim();
        model.zipCode = this.profileForm.controls['address'].value.zipCode;
        model.county = this.profileForm.controls['address'].value.county;
        model.primaryPhoneNumber = this.profileForm.controls['phoneNumber'].value;
        model.country = this.profileForm.controls['address'].value.country;
        model.postalOffice = this.profileForm.controls['address'].value.postalOffice;
        model.isArchive = false;
        model.createdOn = this.matterDetail.createdOn;
        model.stage = this.matterDetail.stage;
        model.stageStatus = this.matterDetail.stageStatus;
        model.dateOfDeath = this.matterDetail.dateOfDeath;
        model.dateOfBirth = this.matterDetail.dateOfBirth;
        model.caseNumber = this.matterDetail.caseNumber;

        // model.matterCountry = this.matterDetail.matterCountry;
        model.openingSurveyFillingDate = this.matterDetail.openingSurveyFillingDate;
        model.inventorySurveyFillingDate = this.matterDetail.inventorySurveyFillingDate;
        model.accountingSurveyFillingDate = this.matterDetail.accountingSurveyFillingDate;
        model.eFilingToggle = this.matterDetail.eFilingToggle;
        model.docketField = this.matterDetail.docketField;
        model.signingAuthority = this.matterDetail.signingAuthority;
        model.matterPostalOffice = this.matterDetail.openingSurvey.decedentInformation.decedentAddress.postalOffice
        model.matterZipCode = this.matterDetail.openingSurvey.decedentInformation.decedentAddress.zipCode
        model.matterCounty = this.matterDetail.openingSurvey.decedentInformation.decedentAddress.county
        model.matterState = this.matterDetail.openingSurvey.decedentInformation.decedentAddress.state || 'OH'
        model.matterStreetAddress = this.matterDetail.openingSurvey.decedentInformation.decedentAddress.streetAddress1
        model.matterCity = this.matterDetail.openingSurvey.decedentInformation.decedentAddress.city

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
        this.courtList = rsponseBody.data.courtsList.nodes;
    }

    onStateSelect(value: any): void {
        this.matterDetail.client.state = value;
        this.profileForm.patchValue({ address: { state: value } });
    }

    onCountySelect(value: any): void {
        this.profileForm.patchValue({ address: { county: value } });
    }


    countyNameDropDown() {
        this.countyList.push({ option: "Adams", value: "Adams" });
        this.countyList.push({ option: "Allen", value: "Allen" });
        this.countyList.push({ option: "Ashland", value: "Ashland" });
        this.countyList.push({ option: "Ashtabula", value: "Ashtabula" });
        this.countyList.push({ option: "Athens", value: "Athens" });
        this.countyList.push({ option: "Auglaize", value: "Auglaize" });
        this.countyList.push({ option: "Belmont", value: "Belmont" });
        this.countyList.push({ option: "Brown", value: "Brown" });
        this.countyList.push({ option: "Butler", value: "Butler" });
        this.countyList.push({ option: "Carroll", value: "Carroll" });
        this.countyList.push({ option: "Champaign", value: "Champaign" });
        this.countyList.push({ option: "Clark", value: "Clark" });
        this.countyList.push({ option: "Clermont", value: "Clermont" });
        this.countyList.push({ option: "Clinton", value: "Clinton" });
        this.countyList.push({ option: "Columbiana", value: "Columbiana" });
        this.countyList.push({ option: "Coshocton", value: "Coshocton" });
        this.countyList.push({ option: "Crawford", value: "Crawford" });
        this.countyList.push({ option: "Cuyahoga", value: "Cuyahoga" });
        this.countyList.push({ option: "Darke", value: "Darke" });
        this.countyList.push({ option: "Defiance", value: "Defiance" });
        this.countyList.push({ option: "Delaware", value: "Delaware" });
        this.countyList.push({ option: "Erie", value: "Erie" });
        this.countyList.push({ option: "Fairfield", value: "Fairfield" });
        this.countyList.push({ option: "Fayette", value: "Fayette" });
        this.countyList.push({ option: "Franklin", value: "Franklin" });
        this.countyList.push({ option: "Fulton", value: "Fulton" });
        this.countyList.push({ option: "Gallia", value: "Gallia" });
        this.countyList.push({ option: "Geauga", value: "Geauga" });
        this.countyList.push({ option: "Greene", value: "Greene" });
        this.countyList.push({ option: "Guernsey", value: "Guernsey" });
        this.countyList.push({ option: "Hamilton", value: "Hamilton" });
        this.countyList.push({ option: "Hancock", value: "Hancock" });
        this.countyList.push({ option: "Hardin", value: "Hardin" });
        this.countyList.push({ option: "Harrison", value: "Harrison" });
        this.countyList.push({ option: "Henry", value: "Henry" });
        this.countyList.push({ option: "Highland", value: "Highland" });
        this.countyList.push({ option: "Hocking", value: "Hocking" });
        this.countyList.push({ option: "Holmes", value: "Holmes" });
        this.countyList.push({ option: "Huron", value: "Huron" });
        this.countyList.push({ option: "Jackson", value: "Jackson" });
        this.countyList.push({ option: "Jefferson", value: "Jefferson" });
        this.countyList.push({ option: "Knox", value: "Knox" });
        this.countyList.push({ option: "Lake", value: "Lake" });
        this.countyList.push({ option: "Lawrence", value: "Lawrence" });
        this.countyList.push({ option: "Licking", value: "Licking" });
        this.countyList.push({ option: "Logan", value: "Logan" });
        this.countyList.push({ option: "Lorain", value: "Lorain" });
        this.countyList.push({ option: "Lucas", value: "Lucas" });
        this.countyList.push({ option: "Madison", value: "Madison" });
        this.countyList.push({ option: "Mahoning", value: "Mahoning" });
        this.countyList.push({ option: "Marion", value: "Marion" });
        this.countyList.push({ option: "Medina", value: "Medina" });
        this.countyList.push({ option: "Meigs", value: "Meigs" });
        this.countyList.push({ option: "Mercer", value: "Mercer" });
        this.countyList.push({ option: "Miami", value: "Miami" });
        this.countyList.push({ option: "Monroe", value: "Monroe" });
        this.countyList.push({ option: "Montgomery", value: "Montgomery" });
        this.countyList.push({ option: "Morgan", value: "Morgan" });
        this.countyList.push({ option: "Morrow", value: "Morrow" });
        this.countyList.push({ option: "Muskingum", value: "Muskingum" });
        this.countyList.push({ option: "Noble", value: "Noble" });
        this.countyList.push({ option: "Ottawa", value: "Ottawa" });
        this.countyList.push({ option: "Paulding", value: "Paulding" });
        this.countyList.push({ option: "Perry", value: "Perry" });
        this.countyList.push({ option: "Pickaway", value: "Pickaway" });
        this.countyList.push({ option: "Pike", value: "Pike" });
        this.countyList.push({ option: "Portage", value: "Portage" });
        this.countyList.push({ option: "Preble", value: "Preble" });
        this.countyList.push({ option: "Putnam", value: "Putnam" });
        this.countyList.push({ option: "Richland", value: "Richland" });
        this.countyList.push({ option: "Ross", value: "Ross" });
        this.countyList.push({ option: "Sandusky", value: "Sandusky" });
        this.countyList.push({ option: "Scioto", value: "Scioto" });
        this.countyList.push({ option: "Seneca", value: "Seneca" });
        this.countyList.push({ option: "Shelby", value: "Shelby" });
        this.countyList.push({ option: "Stark", value: "Stark" });
        this.countyList.push({ option: "Summit", value: "Summit" });
        this.countyList.push({ option: "Trumbull", value: "Trumbull" });
        this.countyList.push({ option: "Tuscarawas", value: "Tuscarawas" });
        this.countyList.push({ option: "Union", value: "Union" });
        this.countyList.push({ option: "Van Wert", value: "Van Wert" });
        this.countyList.push({ option: "Vinton", value: "Vinton" });
        this.countyList.push({ option: "Warren", value: "Warren" });
        this.countyList.push({ option: "Washington", value: "Washington" });
        this.countyList.push({ option: "Wayne", value: "Wayne" });
        this.countyList.push({ option: "Williams", value: "Williams" });
        this.countyList.push({ option: "Wood", value: "Wood" });
        this.countyList.push({ option: "Wyandot", value: "Wyandot" });
    }

}