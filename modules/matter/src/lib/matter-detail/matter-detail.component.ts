import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { EditMatterComponent } from '@kingprobate/modules/add-matter';
import { AccountingSurvey, AttachmentListUpsertInput, IAttachment, IDownloadModel, IS3BucketModel, matterDetails } from '../../../../models/matterModel';
import { Get_ACCOUNTING, Get_MATTER_BY_ID_FETCH, UPDATE_DOCUMENT } from '../GraphQL/queries';
import { SidebarService } from '../services/sidebar.service';
import { environment } from "../../../../../src/app/environments/environment";
import { ApiService } from "../../../../../src/services/apiService.service";
import { FileViewerComponent } from '../file-viewer-pop-up/file-viewer-pop-up.component';
import { UploadService } from '../services/upload.service';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';
import { ConfirmPopUpComponent } from '../confirm-popup/confirm-popup.component';
import { MatterEditUpsertInput } from 'modules/models/matterUpsertInput';
import { UPDATE_MATTER_FETCH } from '../GraphQL/mutation';
import { CurrentUserService } from 'src/services/current-user.service';
@Component({
    selector: 'app-matter-detail',
    templateUrl: './matter-detail.component.html',
    styleUrls: ['./matter-detail.component.scss'],

})
export class MatterDetailComponent implements OnInit, OnDestroy {
    toast: any;
    orderByUploadedOn: boolean;
    orderByTitle: boolean;
    orderByType: boolean
    documentListDuplicate: IAttachment[];
    isDataSaved: boolean = true;
    isLoading: boolean = true
    downloading: boolean = true;
    s3BucketModel!: IS3BucketModel;
    apiUrl: string;
    environmentName!: string;
    documentList: IAttachment[];
    address: string;
    matterDetails!: matterDetails;
    clientName!: string;
    updatedOn: any;
    days!: number;
    id: string | null;
    isActive: boolean;
    mailBody: string;
    mail: string;
    name: string;
    emailId: string;
    header: string;
    pageSize: number;
    pageIndex: number;
    previousIndex: number;
    previousPageIndex: number;
    accountingDetails: AccountingSurvey;
    dateOfBirth: string;
    dateOfDeath: string;
    docketLink: string;
    isV2Url: boolean = false;
    decedentAddress: any;
    isReadOnlyMode: boolean = false;

