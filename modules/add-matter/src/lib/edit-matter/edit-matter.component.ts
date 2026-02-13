import { Component, EventEmitter, Inject, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { IconsComponent } from '@kingprobate/modules/icons';
import { IMatter, IDialogData } from '../matter';
import { matterDetails } from '../../../../models/matterModel';
import { ALL_ATTORNEY_QUERY, ALL_COURTS_QUERY, ALL_JUDGES_QUERY, ALL_MATTERS_QUERY_FETCH_MATTERID } from '../../../../matter/src/lib/GraphQL/queries';
import { Apollo } from 'apollo-angular';
import { MatterEditUpsertInput } from '../../../../models/matterUpsertInput';
import { UPDATE_MATTER_FETCH } from '../../../../matter/src/lib/GraphQL/mutation';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { MatDatepickerInputEvent, MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { ApiService } from "../../../../../src/services/apiService.service";
import { MatterIdModel } from '../matterModel';
import { SearchableDropdownComponent } from '@kingprobate/modules/shared/ui';
import { STATES } from '../matter.constants';
import { OptionList } from '../add-matter.component';
import { DateUtilsService } from 'src/services/date-util.service';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TrimInputDirective } from 'modules/auth/src/lib/dir/trimInput';
import { NumericDirective } from 'src/app/core/directives/numeric.directive';

@Component({
    selector: 'app-edit-matter',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, TrimInputDirective, NumericDirective, IconsComponent, MatDialogModule, MatInputModule, MatDatepickerModule, MatNativeDateModule, SearchableDropdownComponent, MatTooltipModule],
    templateUrl: './edit-matter.component.html',
    styleUrls: ['./edit-matter.component.scss'],
})

export class EditMatterComponent {
    countyList: OptionList[] = [];
    matterIdCollection!: MatterIdModel[];
    isMatterIdAlreadyPresent: boolean = false;
    isAddressValid: boolean
    maxDate: Date;
    toast: any;
    attorneyList: any;
    courtList: any;
    judgeList: any;
    dateSelected: any;
    dateSelectedForBirth: any;
    @Output() submitClicked = new EventEmitter<IMatter>();
    public matterForm!: FormGroup;
    public submitted = false;
    matterDetail!: matterDetails;
    states = STATES
    originalStateValue: string = "";
    originalCountyValue: string = "";
    constructor(
        private fb: FormBuilder,
        @Inject(MAT_DIALOG_DATA) public data: IDialogData,
        private apollo: Apollo,
        private toastr: ToastrService,
        private _apiService: ApiService,
        private _dateUtils: DateUtilsService
    ) {
        if (this._apiService.ConfigurationModel.tenantId == undefined) {
            let tenantId = localStorage.getItem("tenantId");
            if (tenantId != undefined) {
                this._apiService.ConfigurationModel.tenantId = tenantId;
            }
        }
        this.matterDetail = this.data.value;
        this.countyNameDropDown();
        this.getListByFetch();
        this.initForm();
        this.getAttorneyByFetch();
        this.getJudgeByFetch();
        this.getCourtsByFetch();
        this.patchValue();
        this.maxDate = new Date();
        this.isAddressValid = true;


    }
    get f() {
        return this.matterForm.controls;
    }



    get addressControl() {
        return (this.matterForm.controls['address'] as FormGroup).controls;
    }

    initForm(): void {
        const urlRegex = /^(?:http(s)?:\/\/)?[\w.-]+(?:\.[\w\.-]+)+[\w\-\._~:/?#[\]@!\$&'\(\)\*\+,;=.]+$/;
        this.matterForm = this.fb.group({
            id: [''],
            matterName: ['', [Validators.required]],
            matterId: [null, [Validators.required, Validators.minLength(4), Validators.maxLength(12)]],
            courtName: [''],
            assignedAttorney: [''],
            address: this.fb.group({
                street: [''],
                city: [''],
                state: ['OH'],
                zipCode: ['', [Validators.minLength(5)]],
                country: ['US'],
                county: [''],
                postalOffice: ['']
            }),
            dateOfDate: [''],
            dateOfBirth: [''],
            caseNumber: [''],
            county: [''],
            judgeName: [''],
            docketField: [''],
            signingAuthority: [this.matterDetail.signingAuthority ? this.matterDetail.signingAuthority : 'ATTORNEY'],
        })
    }

    async onSubmit(): Promise<void> {

        this.submitted = true;
        this.toast = {
            message: 'Changes saved successfully!!',
            title: '',
            type: "s",

            ic: {
                timeOut: 2500,
                closeButton: true,
                disableTimeOut: true,
                toastClass: "toast-icon custom-toast-warning",
                positionClass: 'toast-top-center'

            } as IndividualConfig,
        };

        if (this.matterForm.invalid) {
            const invalid = [];
            for (const name in this.matterForm.controls) {
                if (this.matterForm.controls[name].invalid) {
                    invalid.push(name);
                }
            }
            return;
        } else {


            var matterModel = this.getModelBinding();
            matterModel.dateOfBirth = this._dateUtils.formatDateForStorage(matterModel.dateOfBirth);
            matterModel.dateOfDeath = this._dateUtils.formatDateForStorage(matterModel.dateOfDeath);

            if (matterModel.dateOfBirth != null && matterModel.dateOfDeath != null) {
                const dateOfBirth = new Date(matterModel.dateOfBirth);
                const dateOfDeath = new Date(matterModel.dateOfDeath);

                if (dateOfBirth.getTime() > dateOfDeath.getTime()) {
                    this.toast = {
                        message: 'InValid Date Of Birth and Date Of Death!!',
                        title: 'Updated',
                        type: "s",
                        ic: {
                            timeOut: 2500,
                            closeButton: true,
                        } as IndividualConfig,
                    };
                    this.toastr.error(
                        this.toast.message,
                        this.toast.title,
                        this.toast.ic,
                    );
                    return;
                }

            }
            const isMatterIdPresent = this.matterIdCollection.filter(x => x.matterId == matterModel.matterId && x.iid != matterModel.id)
            if (isMatterIdPresent.length != 0) {
                this.isMatterIdAlreadyPresent = true;
                this.submitted = false;
                return;
            }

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
                this.submitClicked.emit(this.matterForm.value);
            }
        }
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
        this.attorneyList = this.attorneyList.filter((attorney: any) => attorney.isActive === true);
        this.matterForm.patchValue({ assignedAttorney: this.matterDetail.attorneyId });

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
        this.matterForm.patchValue({ courtName: this.matterDetail.courtId });
    }




