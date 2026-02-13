import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProfileSidebarComponent } from '../profile-sidebar/profile-sidebar.component';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { GuardianshipService } from '../guardianship.service';
import { ApiService } from 'src/services/apiService.service';
import { LEGAL_FORM_BY_NAME_GUARDIANSHIP_DATA_FETCH, LEGAL_FORM_GUARDIANSHIP_DATA_FETCH, LEGAL_FORM_STATUS_GUARDIANSHIP_DATA_FETCH } from 'modules/matter/src/lib/GraphQL/queries';
import { AssetListingComponent, NavigationTabsComponent, ToastService } from '@kingprobate/modules/shared/ui';
import { MatterInfoComponent } from '../matter-info/matter-info.component';
import { Subscription } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { DialogComponent } from '@kingprobate/dialog';
import { PdfPreviewDialogComponent } from '@kingprobate/pdf-preview-dialog';
import { HttpClient } from '@angular/common/http';

import { SidebarService } from '../../../../matter/src/lib/services/sidebar.service';
import { ILegalFormData } from '../interfaces/ILegalForm';

@Component({
    selector: 'legal-form-matter',
    standalone: true,
    imports: [CommonModule, ProfileSidebarComponent, RouterModule, NavigationTabsComponent, MatterInfoComponent, FormsModule, MatMenuModule, MatDialogModule, DialogComponent, PdfPreviewDialogComponent, AssetListingComponent],
    templateUrl: './legal-form.component.html',
    styleUrls: ['./legal-form.component.scss'],
})
export class LegalFormGuardianshipComponent implements OnInit, OnDestroy {

    @ViewChild('pdfPreviewTemplate') pdfPreviewTemplate!: DialogComponent;
    @ViewChild(MatMenuTrigger)
    ddTrigger!: MatMenuTrigger;
    legalFormListDuplicate: any;
    guardMatterId!: string | null;
    userDetails: any;
    url: string = '/assets/legalFormData-guardianship.json';
    isFileSelected: boolean;
    count: number = 2;
    isShowAllClicked: any;
    legalFormInfo: any = null;
    legalFormList: any;
    private guardianshipDataSubscription!: Subscription;
    fileUrl: string;
    constructor(
        public dialog: MatDialog,
        private activatedRoute: ActivatedRoute,
        private guardianService: GuardianshipService,
        private _apiService: ApiService,
        private toastService: ToastService,
        private http: HttpClient,
        private _sideBaseService: SidebarService,
    ) {
        this.isFileSelected = false;
        this.isShowAllClicked = false;
        this.fileUrl = "";
    }

    ngOnInit() {
        this.http.get(this.url).subscribe(res => {
            this.legalFormList = res;
            this.legalFormListDuplicate = res;
            this.getLegalFormDataStatusByFetch();
        });

    }


    openDialog(legalForm: any, isEmptyForm: boolean) {
        if (legalForm.legalFormName == "PC-E-1.0") {
            this.openDialogForPCEForm10();
        }
    }
    openDialogForPCEForm10() {
        window.open("https://kings-probate-2.s3.amazonaws.com/AllBlankLegalForm/Entry-Setting-Hearing.pdf", "_blank");
    }

    onClickForm(event: any) {
        this.getLegalFormDataByFetch(event.item, false, event.item.legalFormName);
    }

    onClickBlankForm(event: any) {
        const emptyFileUrl = this.legalFormList.find((item: any) => item.graphQLFormName == event.item.graphQLFormName);
        if (emptyFileUrl) {
            window.open(emptyFileUrl.blankFormUrl, "_blank");
        }
    }

    onSelectionChange(text: string, event: any) {

    }

    ngOnDestroy(): void {

        if (this.guardianshipDataSubscription) {
            this.guardianshipDataSubscription.unsubscribe();
        }
    }