    constructor(
        public dialog: MatDialog,
        private _sideBaseService: SidebarService,
        private _apiService: ApiService,
        private _uploadService: UploadService,
        private toastr: ToastrService,
        private datePipe: DatePipe,
        private currentUserService: CurrentUserService
    ) {
        this.docketLink = "";
        this.dateOfBirth = '';
        this.dateOfDeath = '';

        this.accountingDetails = new AccountingSurvey();
        this.toast = null;
        this.previousIndex = 0;
        this.orderByTitle = false;
        this.orderByType = false;
        this.orderByUploadedOn = false;
        this.previousPageIndex = 0;
        this.pageSize = 10;
        this.pageIndex = 0;
        this.isDataSaved = false;
        this.s3BucketModel = new IS3BucketModel();
        this.apiUrl = '';
        this.environmentName = '';
        this.documentList = [];
        this.documentListDuplicate = [];
        this.name = this._sideBaseService.MatterModel.client.firstName + " " + this._sideBaseService.MatterModel.client.lastName;
        this.emailId = this._sideBaseService.MatterModel.client.emailAddress;
        this.header = "Opening Survey";
        this.mailBody = "Dear " + this.name + "\n" + " As we begin the probate process, we would greatly appreciate your input to ensure we provide the best support. Please take a moment to complete our survey form "
            + environment.apiClientID + "/opening/matter_1f99eaa456a047109c7e560ca601dad8" + " .Your responses will remain confidential and help us tailor our services to your needs." + " \n Thank you for your valuable contribution." + "\n\n" + "Best Regards," + "\n Philig King";
        this.mail = "mailto:" + this.emailId + "?Subject=" + this.header + "&body=" + encodeURIComponent(this.mailBody);

        this.id = "";
        this.isActive = true;
        this.address = "";
        this.docketLink = "";
        this._sideBaseService.getS3BucketConfiguration();
    }
    ngOnInit(): void {
        this.matterDetails = this._sideBaseService.MatterModel;
        this._sideBaseService.MatterModel$.subscribe(matterModel => {
            if (matterModel) {
                this.matterDetails = matterModel;
            }
        });
        console.log("Matter details updated in component:", this.matterDetails.s3Bucket);

        this.docketLink = this.matterDetails.docketField;
        if (this.matterDetails.dateOfBirth != null) {
            this.dateOfBirth = this.datePipe.transform(this.matterDetails.dateOfBirth, 'MMMM dd, yyyy') || '';
        }
        if (this.matterDetails.dateOfDeath != null) {
            this.dateOfDeath = this.datePipe.transform(this.matterDetails.dateOfDeath, 'MMMM dd, yyyy') || '';
        }

        this.getMatterByIdByAccounting(this.matterDetails.iid)
        const url = localStorage.getItem('apiGatewayUrl');
        this.apiUrl = url!;

        const deathCertificate = this.matterDetails.openingSurvey.decedentInformation.deathCertificate;
        if (deathCertificate.length > 0) {
            this.documentList.push(...deathCertificate);
        }

        const inventoryCertificate = this.matterDetails.inventorySurvey.documents;
        if (inventoryCertificate.length > 0) {
            this.documentList.push(...inventoryCertificate);
        }

        const openingSurveyCertificate = this.matterDetails.openingSurvey.documents;
        if (openingSurveyCertificate.length > 0) {
            this.documentList.push(...openingSurveyCertificate);
        }

        const decedentContactInformationDocuments = this.matterDetails.openingSurvey?.decedentContactInformation?.photoIdDocuments;
        if (decedentContactInformationDocuments && decedentContactInformationDocuments.length > 0) {
            this.documentList.push(...decedentContactInformationDocuments);
        }

        this.documentListDuplicate = this.documentList;
        this.documentListDuplicate = this.documentList.sort((a, b) => {
            const dateA = new Date(a.uploadedOn).getTime();
            const dateB = new Date(b.uploadedOn).getTime();
            return dateB - dateA;
        }).slice(0, 10);
        this.decedentAddress = this.matterDetails.openingSurvey.decedentInformation.decedentAddress;

        if (this.decedentAddress.streetAddress1) {
            this.address += this.decedentAddress.streetAddress1 + ", ";
        }
        if (this.decedentAddress.city) {
            this.address += this.decedentAddress.city + ", ";
        }
        if (this.decedentAddress.state) {
            this.address += this.decedentAddress.state + " ";
        }
        if (this.decedentAddress.zipCode) {
            this.address += this.decedentAddress.zipCode + ",";
        }
        if (this.decedentAddress.county) {
            this.address += this.decedentAddress.county + ", ";
        }

        /*For Removing Last Comma from Address String.*/
        var n = this.address.lastIndexOf(",");
        var a = this.address.substring(0, n)
        this.address = a;

        this.checkV2InUrl();

        // Subscribe to read-only mode changes
        this.currentUserService.user$.subscribe(user => {
            this.isReadOnlyMode = user.isReadOnlyMode || user.isTrialExpired || false;
        });
    }
    checkV2InUrl(): void {
        const currentUrl = window.location.href;
        this.isV2Url = currentUrl.toLowerCase().includes('v2');
    }
    openEditMatterModal(): void {
        if (this.isReadOnlyMode) {
            return;
        }
        const panelClass = ['addMatterModal', 'kpModalWrapper'];
        const dialogRef = this.dialog.open(EditMatterComponent, {
            panelClass: panelClass,
            data: { hasEdit: true, type: 'matter', title: 'Edit', value: this.matterDetails },
        });

        const dialogSubmitSubscription =
            dialogRef.componentInstance.submitClicked.subscribe((res) => {

                this.dialog.closeAll();
                this.getMatterByIdByFetch(this.id);
                dialogSubmitSubscription.unsubscribe();
                window.location.reload();

            });
    }
    async deleteDoc(file: IAttachment) {
        if (confirm("Are you sure to delete the file " + file.name)) {
            if (file.uploadType == 'DeathCertificate') {
                const index = this.matterDetails.openingSurvey.decedentInformation.deathCertificate.indexOf(file);
                if (index >= 0) {
                    this.matterDetails.openingSurvey.decedentInformation.deathCertificate.splice(index, 1);
                }
                const index2 = this.documentList.indexOf(file);
                if (index2 >= 0) {
                    this.documentList.splice(index2, 1);
                    this.documentListDuplicate = this.documentList;
                    this.updateDocumentFetch('openingSurvey/decedentInformation/deathCertificates', this.matterDetails.openingSurvey.decedentInformation.deathCertificate);
                }
            }

            else if (file.uploadType == 'BankStatement' || file.uploadType == 'InvestmentStatement' || file.uploadType == 'RetirementAccountStatement' || file.uploadType == 'VehicleTitle' || file.uploadType == 'LifeInsurancePolicy'
                || file.uploadType == 'AdditionalAsset' || file.uploadType == 'RetirementAccountStatement' || file.uploadType == 'MedicalBill' || file.uploadType == 'CopiesOfBill') {
                const index = this.matterDetails.inventorySurvey.documents.indexOf(file);
                if (index >= 0) {
                    this.matterDetails.inventorySurvey.documents.splice(index, 1);
                    this.documentListDuplicate = this.documentList;
                    this.updateDocumentFetch('inventorySurvey/documents', this.matterDetails.inventorySurvey.documents);
                }
                const index2 = this.documentList.indexOf(file);
                if (index2 >= 0) {
                    this.documentList.splice(index2, 1);
                    this.documentListDuplicate = this.documentList;
                }
            }

            else if (file.uploadType == 'LastWillAndTestament' || file.uploadType == 'FuneralBillAndPayment') {
                const index = this.matterDetails.openingSurvey.documents.indexOf(file);
                if (index >= 0) {
                    this.matterDetails.openingSurvey.documents.splice(index, 1);
                    this.documentListDuplicate = this.documentList;
                    this.updateDocumentFetch('openingSurvey/documents', this.matterDetails.openingSurvey.documents);
                }
                const index2 = this.documentList.indexOf(file);
                if (index2 >= 0) {
                    this.documentList.splice(index2, 1);
                    this.documentListDuplicate = this.documentList;
                }
            }

            else if (file.uploadType == 'PhotoId') {
                const photoIdDocuments = this.matterDetails.openingSurvey?.decedentContactInformation?.photoIdDocuments;
                if (photoIdDocuments) {
                    const index = photoIdDocuments.indexOf(file);
                    if (index >= 0) {
                        photoIdDocuments.splice(index, 1);
                        const index2 = this.documentList.indexOf(file);
                        if (index2 >= 0) {
                            this.documentList.splice(index2, 1);
                            this.documentListDuplicate = this.documentList;
                        }
                        this.updateDocumentFetch('openingSurvey/decedentContactInformation/photoIdDocuments', photoIdDocuments);
                    }
                }
            }

            else {
                const index = this.matterDetails.accountingSurvey.documents.indexOf(file);
                if (index >= 0) {
                    this.matterDetails.accountingSurvey.documents.splice(index, 1);
                    this.documentListDuplicate = this.documentList;
                    this.updateDocumentFetch('accountingSurvey/documents', this.matterDetails.accountingSurvey.documents);
                }
                const index2 = this.documentList.indexOf(file);
                if (index2 >= 0) {
                    this.documentList.splice(index2, 1);
                    this.documentListDuplicate = this.documentList;
                }
            }

        }
        this.matterDetails = this._sideBaseService.MatterModel;
    }
    async downloadFile(key: string, fileName: string): Promise<any> {
        this._apiService.setDownloading(true);
        const s3BucketModel = this.matterDetails.s3Bucket || this.s3BucketModel;

        if (!s3BucketModel?.accessKeyID || !s3BucketModel?.secretAccessKey) {
            this.toastr.error('S3 credentials not available. Please contact support.', 'Error');
            this._apiService.setDownloading(false);
            return;
        }

        this._uploadService.downloadFile(key, s3BucketModel).then(response => {
            const uint8Array = response.Body;
            const blob = new Blob([uint8Array]);
            const downloadLink = document.createElement('a');
            downloadLink.href = URL.createObjectURL(blob);
            downloadLink.download = fileName;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
            this.downloading = false;
            this._apiService.setDownloading(false);
            this.toastr.success('File downloaded successfully!', 'Success');
        })
            .catch(error => {
                console.error('Error downloading file:', error);
                this.toastr.error('Failed to download file. Please try again.', 'Error');
                this._apiService.setDownloading(false);
            });
    }
    async viewDoc(file: IAttachment) {
        const downloadModel = new IDownloadModel();
        downloadModel.file = file;
        const dialogRef = this.dialog.open(FileViewerComponent, {
            width: '700px',
            height: '700px',
            data: {
                downloadModel
            },
        });

        dialogRef.afterClosed().subscribe((result) => {
        })
    }
    async getMatterByIdByFetch(id: string | null) {

        const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
            },
            body: JSON.stringify({
                query: Get_MATTER_BY_ID_FETCH,
                variables: {
                    id: this.matterDetails.iid,
                },
            }),
        })
        const rsponseBody = await response.json();
        this.matterDetails = rsponseBody.data.mattersById;
        this._apiService.ConfigurationModel.tenantId = this.matterDetails.tenantId;
        this._sideBaseService.MatterModel = this.matterDetails;
    }
    async updateDocumentFetch(path: string, attachmentList: IAttachment[]) {

        this._apiService.setLoading(true);
        let attachmentListUpsertInput = new AttachmentListUpsertInput();
        attachmentListUpsertInput.documentKey = this.matterDetails.iid;
        attachmentListUpsertInput.documentList = attachmentList;

        const response = await fetch(this.apiUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
            },
            body: JSON.stringify({
                query: UPDATE_DOCUMENT,
                variables: {
                    parameter: attachmentListUpsertInput,
                    parameter2: path,
                    parameter3: 'matter_' + this.matterDetails.iid
                },
            })

        })
        const rsponseBody = await response.json();
        this.isDataSaved = rsponseBody.data.updateDocument;

        if (this.isDataSaved) {
            this.toast = {
                message: 'Document Deleted Successfully!!',
                title: 'Updated',
                type: 's',
                ic: {
                    timeOut: 2500,
                    closeButton: true,
                } as IndividualConfig,
            };
            this.toastr.success(this.toast.message, this.toast.title, this.toast.ic);
            setTimeout(() => {
                this._apiService.setLoading(false)
            }, 2000)
        }
        else {
            this._apiService.setLoading(false);
        }
    }
    onPageChange(event: any): void {
        if (this.pageSize > event.pageSize) {
            this.previousPageIndex = event.previousPageIndex;
            this.pageIndex = event.pageIndex;
            this.pageSize = event.pageSize;
            this.pageIndex = event.pageIndex;
            this.previousIndex = (event.pageSize + ((event.previousPageIndex + 1) * event.pageSize));
            this.documentListDuplicate = this.documentList.slice(event.pageIndex * event.pageSize, (((event.pageIndex + 1) * event.pageSize)));
            return;
        }
        if (this.pageIndex != event.pageIndex) {
            this.previousPageIndex = event.previousPageIndex;
            this.pageIndex = event.pageIndex;
            this.pageSize = event.pageSize;
            this.pageIndex = event.pageIndex;
            this.previousIndex = (event.pageSize + ((event.previousPageIndex + 1) * event.pageSize));
            this.documentListDuplicate = this.documentList.slice(event.pageIndex * event.pageSize, (((event.pageIndex + 1) * event.pageSize)));
            return;
        }
        this.previousPageIndex = event.previousPageIndex;
        this.pageIndex = event.pageIndex;
        this.pageSize = event.pageSize;
        this.pageIndex = event.pageIndex;
        this.previousIndex = (event.pageSize + ((event.previousPageIndex + 1) * event.pageSize));
        if (event.pageIndex - event.previousPageIndex > 1) {
            this.documentListDuplicate = this.documentListDuplicate.slice(0, event.pageSize);
        }
        else {
            if (event.previousPageIndex - event.pageIndex >= 1) {
                this.documentListDuplicate = this.documentList.slice(event.pageIndex * event.pageSize, (((event.pageIndex + 1) * event.pageSize)));
            }
            else {
                this.documentListDuplicate = this.documentList.slice(event.pageIndex * event.pageSize, (((event.previousPageIndex + 1) * event.pageSize)));
            }
        }
    }
    ngOnDestroy(): void {
    }
    sort(sortBy: string) {
        if (sortBy == 'title') {
            this.orderByTitle = !this.orderByTitle;
            if (this.orderByTitle) {
                this.documentList = this.documentList.sort((left, right) => {
                    if (left.name < right.name) return -1;
                    if (left.name > right.name) return 1;
                    return 0;
                });
            } else {
                this.documentList = this.documentList.sort((left, right) => {
                    if (left.name < right.name) return 1;
                    if (left.name > right.name) return -1;
                    return 0;
                });
            }
            this.documentListDuplicate = this.documentList.slice(this.pageIndex * this.pageSize, (this.pageSize + ((this.previousPageIndex + 1) * this.pageSize)));
        }
        else if (sortBy == 'type') {
            this.orderByType = !this.orderByType;
            if (this.orderByType) {
                this.documentList = this.documentList.sort((left, right) => {
                    if (left.uploadType != undefined && right.uploadType != undefined) {
                        if (left.uploadType < right.uploadType) return -1;
                        if (left.uploadType > right.uploadType) return 1;
                    }
                    return 0;
                });
            } else {
                this.documentList = this.documentList.sort((left, right) => {
                    if (left.uploadType != undefined && right.uploadType != undefined) {
                        if (left.uploadType < right.uploadType) return 1;
                        if (left.uploadType > right.uploadType) return -1;
                    }
                    return 0;
                });
            }
        }
        else if (sortBy == 'uploadedOn') {
            this.orderByUploadedOn = !this.orderByUploadedOn;
            if (this.orderByUploadedOn) {
                this.documentList = this.documentList.sort((left, right) => {
                    if (left.uploadedOn != undefined && right.uploadedOn != undefined) {
                        if (left.uploadedOn < right.uploadedOn) return -1;
                        if (left.uploadedOn > right.uploadedOn) return 1;
                    }
                    return 0;
                });
            } else {
                this.documentList = this.documentList.sort((left, right) => {
                    if (left.uploadedOn != undefined && right.uploadedOn != undefined) {
                        if (left.uploadedOn < right.uploadedOn) return 1;
                        if (left.uploadedOn > right.uploadedOn) return -1;
                    }
                    return 0;
                });
            }
        }
        this.documentListDuplicate = this.documentList.slice(this.pageIndex * this.pageSize, (this.pageSize + ((this.previousPageIndex + 1) * this.pageSize)));
    }
    async getMatterByIdByAccounting(id: string | null) {
        const response = await fetch(
            this._apiService.ConfigurationModel.apiGateWayUrl,
            {
                method: 'POST',
                headers: {
                    'content-type': 'application/json',
                    tenantId: this._apiService.ConfigurationModel.tenantId,
                    Authorization: 'Bearer ' + this._apiService.ConfigurationModel.token,
                },
                body: JSON.stringify({
                    query: Get_ACCOUNTING,
                    variables: {
                        id: id,
                    },
                }),
            }
        );
        const rsponseBody = await response.json();

        this.accountingDetails = rsponseBody.data.accountSurvey;
        localStorage.setItem('tenantId', this._apiService.ConfigurationModel.tenantId);
        if (this.accountingDetails != null) {
            const accountingDocuments = this.accountingDetails.documents;
            if (accountingDocuments.length > 0) {
                this.matterDetails.accountingSurvey = this.accountingDetails;
                this.documentList.push(...accountingDocuments);
                this.documentListDuplicate.push(...accountingDocuments);
            }
        }

        setTimeout(() => {
            this._apiService.setLoading(false);
        }, 2000);

    }
    getType(document: IAttachment): string {
        const documentType = document.uploadType;
        if (documentType == "PhotoId" || documentType == "DeathCertificate" || documentType == "LastWillAndTestament" || documentType == "FuneralBillAndPayment") {

            return "Opening Survey"
        }
        else if (documentType == "BankStatement" || documentType == "InvestmentStatement" || documentType == "RetirementAccountStatement" || documentType == "VehicleTitle") {

            return "Inventory Survey"
        }
        else {
            return "Accounting Survey"
        }

    }
    checkForValidUrl(control: any) {

        if (control == null || control == '') {
            return false;
        }
        const comOccurrences = (control.match(/\.com/g) || []).length;
        const httpsOccurrences = (control.match(/https/g) || []).length;
        const httpOccurrences = (control.match(/http/g) || []).length;

        if (httpsOccurrences == 0 && httpOccurrences == 0) {
            this.docketLink = 'http://' + this.docketLink;
            control = 'http://' + control;
        }

        if (httpsOccurrences == 0 && httpOccurrences == 0) {
            this.docketLink = 'http://' + this.docketLink;
            control = 'http://' + control;
        }

        if (comOccurrences > 1 || httpsOccurrences > 1) {
            return false;
        }

        const urlPattern = /^https?:\/\/[\w.-]+\.[a-z]{2,}(\/[\w\-./?=&%]*)?;*$/;;
        let valid = urlPattern.test(control);

        if (!valid) {
            const urlPattern2 = /^https?:\/\/[\w.-]+\.[a-z]{2,}(\/[\w\-./?=&%]*)?$/i;
            valid = urlPattern2.test(control);
        }
        if (!valid) {
            const urlPattern2 = /^http?:\/\/[\w.-]+\.[a-z]{2,}(\/[\w\-./?=&%]*)?$/i;
            valid = urlPattern2.test(control);
        }

        if (!valid) {
            this.docketLink = this.matterDetails.docketField;
        }
        return valid;
    }
    getModelBinding(): MatterEditUpsertInput {
        let model = new MatterEditUpsertInput();
        model.id = this.matterDetails.iid;
        model.matterType = this.matterDetails.matterType;
        model.matterName = this.matterDetails.matterName;
        model.matterId = this.matterDetails.matterId;
        model.courtId = this.matterDetails.courtId;
        model.attorneyId = this.matterDetails.attorneyId;
        model.streetAddress = this.matterDetails.client.streetAddress;
        model.city = this.matterDetails.client.city;
        model.state = this.matterDetails.client.state;
        model.zipCode = this.matterDetails.client.zipCode;
        model.dateOfDeath = this.matterDetails.dateOfDeath;
        model.caseNumber = this.matterDetails.caseNumber;
        model.county = this.matterDetails.county;
        model.judgeId = this.matterDetails.judgeId;
        model.clientFirstName = this.matterDetails.client.firstName;
        model.clientMiddleName = this.matterDetails.client.middleName;
        model.clientLastName = this.matterDetails.client.lastName;
        model.emailAddress = this.matterDetails.client.emailAddress;
        model.primaryPhoneNumber = this.matterDetails.client.primaryPhoneNumber;
        model.createdOn = this.matterDetails.createdOn;
        model.stage = this.matterDetails.stage;
        model.stageStatus = this.matterDetails.stageStatus;
        model.signingAuthority = this.matterDetails.signingAuthority;
        model.openingSurveyFillingDate = this.matterDetails.openingSurveyFillingDate;
        model.inventorySurveyFillingDate = this.matterDetails.inventorySurveyFillingDate;
        model.accountingSurveyFillingDate = this.matterDetails.accountingSurveyFillingDate;
        model.matterCounty = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.county;
        model.matterStreetAddress = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.streetAddress1;
        model.matterCity = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.city;
        model.matterZipCode = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.zipCode;
        model.matterState = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.state;
        model.matterCountry = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.country;
        model.matterPostalOffice = this.matterDetails.openingSurvey.decedentInformation.decedentAddress.postalOffice;
        model.dateOfBirth = this.matterDetails.dateOfBirth;
        model.country = this.matterDetails.client.country;
        return model;
    }
    async onSubmit(status: string) {
        var grphQlmodel = this.getModelBinding();
        grphQlmodel.status = status;
        this.toast = {
            message: 'Matter Updated Successfully!!',
            title: 'Updated',
            type: 's',
            ic: {
                timeOut: 2500,
                closeButton: true,
            } as IndividualConfig,
        };

        const response = await fetch(
            this._apiService.ConfigurationModel.apiGateWayUrl,
            {
                method: 'POST',
                headers: {
                    'content-type': 'application/json',
                    tenantId: this._apiService.ConfigurationModel.tenantId,
                    Authorization: 'Bearer ' + this._apiService.ConfigurationModel.token,
                },
                body: JSON.stringify({
                    query: UPDATE_MATTER_FETCH,
                    variables: {
                        model: grphQlmodel,
                    },
                }),
            }
        );
        const responseBody = await response.json();
        if (responseBody.data.updateMatter != null) {
            this.toastr.success(this.toast.message, this.toast.title, this.toast.ic);
            location.reload();
        }
    }
    changeMatterStatus(status: boolean) {
        const dialogRef = this.dialog.open(ConfirmPopUpComponent, {
            width: '480px', // Adjust the width as needed
            data: {
                matterName: this.matterDetails.matterName,
                status: status
            },
        });
        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                this.onSubmit(status ? 'closed' : 'active');
            } else {
                this.dialog.closeAll();
            }
        });
    }
    getFormattedUrl(url: string): string {
        if (!url) {
            return '';
        }
        if (!/^https?:\/\//i.test(url)) {
            return 'https://' + url;
        }
        return url;
    }
    getDaysAgo(uploadedOn: string | Date): string {
        if (!uploadedOn) {
            return 'N/A';
        }

        const now = new Date();
        const uploadDate = new Date(uploadedOn);

        // Calculate the difference in milliseconds
        const diffTime = now.getTime() - uploadDate.getTime();

        // Convert to days
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            return 'Today';
        } else if (diffDays === 1) {
            return '1 day ago';
        } else if (diffDays < 30) {
            return `${diffDays} days ago`;
        } else if (diffDays < 365) {
            const months = Math.floor(diffDays / 30);
            return months === 1 ? '1 month ago' : `${months} months ago`;
        } else {
            const years = Math.floor(diffDays / 365);
            return years === 1 ? '1 year ago' : `${years} years ago`;
        }
    }

}