    patchValue(): void {
        this._apiService.setLoading(true)
        if (this.matterDetail.dateOfDeath != null) {
            let dateWithoutTime = new Date(this.matterDetail.dateOfDeath);
            this.dateSelected = (dateWithoutTime);
        }
        if (this.matterDetail.dateOfBirth != null) {
            const dateOfBirth = new Date(this.matterDetail.dateOfBirth);
            this.dateSelectedForBirth = (dateOfBirth);
        }
        this.matterForm.patchValue({ id: this.matterDetail.iid });
        this.matterForm.patchValue({ matterName: this.matterDetail.matterName });
        this.matterForm.patchValue({ matterId: this.matterDetail.matterId });
        this.matterForm.patchValue({ courtName: this.matterDetail.courtId });
        this.matterForm.patchValue({ assignedAttorney: this.matterDetail.attorneyId });
        this.matterForm.patchValue({ dateOfDate: this.dateSelected });
        this.matterForm.patchValue({ judgeName: this.matterDetail.judgeId });
        this.matterForm.patchValue({ caseNumber: this.matterDetail.caseNumber });
        this.matterForm.patchValue({ dateOfBirth: this.dateSelectedForBirth });
        this.matterForm.patchValue({ docketField: this.matterDetail.docketField });



        // if (this.matterDetail.matterCountry != null && this.matterDetail.matterCountry != "") {
        //     this.matterForm.patchValue({ address: { county: this.matterDetail.openingSurvey.decedentInformation.decedentAddress.county } });
        // }
        // else {
        //     this.matterForm.patchValue({ address: { country: 'US' } });
        // }


        // this.matterForm.patchValue({ address: { street: this.matterDetail.matterStreetAddress } });
        // this.matterForm.patchValue({ address: { city: this.matterDetail.matterCity } });
        // if (this.matterDetail.matterState != null && this.matterDetail.matterState != "") {

        //     this.matterForm.patchValue({ address: { state: this.matterDetail.matterState } });
        // }

        // else {
        //     this.matterDetail.matterState = "OH"
        //     this.matterForm.patchValue({ address: { state: 'OH' } });
        // }



        // this.matterForm.patchValue({ address: { postalOffice: this.matterDetail.matterPostalOffice } });
        // this.matterForm.patchValue({ address: { zipCode: this.matterDetail.matterZipCode } });
        // this.matterForm.patchValue({ address: { county: this.matterDetail.matterCounty } });

        this.originalStateValue = this.matterDetail.matterState;
        this.originalCountyValue = this.matterDetail.matterCounty;

        setTimeout(() => {
            this._apiService.setLoading(false)
        }, 2000)
        this.matterForm.patchValue({ address: { postalOffice: this.matterDetail.openingSurvey.decedentInformation.decedentAddress.postalOffice } });
        this.matterForm.patchValue({ address: { zipCode: this.matterDetail.openingSurvey.decedentInformation.decedentAddress.zipCode } });
        this.matterForm.patchValue({ address: { county: this.matterDetail.openingSurvey.decedentInformation.decedentAddress.county } });
        this.matterForm.patchValue({ address: { state: this.matterDetail.openingSurvey.decedentInformation.decedentAddress.state || 'OH' } });
        this.matterForm.patchValue({ address: { street: this.matterDetail.openingSurvey.decedentInformation.decedentAddress.streetAddress1 } });
        this.matterForm.patchValue({ address: { city: this.matterDetail.openingSurvey.decedentInformation.decedentAddress.city } });
    }


