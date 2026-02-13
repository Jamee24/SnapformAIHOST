import { Component, OnInit, ViewChild, ViewContainerRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { loadRemoteModule } from '@angular-architects/module-federation';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { IconsComponent } from '@kingprobate/modules/icons';
import { SidebarService } from '../services/sidebar.service';
import { matterDetails } from '../../../../models/matterModel';
import { ApiService } from '../../../../../src/services/apiService.service';
import { ClipboardModule } from "@angular/cdk/clipboard";
import { MatMenuModule } from '@angular/material/menu';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { ToastService } from '@kingprobate/modules/shared/ui';
import { SAVE_SURVEY_LINK_MUTATION } from '../GraphQL/mutation';
import { CurrentUserService } from 'src/services/current-user.service';

@Component({
    selector: 'app-survey',
    standalone: true,
    imports: [CommonModule, IconsComponent, MatInputModule, MatDatepickerModule, MatNativeDateModule, ClipboardModule, MatMenuModule, MatAutocompleteModule, NgxDocViewerModule],
    templateUrl: './survey.component.html',
    styleUrls: ['./survey.component.scss'],
})
export class SurveyComponent implements OnInit {
    matterDetails!: matterDetails;
    @ViewChild('surveyComponentRef', { read: ViewContainerRef }) surveyComponentRef!: ViewContainerRef;
    public activeTab = 1;
    mail?: string;
    surveyMail?: string;
    name?: string;
    emailId?: string;
    header?: string;
    headerSurvey?: string;
    mailBody?: string;
    mailBodyInventory?: string;
    url?: string;
    urlInventory?: string;
    urlAccounting?: string;
    urlNewlyDiscoveredAssets?: string;
    toast: any;
    mailBodyAccouting?: string;
    newlyDiscoveredMail?: string;
    headerSurveyAccounting?: string;
    accountingMail?: string;
    mailBodyNewlyDiscoveredAssets?: string;
    isV2Url: boolean = false;
    isReadOnlyMode: boolean = false;

    constructor(private _sideBaseService: SidebarService, private _apiService: ApiService, private toaster: ToastService, private currentUserService: CurrentUserService) {

        if (this._apiService.ConfigurationModel.tenantId == undefined || this._apiService.ConfigurationModel.tenantId == null) {
            this._apiService.ConfigurationModel.tenantId = localStorage.getItem("tenantId")!;
        }

        /* Replace existing URL constructions with query parameters generated from an object */
        const queryParams = new URLSearchParams({
            tenantName: localStorage.getItem("tenantName") || "",
            manualLogin: localStorage.getItem("manualLogin") || ""
        }).toString();

        this.createMailData();

    }

    createMailData() {
        const queryParams = new URLSearchParams({
            tenantName: localStorage.getItem("tenantName") || "",
            manualLogin: localStorage.getItem("manualLogin") || ""
        }).toString();
        const firmName = localStorage.getItem('tenantName')?.trim();
        this.name = this._sideBaseService.MatterModel.client.firstName + " " + this._sideBaseService.MatterModel.client.lastName;
        this.emailId = this._sideBaseService.MatterModel.client.emailAddress;
        this.header = `${firmName} has requested you to complete a Probate Information Questionnaire – Opening Survey`;
        this.headerSurvey = `${firmName} has requested you to complete a Probate Information Questionnaire – Inventory Survey`;
        this.headerSurveyAccounting = `${firmName} has requested you to complete a Probate Information Questionnaire – Accounting Survey`;
        const headerSurveyNewlyDiscovered = `${firmName} has requested you to complete a Probate Information Questionnaire – Newly Discovered Assets`;

        this.mailBody = "Dear " + this.name + "," + "\n\n" + "As we start the probate process, your input is invaluable to us in ensuring that we provide all of the relevant information to the court. We kindly request you to take a moment to complete our survey form that interviews you about the details of your matter. To access the survey, please click on the following website link or copy and paste it into your web browser: \n\n"
            + this.url + "\n\n In addition to the survey, we also require certain documents to proceed with the probate process.\n\n" + "1. Death Certificate: Please provide a copy of the deceased's death certificate.\n" + "2. Last Will and Testament: Attach a copy of the deceased's last will and testament, if available. \n" + "3. Funeral Bills and Proof of Payment: Include copies of any funeral bills and proof of payment related to the funeral expenses.\n\n" + "Your cooperation will enable us to proceed with the probate process smoothly and efficiently.  If you have any questions or require assistance with any aspect of this process, please do not hesitate to contact our office. We are here to assist you throughout this process. \n" + "Thank you for your cooperation and trust in our services." + "\n\n" + "Best Regards";

        this.mailBodyInventory = "Dear " + this.name + "," + "\n\n" + "As we commence the probate process, your input is invaluable to us in ensuring that we provide you with the best possible support. We kindly request you to take a moment to complete our survey form, which will help us tailor our services to your specific needs. \n" + "Your contribution will help us enhance our services during this challenging time. Your feedback is highly appreciated. \n\n" + "In addition to the survey, we also require certain documents to proceed with the probate process efficiently. Kindly arrange to provide the following documents: \n"
            + "1. Bank Statement \n" + "2. Investment Statement \n" + "3. Retirement Account Statement \n" + "4. Vehicle Titles \n" + "5. Life Insurance Policies \n" + "6. Additional Assets \n" + "7. Funeral Bill and Proof of Payment\n" + "8. Medical Bills \n" + "9. Copies of Bills \n" + "\n\n To access the survey, please click on the following URL or copy and paste it into your web browser:" + "\n\n" +
            this.url + "\n\n If you have any questions or require assistance with any aspect of this process, please do not hesitate to contact our office. We are here to assist you throughout this process and make it as straightforward as possible. \n" + "Thank you for your cooperation and trust in our services." + "\n\n" + "Best Regards";

        this.mailBodyAccouting = "Dear " + this.name + "," + "\n\n" + "As we commence the probate process, your input is invaluable to us in ensuring that we provide you with the best possible support. We kindly request you to take a moment to complete our survey form, which will help us tailor our services to your specific needs. \n" + "Your participation in this survey will greatly assist us in understanding your requirements and expectations. Your contribution will help us enhance our services during this challenging time. Your feedback is highly appreciated. \n" + "In addition to the survey, we also require certain documents to proceed with the probate process efficiently. Kindly arrange to provide the following documents:" + "\n\n" +
            "1. Bank Statement \n" + "2. Mortgage Statement\n" + "3. Investment Statement \n" + "4. Retirement Account Statement \n" + "5. Vehicle Titles \n" + "6. Life Insurance policies \n" + "7. Proof of any other assets\n" + "8. Funeral Bills and Proof of payments \n" + "9. Medical Bills \n" + "10. Copies of any other Bills " + "\n\n To access the survey, please click on the following URL or copy and paste it into your web browser:" + "\n\n" +
            this.url + "\n\n We are here to assist you throughout this process and make it as straightforward as possible. \n" + "Thank you for your cooperation and trust in our services." + "\n\n" + "Best Regards";



        this.mailBodyNewlyDiscoveredAssets = "Dear " + this.name + "," + "\n\n" + "We have filed the inventory for the estate. However, we need to confirm that you have not discovered any additional assets since the filing of the inventory. \n\n" + "We kindly request you to take a moment to complete our Newly Discovered Asset Survey form, which will help us tailor our services to your specific needs. If you have not discovered any new assets, please click the checkbox at the top of the form. Your contribution will help us enhance our services during this challenging time. Your feedback is highly appreciated. \n\n" + "If there are newly discovered assets, in addition to the survey data, we also require proof of the assets which may include the following documents: " + "\n\n" +
            "1. Bank Statement \n" + "2. Investment Statement \n" + "3. Retirement Account Statement \n" + "4. Vehicle Titles \n" + "5. Life Insurance Policies \n" + "6. Additional Assets\n" + "7. Funeral Bill and Proof of Payment \n" + "8. Medical Bills \n" + "9. Copies of Bills " + "\n\n To access the survey and upload the documents, please click on the following URL or copy and paste it into your web browser:" + "\n\n" +
            this.url + "\n\n We are here to assist you throughout this process and make it as straightforward as possible. \n" + "Thank you for your cooperation and trust in our services." + "\n\n" + "Best Regards";


        this.mail = "mailto:" + this.emailId + "?Subject=" + this.header + "&body=" + encodeURIComponent(this.mailBody);
        this.surveyMail = "mailto:" + this.emailId + "?Subject=" + this.headerSurvey + "&body=" + encodeURIComponent(this.mailBodyInventory);
        this.accountingMail = "mailto:" + this.emailId + "?Subject=" + this.headerSurveyAccounting + "&body=" + encodeURIComponent(this.mailBodyAccouting);
        this.newlyDiscoveredMail = "mailto:" + this.emailId + "?Subject=" + headerSurveyNewlyDiscovered + "&body=" + encodeURIComponent(this.mailBodyNewlyDiscoveredAssets);

    }
    ngOnInit(): void {
        this.checkV2InUrl();
        this._apiService.setLoading(true);
        this.matterDetails = this._sideBaseService.MatterModel;
        this.loadRemoteSurvey(1);
        this.saveSurveyLink('opening', false);

        // Subscribe to read-only mode changes
        this.currentUserService.user$.subscribe(user => {
            this.isReadOnlyMode = user.isReadOnlyMode || user.isTrialExpired || false;
        });
    }

    checkV2InUrl(): void {
        const currentUrl = window.location.href;
        this.isV2Url = currentUrl.toLowerCase().includes('v2');
    }

    onSurveyTypeChange(type: number) {
        this.activeTab = type;
        if (type == 1) {
            this.saveSurveyLink('opening', false);
        }
        else if (type == 2) {
            this.saveSurveyLink('inventory', false);
        }
        else if (type == 3) {
            this.saveSurveyLink('accounting', false);
        }
        else if (type == 4) {
            this.saveSurveyLink('newlyDiscoveredAssets', false);
        }
        this.loadRemoteSurvey(type);
    }

    async loadRemoteSurvey(type?: number): Promise<void> {
        this._apiService.setLoading(true); // Start loader
        try {
            const m = await loadRemoteModule({
                type: 'module',
                remoteEntry: this._apiService.ConfigurationModel.remoteJs,
                exposedModule: './Module'
            });
            this.surveyComponentRef.clear();

            const tenantId = this.currentUserService.getProperty('tenantId') || this._apiService.ConfigurationModel.tenantId;
            console.log('Tenant ID:', tenantId);
            let surveyTypeId = type === 1 ? 'opening' : (type === 4 ? 'newlyDiscoveredAssets' : (type === 2 ? 'inventory' : 'accounting'));
            if (type === 5) {
                surveyTypeId = 'assetTransferring';
            }

            const componentRef = this.surveyComponentRef.createComponent(m.SurveyComponent);
            componentRef.setInput('surveyTypeId', surveyTypeId);
            componentRef.setInput('matterId', "matter_" + this.matterDetails.iid);
            componentRef.setInput('fromLawFirmApp', true);
            componentRef.setInput('apiUrlFromLawFirm', this._apiService.ConfigurationModel.apiGateWayUrl);
            componentRef.setInput('tenantId', tenantId);
            componentRef.setInput('isFromLawFirm', true);

            componentRef.setInput('manualLogin', localStorage.getItem("manualLogin"));
            componentRef.setInput('isReadOnlyMode', this.isReadOnlyMode);


        } catch (error) {
            console.error('Failed to load remote survey:', error);
            this.toaster.error('Something went wrong', 'Error');
        } finally {
            this._apiService.setLoading(false); // Stop loader
        }
    }

    async copyMessage() {

        this.url = this._apiService.ConfigurationModel.surveyUrl + "opening/matter_" + this._sideBaseService.MatterModel.iid;
    }

    async copyNotification(surveyType: string) {
        if (this.isReadOnlyMode) {
            return;
        }
        this.saveSurveyLink(surveyType, true);

    }
    async copyNotificationForMail(surveyType: string) {
        if (this.isReadOnlyMode) {
            return;
        }
        this.saveSurveyLink(surveyType, false);
    }


    async saveSurveyLink(surveyType?: string, showMessage?: boolean) {

        var isManualLogin = localStorage.getItem("manualLogin");
        const input = {
            matterId: this._sideBaseService.MatterModel.iid,
            surveyType: surveyType,
            status: "Active",
            generatedOn: "",
            surveyLinkUrl: this._apiService.ConfigurationModel.surveyUrl,
            tenantId: this.currentUserService.getProperty('tenantId') || this._apiService.ConfigurationModel.tenantId,
            isFromSSO: isManualLogin === "true" ? false : true
        };
        const response = await fetch(
            this._apiService.ConfigurationModel.apiGateWayUrl,
            {
                method: 'POST',
                headers: {
                    'content-type': 'application/json',
                    tenantId: this.currentUserService.getProperty('tenantId') || this._apiService.ConfigurationModel.tenantId,
                    Authorization: 'Bearer ' + this._apiService.ConfigurationModel.token,
                },
                body: JSON.stringify({
                    query: SAVE_SURVEY_LINK_MUTATION,
                    variables: {
                        input: input,
                    },
                }),
            }
        );
        const rsponseBody = await response.json();
        if (rsponseBody != null && rsponseBody.data != null && rsponseBody.data.createSurveyLink != null) {
            if (showMessage) {
                this.toaster.success("Link Copied Successfully!!", "Copied", 2500);
            }
            this.url = rsponseBody.data.createSurveyLink.surveyLinkUrl;
            this.createMailData();
            setTimeout(() => {
                this._apiService.setLoading(false);
            }, 2000);

        }

    }


    async saveSurveyLinkForSurvey(surveyType?: string, showMessage?: boolean) {
        const input = {
            matterId: this._sideBaseService.MatterModel.iid,
            surveyType: surveyType,
            status: "Active",
            generatedOn: "",
            surveyLinkUrl: this._apiService.ConfigurationModel.surveyUrl,
            tenantId: this.currentUserService.getProperty('tenantId') || this._apiService.ConfigurationModel.tenantId
        };
        const response = await fetch(
            this._apiService.ConfigurationModel.apiGateWayUrl,
            {
                method: 'POST',
                headers: {
                    'content-type': 'application/json',
                    tenantId: this.currentUserService.getProperty('tenantId') || this._apiService.ConfigurationModel.tenantId,
                    Authorization: 'Bearer ' + this._apiService.ConfigurationModel.token,
                },
                body: JSON.stringify({
                    query: SAVE_SURVEY_LINK_MUTATION,
                    variables: {
                        input: input,
                    },
                }),
            }
        );
        const rsponseBody = await response.json();
        if (rsponseBody != null && rsponseBody.data != null && rsponseBody.data.createSurveyLink != null) {
            if (showMessage) {
                this.toaster.success("Link Copied Successfully!!", "Copied", 2500);
            }
            this.url = rsponseBody.data.createSurveyLink.surveyLinkUrl;
            this.createMailDataForSurvey();
            setTimeout(() => {
                this._apiService.setLoading(false);
            }, 2000);

        }

    }

    openMailClient() {
        const recipient = this.emailId;
        let mailtoLink = `mailto:${recipient}?subject=${this.header}&body=${this.mail}`;
        if (mailtoLink != undefined && this.mailBody != undefined) {
            mailtoLink = "mailto:" + this.emailId + "?Subject=" + this.header + "&body=" + encodeURIComponent(this.mailBody);
        }
        window.location.href = mailtoLink;
        // Or use window.open(mailtoLink, '_blank');
    }

    createMailDataForSurvey() {
        const queryParams = new URLSearchParams({
            tenantName: localStorage.getItem("tenantName") || "",
            manualLogin: localStorage.getItem("manualLogin") || ""
        }).toString();

        this.name = this._sideBaseService.MatterModel.client.firstName + " " + this._sideBaseService.MatterModel.client.lastName;
        this.emailId = this._sideBaseService.MatterModel.client.emailAddress;
        const firmName = localStorage.getItem('tenantName')?.trim();
        if (this.activeTab == 1) {
            this.header = `${firmName} has requested you to complete a Probate Information Questionnaire – Opening Survey`;
            this.mailBody = "Dear " + this.name + "," + "\n\n" + "As we start the probate process, your input is invaluable to us in ensuring that we provide all of the relevant information to the court. We kindly request you to take a moment to complete our survey form that interviews you about the details of your matter. To access the survey, please click on the following website link or copy and paste it into your web browser: \n\n"
                + this.url + "\n\n In addition to the survey, we also require certain documents to proceed with the probate process.\n\n" + "1. Death Certificate: Please provide a copy of the deceased's death certificate.\n" + "2. Last Will and Testament: Attach a copy of the deceased's last will and testament, if available. \n" + "3. Funeral Bills and Proof of Payment: Include copies of any funeral bills and proof of payment related to the funeral expenses.\n\n" + "Your cooperation will enable us to proceed with the probate process smoothly and efficiently.  If you have any questions or require assistance with any aspect of this process, please do not hesitate to contact our office. We are here to assist you throughout this process. \n" + "Thank you for your cooperation and trust in our services." + "\n\n" + "Best Regards";

            this.openMailClient();
        }
        else if (this.activeTab == 2) {
            this.header = `${firmName} has requested you to complete a Probate Information Questionnaire – Inventory Survey`;
            this.mailBody = "Dear " + this.name + "," + "\n\n" + "As we commence the probate process, your input is invaluable to us in ensuring that we provide you with the best possible support. We kindly request you to take a moment to complete our survey form, which will help us tailor our services to your specific needs. \n" + "Your contribution will help us enhance our services during this challenging time. Your feedback is highly appreciated. \n\n" + "In addition to the survey, we also require certain documents to proceed with the probate process efficiently. Kindly arrange to provide the following documents: \n"
                + "1. Bank Statement \n" + "2. Investment Statement \n" + "3. Retirement Account Statement \n" + "4. Vehicle Titles \n" + "5. Life Insurance Policies \n" + "6. Additional Assets \n" + "7. Funeral Bill and Proof of Payment\n" + "8. Medical Bills \n" + "9. Copies of Bills \n" + "\n\n To access the survey, please click on the following URL or copy and paste it into your web browser:" + "\n\n" +
                this.url + "\n\n If you have any questions or require assistance with any aspect of this process, please do not hesitate to contact our office. We are here to assist you throughout this process and make it as straightforward as possible. \n" + "Thank you for your cooperation and trust in our services." + "\n\n" + "Best Regards";
            this.openMailClient();
        }
        else if (this.activeTab == 3) {
            this.header = `${firmName} has requested you to complete a Probate Information Questionnaire – Accounting Survey`;
            this.mailBody = "Dear " + this.name + "," + "\n\n" + "As we commence the probate process, your input is invaluable to us in ensuring that we provide you with the best possible support. We kindly request you to take a moment to complete our survey form, which will help us tailor our services to your specific needs. \n" + "Your participation in this survey will greatly assist us in understanding your requirements and expectations. Your contribution will help us enhance our services during this challenging time. Your feedback is highly appreciated. \n" + "In addition to the survey, we also require certain documents to proceed with the probate process efficiently. Kindly arrange to provide the following documents:" + "\n\n" +
                "1. Bank Statement \n" + "2. Mortgage Statement\n" + "3. Investment Statement \n" + "4. Retirement Account Statement \n" + "5. Vehicle Titles \n" + "6. Life Insurance policies \n" + "7. Proof of any other assets\n" + "8. Funeral Bills and Proof of payments \n" + "9. Medical Bills \n" + "10. Copies of any other Bills " + "\n\n To access the survey, please click on the following URL or copy and paste it into your web browser:" + "\n\n" +
                this.url + "\n\n We are here to assist you throughout this process and make it as straightforward as possible. \n" + "Thank you for your cooperation and trust in our services." + "\n\n" + "Best Regards";
            this.openMailClient();
        }

        else if (this.activeTab == 4) {
            this.header = `${firmName} has requested you to complete a Probate Information Questionnaire – Newly Discovered Assets`;
            this.mailBody = "Dear " + this.name + "," + "\n\n" + "We have filed the inventory for the estate. However, we need to confirm that you have not discovered any additional assets since the filing of the inventory. \n\n" + "We kindly request you to take a moment to complete our Newly Discovered Asset Survey form, which will help us tailor our services to your specific needs. If you have not discovered any new assets, please click the checkbox at the top of the form. Your contribution will help us enhance our services during this challenging time. Your feedback is highly appreciated. \n\n" + "If there are newly discovered assets, in addition to the survey data, we also require proof of the assets which may include the following documents: " + "\n\n" +
                "1. Bank Statement \n" + "2. Investment Statement \n" + "3. Retirement Account Statement \n" + "4. Vehicle Titles \n" + "5. Life Insurance Policies \n" + "6. Additional Assets\n" + "7. Funeral Bill and Proof of Payment \n" + "8. Medical Bills \n" + "9. Copies of Bills " + "\n\n To access the survey and upload the documents, please click on the following URL or copy and paste it into your web browser:" + "\n\n" +
                this.url + "\n\n We are here to assist you throughout this process and make it as straightforward as possible. \n" + "Thank you for your cooperation and trust in our services." + "\n\n" + "Best Regards";
            this.openMailClient();
        }
    }
}