    async getLegalFormDataByFetch(data: ILegalFormData, fromPreview: boolean, formName: string): Promise<string> {
        this._apiService.setLoading(true);
        const iid = localStorage.getItem('guardianshipDataId');
        const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
            },
            body: JSON.stringify({
                query: LEGAL_FORM_BY_NAME_GUARDIANSHIP_DATA_FETCH,
                variables: {
                    id: iid,
                    formName: data.graphQLFormName,
                },
            })
        })
        const responseBody = await response.json();

        if (formName == "PC-G-15.2A" && responseBody.data != undefined && responseBody.data.guardianlegalFormByName != undefined && responseBody.data.guardianlegalFormByName.openingSurvey152a != null) {
            this._apiService.setLoading(false)
            if (!fromPreview) {
                window.open(responseBody.data.guardianlegalFormByName.openingSurvey152a.filledFormUrl, "_blank");
            }
            setTimeout(() => {
                this._apiService.setLoading(false)
            }, 2000)
            return responseBody.data.guardianlegalFormByName.openingSurvey152a.filledFormUrl;
        }
        else if (formName == "PC-G-16.0C" && responseBody.data != undefined && responseBody.data.guardianlegalFormByName != undefined && responseBody.data.guardianlegalFormByName.openingSurvey160c != null) {
            this._apiService.setLoading(false)
            if (!fromPreview) {
                window.open(responseBody.data.guardianlegalFormByName.openingSurvey160c.filledFormUrl, "_blank");
            }
            setTimeout(() => {
                this._apiService.setLoading(false)
            }, 2000)
            return responseBody.data.guardianlegalFormByName.openingSurvey160c.filledFormUrl;
        }
        else if (formName == "PC-EGT-1.E" && responseBody.data != undefined && responseBody.data.guardianlegalFormByName != undefined && responseBody.data.guardianlegalFormByName.openingSurvey1e != null) {
            this._apiService.setLoading(false)
            if (!fromPreview) {
                window.open(responseBody.data.guardianlegalFormByName.openingSurvey1e.filledFormUrl, "_blank");
            }
            setTimeout(() => {
                this._apiService.setLoading(false)
            }, 2000)
            return responseBody.data.guardianlegalFormByName.openingSurvey1e.filledFormUrl;
        }
        else if (formName == "PC-G-17.0G" && responseBody.data != undefined && responseBody.data.guardianlegalFormByName != undefined && responseBody.data.guardianlegalFormByName.openingSurvey170g != null) {
            this._apiService.setLoading(false)
            if (!fromPreview) {
                window.open(responseBody.data.guardianlegalFormByName.openingSurvey170g.filledFormUrl, "_blank");
            }
            setTimeout(() => {
                this._apiService.setLoading(false)
            }, 2000)
            return responseBody.data.guardianlegalFormByName.openingSurvey170g.filledFormUrl;
        }
        return "";

    }



    async getLegalFormDataStatusByFetch(): Promise<string> {
        this._apiService.setLoading(true);
        const iid = localStorage.getItem('guardianshipDataId');
        const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
            },
            body: JSON.stringify({
                query: LEGAL_FORM_STATUS_GUARDIANSHIP_DATA_FETCH,
                variables: {
                    id: iid,
                },
            })
        })
        const responseBody = await response.json();
        const data = responseBody.data.guardianLegalForms;

        if (data != undefined && this.legalFormList != undefined) {
            this.legalFormList.forEach((item: any) => {
                item.status = data[item.graphQLFormName]?.status;
                item.blankFormUrl = data[item.graphQLFormName]?.blankFormUrl;
            });
        }
        this._apiService.setLoading(false);
        console.log(this.legalFormList);
        return "";

    }


    showAllLegalForms() {

        if (!this.isShowAllClicked) {
            this.legalFormList.forEach((item: any) => {
                item.visible = true;
            })
        }
        else {
            this.http.get(this.url).subscribe(res => {
                this.legalFormList = res;
                this.legalFormListDuplicate = res;
            });
        }
    }
}