    async getJudgeByFetch() {

        const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
            },
            body: JSON.stringify({
                query: ALL_JUDGES_QUERY
            })
        })
        const rsponseBody = await response.json();
        const judges = rsponseBody.data.judgesFileList;

        this.judgeList = judges.filter((judge: any) => judge.isActive === true);
        this.matterForm.patchValue({ judgeName: this.matterDetail.judgeId });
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

    onCourtSelect(value: any): void {
        const selectedJudge = this.judgeList.find((x: any) => x.court_Id === value);
        if (selectedJudge) {
            this.matterForm.patchValue({ judgeName: selectedJudge.iid });
            this.matterDetail.judgeId = selectedJudge.iid;
        } else {
            this.matterForm.patchValue({ judgeName: "" });
            this.matterDetail.judgeId = "";
        }
        this.matterDetail.courtId = value;
        this.matterForm.patchValue({ courtName: value });
    }

    onJudgeSelect(value: any): void {
        this.matterDetail.judgeId = value;
        this.matterForm.patchValue({ judgeName: this.matterDetail.judgeId });
    }

    onAttorneySelect(value: any): void {
        this.matterDetail.attorneyId = value;
        this.matterForm.patchValue({ assignedAttorney: this.matterDetail.attorneyId });
    }

    onStateSelect(value: any): void {
        this.matterDetail.matterState = value;
        this.matterForm.patchValue({ address: { state: value } });
    }

    getModelBinding(): MatterEditUpsertInput {
        var model = new MatterEditUpsertInput();

        model.id = this.matterDetail.iid;
        model.matterType = this.matterDetail.matterType;
        model.matterName = this.matterForm.controls['matterName'].value.trim();
        model.matterId = this.matterForm.controls['matterId'].value;
        model.courtId = this.matterForm.controls['courtName'].value;
        model.attorneyId = this.matterForm.controls['assignedAttorney'].value;
        model.matterStreetAddress = this.matterForm.controls['address'].value.street != null ? this.matterForm.controls['address'].value.street.trim() : this.matterForm.controls['address'].value.street;

        model.city = this.matterDetail.client.city;
        model.country = this.matterDetail.client.country;
        model.streetAddress = this.matterDetail.client.streetAddress;
        model.state = this.matterDetail.client.state;
        model.county = this.matterDetail.client.county;
        model.zipCode = this.matterDetail.client.zipCode;
        model.postalOffice = this.matterDetail.client.postalOffice;

        model.matterCounty = this.matterForm.controls['address'].value.county != null ? this.matterForm.controls['address'].value.county.trim() : this.matterForm.controls['address'].value.county;
        model.matterCity = this.matterForm.controls['address'].value.city != null ? this.matterForm.controls['address'].value.city.trim() : this.matterForm.controls['address'].value.city;
        model.matterState = this.matterForm.controls['address'].value.state;
        model.matterZipCode = this.matterForm.controls['address'].value.zipCode;
        model.matterCountry = this.matterForm.controls['address'].value.country;
        model.matterPostalOffice = this.matterForm.controls['address'].value.postalOffice;
        model.dateOfDeath = this.dateSelected;
        model.dateOfBirth = this.dateSelectedForBirth;
        model.caseNumber = this.matterForm.controls['caseNumber'].value;
        model.judgeId = this.matterForm.controls['judgeName'].value;
        model.docketField = this.matterForm.controls['docketField'].value;
        model.signingAuthority = this.matterForm.controls['signingAuthority'].value;

        model.clientFirstName = this.matterDetail.client.firstName;
        model.clientMiddleName = this.matterDetail.client.middleName;
        model.clientLastName = this.matterDetail.client.lastName;
        model.emailAddress = this.matterDetail.client.emailAddress;
        model.primaryPhoneNumber = this.matterDetail.client.primaryPhoneNumber;
        model.createdOn = this.matterDetail.createdOn;
        model.stage = this.matterDetail.stage;
        model.stageStatus = this.matterDetail.stageStatus;
        model.openingSurveyFillingDate = this.matterDetail.openingSurveyFillingDate;
        model.inventorySurveyFillingDate = this.matterDetail.inventorySurveyFillingDate;
        model.postalOffice = this.matterDetail.client.postalOffice;
        model.eFilingToggle = this.matterDetail.eFilingToggle;
        return model;
    }



    public onDateChange(event: MatDatepickerInputEvent<Date>): void {
        this.dateSelected = event.value;
    }
    public onDateChangeBirth(event: MatDatepickerInputEvent<Date>): void {
        this.dateSelectedForBirth = event.value;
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

    async changeCourtName() {
        const courtId = this.matterForm.controls['courtName'].value;
        const judgeObj = this.judgeList.filter((x: any) => x.court_Id == courtId);
        if (judgeObj != null) {
            this.matterForm.patchValue({ judgeName: judgeObj[0].iid });
        }
    }
    async checkForDocketLink() {

    }

    onCountySelect(value: any): void {
        this.addressControl['county'].patchValue(value);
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


