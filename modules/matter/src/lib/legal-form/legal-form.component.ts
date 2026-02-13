import { Component, Inject, OnDestroy, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { matterDetails } from '../../../../models/matterModel';
import { HttpClient } from '@angular/common/http';
import { ILegalFormData, legalFormStatus } from '../interfaces/matter';
import { MatMenuTrigger } from '@angular/material/menu';
import { ALL_LEGAL_FORM_DATA_FETCH, GET_DOWNLOAD_LEGAL_FORM_QUERY_FETCH, LEGAL_FORM_DATA_FETCH, HAMILTON_LEGAL_FORM_BY_NAME, HAMILTON_LEGAL_FORM_FETCH } from '../GraphQL/queries';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { DialogComponent } from '@kingprobate/dialog';
import { IndividualConfig, ToastrService } from 'ngx-toastr';
import { MatterService } from '../services/matter.service';
import { DOCUMENT } from '@angular/common';
import { UPDATE_MATTER_FETCH } from '../GraphQL/mutation';
import { MatterEditUpsertInput } from '../../../../models/matterUpsertInput';
import { CountyEnum } from '../enum/countyEnum';
import { CurrentUserService } from 'src/services/current-user.service';
import { ESignModalComponent } from '../../../../../src/app/shared/components/e-sign-modal/e-sign-modal.component';
import { SidebarService } from '../services/sidebar.service';
import { ApiService } from '../../../../../src/services/apiService.service';
import { FeatureFlagService } from '../services/feature-flag.service';
import { SignWellPageComponent } from '../../../../../src/app/shared/components/signwell/signwell-page.component';
import { ESignHistorySidebarService, ESignHistoryData } from '../../../../../src/app/shared/components/esign-history-sidebar/esign-history-sidebar.component';
@Component({
    selector: 'app-legal-form',
    templateUrl: './legal-form.component.html',
    styleUrls: ['./legal-form.component.scss'],
})


export class LegalFormComponent implements OnInit, OnDestroy {
    filters = [
        {
            label: 'Stages',
            options: [
                { label: 'Opening', value: 'opening', checked: true },
                { label: 'Inventory', value: 'inventory', checked: false },
                { label: 'Asset Transfer', value: 'asset transfer', checked: false },
                { label: 'Accounting', value: 'accounting', checked: false },
            ]
        }
    ];
    public filterModel = {
        // eslint-disable-next-line @typescript-eslint/no-array-constructor
        stage: new Array(),
        Attorney: new Array(),
        name: '',
    };
    @ViewChild('pdfPreviewTemplate') pdfPreviewTemplate!: DialogComponent;
    @ViewChild('signWellComponent') signWellComponent!: SignWellPageComponent;
    @ViewChild('tableContainer') tableContainer!: any;
    @ViewChild(MatMenuTrigger)
    ddTrigger!: MatMenuTrigger;
    checkAll: boolean;
    url: string = '/assets/legalFormData.json';
    legalFormList: any;
    legalFormListDuplicate: any;
    legalFormListOriginal: any;
    legalFormListDuplicateBeforeFilter: any;
    isArchive: boolean = false;
    stage: string = '';
    stageStatus: string = '';
    public submitted = false;
    toast: any
    isShowAllClicked: any
    isEFillingClicked: any;

    stageStatuses: any[];
    matterDetails!: matterDetails;
    clientName!: string;
    updatedOn: any;
    days!: number;
    id: string | null;
    isActive: boolean;
    legalFormStatus: any;
    fileUrl: string;
    count: number = 2;
    model: any;
    zip = new JSZip();
    private fileUrls: any[] = [];
    private fileUrlsZip: string[] = [];
    private fileName: string[] = [];
    private fileNameZip: string[] = [];
    private fileNameForZip: string = "";
    matterDetail!: matterDetails;
    isFranklinCounty: boolean = false;
    isHamiltonCounty: boolean = false;
    isCalifoniaCounty: boolean = false;
    isFileSelected: boolean;
    searchTitle: string = '';
    searchESignedTitle: string = '';
    totalLegalFormsCount: number = 0;
    legalFormVisibleCount: number = 0;
    legalFormVisibleTotalCount: number = 0;
    originalLegalFormVisibleTotalCount: number = 0;
    isReadOnlyMode: boolean = false;
    currentTab: string = 'allforms';
    unsignedFormsCount: number = 0;
    esignedFormsCount: number = 0;
    originalESignedFormsCount: number = 0;
    esignedFormsData: any[] = [];
    isCheckItemMin: boolean = false;
    selectedESignedFormsCount: number = 0;
    currentFormData: any = null;
    isEsignTabEnabled: boolean = false;

    constructor(
        public dialog: MatDialog,
        private readonly route: ActivatedRoute,
        private readonly http: HttpClient,
        private readonly toastr: ToastrService,
        private readonly _matterService: MatterService,
        private readonly _sideBaseService: SidebarService,
        private readonly _apiService: ApiService,
        @Inject(DOCUMENT) private document: Document,
        private readonly currentUserService: CurrentUserService,
        private readonly _featureFlagService: FeatureFlagService,
        private readonly _eSignHistoryService: ESignHistorySidebarService,
        private readonly cdr: ChangeDetectorRef,
    ) {

        this.legalFormStatus = new legalFormStatus();
        const elem = document.getElementById('layoutMain');
        elem?.classList.add('gap-0');
        this.id = "";
        this.stageStatuses = [];
        this.isActive = true;
        this.stage = "";
        this.stageStatus = "";
        this.fileUrl = "";
        this.checkAll = false;
        this.isFileSelected = false;
    }

    async ngOnInit(): Promise<void> {
        this._apiService.setLoading(true);
        await this._featureFlagService.waitUntilReady();
        this.isEsignTabEnabled = this._featureFlagService.isFeatureOn('esignature_tab');

        // Ensure user is not on esigned tab if feature is disabled
        if (this.currentTab === 'esigned' && !this.isEsignTabEnabled) {
            this.currentTab = 'allforms';
        }

        this.isFranklinCounty = this._sideBaseService.MatterModel.courtName.trimStart().trimEnd().toLowerCase() == CountyEnum.COURTNAME;
        this.checkAll = false;
        this.isShowAllClicked = false
        this.isEFillingClicked = this._sideBaseService.MatterModel.eFilingToggle;
        // this.getFormStatus();
        this.id = this.route.snapshot.paramMap.get("id");
        this.legalFormList = {};
        this.isEFillingClicked = this._sideBaseService.MatterModel.eFilingToggle;

        // Determine which JSON file to load based on court name
        const courtNameLower = this._sideBaseService.MatterModel.courtName.trimStart().trimEnd().toLowerCase();
        const isHamiltonCourt = courtNameLower === CountyEnum.HAMILTON_COURTNAME;

        const isCaliCourt = courtNameLower === CountyEnum.CALIFONIA_COURTNAME;
        this.isCalifoniaCounty = isCaliCourt;
        this.isHamiltonCounty = isHamiltonCourt;
        // Load appropriate JSON file
        let jsonUrl = isHamiltonCourt
            ? '/assets/legalform.hamilton.json'
            : this.url;

        // jsonUrl = isCaliCourt
        //     ? '/assets/legalform.cali.json'
        //     : jsonUrl;

        if (this.isCalifoniaCounty) {
            this.isHamiltonCounty = false;
        }

        this.http.get(jsonUrl).subscribe(res => {
            // Filter out items with stage 'Asset Transfer' or 'Misc.' only for Hamilton County
            const filteredRes = res as any[];

            filteredRes.forEach(form => {
                this.legalFormList[form.legalFormName] = form;
            });

            this.legalFormListOriginal = filteredRes;
            this.legalFormListDuplicate = filteredRes;
            this.totalLegalFormsCount = this.legalFormListDuplicate.length;
            this.unsignedFormsCount = this.legalFormListDuplicate.length;

            console.log(this.legalFormListDuplicate);
            // Get E-Signed forms and count after loading JSON File (only if feature is enabled)
            if (this.isEsignTabEnabled) {
                this.getESignedForms(this._sideBaseService.MatterModel.iid);
            }

            // Fetch form status based on county
            if (this.isHamiltonCounty) {
                this.getHamiltonFormStatus();
            } else {
                if (!this.isCalifoniaCounty) {
                    this.getFormStatus();
                }
            }
        });


        // Subscribe to read-only mode changes
        this.currentUserService.user$.subscribe(user => {
            this.isReadOnlyMode = user.isReadOnlyMode || user.isTrialExpired || false;
        });

        console.log("isFranklinCounty", this.isFranklinCounty);

    }
    ngOnDestroy(): void {
        const elem = document.getElementById('layoutMain');
        elem?.classList.remove('gap-0');
    }
    // ========================================
    // All Forms Methods
    // ========================================
    checkForSelectedValue(legalForm: any, event: any) {

        let checkedValues = this.legalFormListDuplicate.filter((attorney: any) => attorney.isChecked);

        if (checkedValues.length > 10) {

            const selectLegalForm = this.legalFormListDuplicate.filter((attorney: any) => attorney.graphQLFormName == legalForm.graphQLFormName);

            if (selectLegalForm.length > 0) {
                selectLegalForm[0].isChecked = false;
            }
            checkedValues = this.legalFormListDuplicate.filter((attorney: any) => attorney.isChecked);
            this.toast = {
                message: 'You can download up to 10 legal forms at a time.',
                title: 'Download',
                type: "s",
                ic: {
                    timeOut: 2500,
                    closeButton: true,
                } as IndividualConfig,
            };

            this.toastr.info(
                this.toast.message,
                this.toast.title,
                this.toast.ic,
            );

            event.target.checked = false;
            return;
        }

        const openingSurcveyCount = this.legalFormListDuplicate.filter((attorney: any) => attorney.visible);
        if (checkedValues.length > 0) {
            this.isFileSelected = true;
            this.count = checkedValues.length;
        }
        else {
            this.isFileSelected = false;
            this.count = 0;
            this.checkAll = false;
        }
    }
    getVisibleFilteredForms() {
        console.log("getVisibleFilteredForms called");
        console.log(this.legalFormListDuplicateArray);
        let arr = this.legalFormListDuplicateArray || [];
        if (this.searchTitle && this.searchTitle.trim()) {
            const search = this.searchTitle.trim().toLowerCase();
            arr = arr.filter((item: any) =>
                (item.title && item.title.toLowerCase().includes(search)) ||
                (item.legalFormName && item.legalFormName.toLowerCase().includes(search))
            );
        }
        const filteredArr = arr.filter((item: any) => item.visible === true);

        // Update count based on search results
        if (this.isFranklinCounty) {
            this.legalFormVisibleTotalCount = filteredArr.filter((item: any) =>
                (item.county == CountyEnum.ALL || item.county == CountyEnum.FRANKLIN)
            ).length;
        } else {
            this.legalFormVisibleTotalCount = filteredArr.filter((item: any) =>
                (item.county == CountyEnum.ALL || item.county == CountyEnum.OTHER || item.county == CountyEnum.HAMILTON)
            ).length;
        }

        return filteredArr;
    }
    async getHamiltonFormStatus() {
        this._apiService.setLoading(true)
        const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
            },
            body: JSON.stringify({
                query: HAMILTON_LEGAL_FORM_FETCH,
                variables: {
                    id: this._sideBaseService.MatterModel.iid,
                },
            })
        })
        const responseBody = await response.json();
        if (responseBody.data) {
            this.legalFormStatus = responseBody.data;
            this.setLegalFormStatusForHamilton();
        } else {
            this._apiService.setLoading(false)
            this.toastr.error('Something went wrong. Please try again.', 'Error');
        }
    }
    async getFormStatus() {
        this._apiService.setLoading(true)
        const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
            },
            body: JSON.stringify({
                query: ALL_LEGAL_FORM_DATA_FETCH,
                variables: {
                    id: this._sideBaseService.MatterModel.iid,
                },
            })
        })
        const responseBody = await response.json();
        if (responseBody.data != undefined) {
            this.legalFormStatus = responseBody.data;
            setTimeout(() => {
                this.setLegalFormStatus();
                this._apiService.setLoading(false)
            }, 100)

        }
        else {
            this._apiService.setLoading(false)
        }
        // this._apiService.setLoading(true)
        // setTimeout(() => {
        //     this._apiService.setLoading(false)
        // }, 2000)
        return responseBody.data;
    }
    openDialog(legalForm: ILegalFormData, isEmptyForm: boolean) {
        this.openDialogForLegalForm(legalForm, isEmptyForm, legalForm.legalFormName, legalForm.shortName);
    }
    openDialogForLegalForm(legalForm: ILegalFormData, isFromEmpty: boolean, legalFormName: string, shortName: string) {
        if (!isFromEmpty) {
            this.getLegalFormDataByFetch(legalForm, false, shortName);
        } else {
            window.open(this.legalFormList[legalFormName].blankFormUrl, "_blank");
        }
    }
    private setFilledFormUrl(graphQLFormName: string, filledFormUrl: string): void {
        if (this.legalFormList && filledFormUrl) {
            // Find the form key in legalFormList by matching graphQLFormName
            for (const formKey in this.legalFormList) {
                if (this.legalFormList[formKey].graphQLFormName === graphQLFormName) {
                    this.legalFormList[formKey].filledFormUrl = filledFormUrl;
                    break;
                }
            }
        }
    }
    // Other's Functions
    async getLegalFormDataByFetch(data: ILegalFormData, fromPreview: boolean, formName: string): Promise<any> {
        this._apiService.setLoading(true)
        try {
            const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
                method: 'POST',
                headers: {
                    'content-type': 'application/json',
                    tenantId: this._apiService.ConfigurationModel.tenantId,
                    Authorization: "Bearer " + this._apiService.ConfigurationModel.token
                },
                body: JSON.stringify({
                    query: this.isHamiltonCounty ? HAMILTON_LEGAL_FORM_BY_NAME : LEGAL_FORM_DATA_FETCH,
                    variables: {
                        id: this._sideBaseService.MatterModel.iid,
                        formName: data.graphQLFormName,
                    },
                })
            })

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const responseBody = await response.json();

            if (responseBody.errors) {
                throw new Error('GraphQL errors in response');
            }

            if (this.isHamiltonCounty) {
                const filledFormUrl = responseBody.data.legalFormByName?.[data.graphQLFormName]?.filledFormUrl || '';
                this.setFilledFormUrl(data.graphQLFormName, filledFormUrl);
                window.open(filledFormUrl, "_blank");
                this._apiService.setLoading(false);
                return;
            }

            if (formName == "10" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey10 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey10.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey10.filledFormUrl;
            }

            else if (formName == "20" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey20 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey20.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey20.filledFormUrl;
            }

            else if (formName == "20p" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey20p != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey20p.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey20.filledFormUrl;
            }

            else if (formName == "e20" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurveye20 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurveye20.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurveye20.filledFormUrl;
            }
            else if (formName == "e20e" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurveye20e != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurveye20e.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurveye20e.filledFormUrl;
            }
            else if (formName == "e20w" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurveye20w != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurveye20w.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurveye20w.filledFormUrl;
            }
            else if (formName == "21" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey21 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey21.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey21.filledFormUrl;
            }
            else if (formName == "1C" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey1C != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey1C.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey1C.filledFormUrl;
            }
            else if (formName == "1E" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey1E != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey1E.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey1E.filledFormUrl;
            }
            else if (formName == "1V" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey1V != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey1V.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey1V.filledFormUrl;
            }

            else if (formName == "1S" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurvey1s != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurvey1s.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurvey1s.filledFormUrl;
            }

            else if (formName == "1W" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurvey1w != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurvey1w.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurvey1w.filledFormUrl;
            }
            else if (formName == "1WE" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurvey1we != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurvey1we.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurvey1we.filledFormUrl;
            }
            else if (formName == "60" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.inventorySurvey60 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.inventorySurvey60.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.inventorySurvey60.filledFormUrl;
            }

            else if (formName == "e60" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.inventorySurveyE60 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.inventorySurveyE60.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.inventorySurveyE60.filledFormUrl;
            }

            else if (formName == "e60w" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.inventorySurveyE60W != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.inventorySurveyE60W.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.inventorySurveyE60W.filledFormUrl;
            }

            else if (formName == "e60e" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.inventorySurveyE60E != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.inventorySurveyE60E.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.inventorySurveyE60E.filledFormUrl;
            }

            else if (formName == "61" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.inventorySurvey61 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.inventorySurvey61.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.inventorySurvey61.filledFormUrl;


            }
            else if (formName == "62" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey62 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey62.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey62.filledFormUrl;
            }
            else if (formName == "63" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey63 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey63.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey63.filledFormUrl;
            }
            else if (formName == "6B" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey6b != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey6b.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey6b.filledFormUrl;
            }
            else if (formName == "e6B" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurveyE6B != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurveyE6B.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurveyE6B.filledFormUrl;
            }
            else if (formName == "e6BE" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurveyE6BE != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurveyE6BE.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurveyE6BE.filledFormUrl;
            }

            else if (formName == "42" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey42 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey42.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey42.filledFormUrl;
            }
            else if (formName == "42e" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey42e != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey42e.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey42e.filledFormUrl;
            }
            else if (formName == "42e" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey42e != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey42e.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey42e.filledFormUrl;


            }
            else if (formName == "7A" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey70A != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey70A.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey70A.filledFormUrl;
            }
            else if (formName == "70" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey70 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey70.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey70.filledFormUrl;
            }
            else if (formName == "71" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey71 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey71.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey71.filledFormUrl;
            }
            else if (formName == "e71" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurveyE71 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurveyE71.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurveyE71.filledFormUrl;
            }
            else if (formName == "e71e" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurveyE71E != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurveyE71E.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurveyE71E.filledFormUrl;
            }


            else if (formName == "72" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurvey72 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurvey72.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurvey72.filledFormUrl;
            }
            else if (formName == "e72" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurveyE72 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurveyE72.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurveyE72.filledFormUrl;
            }

            else if (formName == "e72e" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurveyE72e != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurveyE72e.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurveyE72e.filledFormUrl;
            }

            else if (formName == "e72h" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurvey72h != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurvey72h.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurvey72h.filledFormUrl;
            }

            else if (formName == "22" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey22 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey22.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey22.filledFormUrl;
            }
            else if (formName == "22R" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey22R != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey22R.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey22R.filledFormUrl;
            }
            else if (formName == "23" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey23 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey23.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey23.filledFormUrl;
            }
            else if (formName == "23E" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey23E != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey23E.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey23E.filledFormUrl;
            }
            else if (formName == "24" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey24 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey24.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey24.filledFormUrl;
            }

            else if (formName == "30A" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey30A != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey30A.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey30A.filledFormUrl;
            }
            else if (formName == "30Ae" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurveyE30A != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurveyE30A.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurveyE30A.filledFormUrl;
            }
            else if (formName == "30EAe" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurveyE30A != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurveyE30AE.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurveyE30A.filledFormUrl;
            }
            else if (formName == "30B" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey30B != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey30B.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey30B.filledFormUrl;
            }
            else if (formName == "E30B" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurveyE30B != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurveyE30B.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurveyE30B.filledFormUrl;
            }
            else if (formName == "E30BE" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurveyE30BE != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurveyE30BE.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurveyE30BE.filledFormUrl;
            }
            else if (formName == "40A" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey40A != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey40A.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey40A.filledFormUrl;
            }
            else if (formName == "40" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey40 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey40.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey40.filledFormUrl;
            }
            else if (formName == "E40" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurveyE40 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurveyE40.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurveyE40.filledFormUrl;
            }
            else if (formName == "E40W" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurveyE40W != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurveyE40W.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurveyE40W.filledFormUrl;
            }
            else if (formName == "43A" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey43A != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey43A.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey43A.filledFormUrl;
            }
            else if (formName == "44" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey44 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey44.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey44.filledFormUrl;
            }
            else if (formName == "44E" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey44E != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey44E.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey44.filledFormUrl;
            }
            else if (formName == "45" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey45 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey45.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey45.filledFormUrl;
            }
            else if (formName == "45E" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey45E != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey45E.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey45E.filledFormUrl;
            }
            else if (formName == "110A" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.inventorySurvey110A != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.inventorySurvey110A.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.inventorySurvey110A.filledFormUrl;
            }
            else if (formName == "E110A" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.inventorySurveyE110A != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.inventorySurveyE110A.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.inventorySurveyE110A.filledFormUrl;
            }
            else if (formName == "E110AE" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.inventorySurveyE110AE != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.inventorySurveyE110AE.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.inventorySurveyE110AE.filledFormUrl;
            }
            else if (formName == "90" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.inventorySurvey90 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.inventorySurvey90.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.inventorySurvey90.filledFormUrl;
            }

            else if (formName == "1CC" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurvey1CC != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurvey1CC.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurvey1CC.filledFormUrl;
            }
            else if (formName == "131" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurvey131 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurvey131.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurvey131.filledFormUrl;
            }
            else if (formName == "134" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurvey134 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurvey134.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurvey134.filledFormUrl;
            }
            else if (formName == "135" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurvey135 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurvey135.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurvey135.filledFormUrl;
            }

            else if (formName == "136A" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurvey136A != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurvey136A.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurvey136A.filledFormUrl;
            }

            else if (formName == "E136A" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurveyE136A != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurveyE136A.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurveyE136A.filledFormUrl;
            }

            else if (formName == "E136AE" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurveyE136AE != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurveyE136AE.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurveyE136AE.filledFormUrl;
            }

            else if (formName == "130B" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurvey130B != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurvey130B.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurvey130B.filledFormUrl;
            }
            else if (formName == "90C" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransfering90C != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransfering90C.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransfering90C.filledFormUrl;
            }
            else if (formName == "E90C" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransferingE90C != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransferingE90C.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransferingE90C.filledFormUrl;
            }
            else if (formName == "E90CE" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransferingE90CE != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransferingE90CE.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransferingE90CE.filledFormUrl;
            }
            else if (formName == "AT90" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransfering90 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransfering90.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransfering90.filledFormUrl;
            }
            else if (formName == "ATE90" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransferingE90 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransferingE90.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransferingE90.filledFormUrl;
            }
            else if (formName == "ATE90E" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransferingE90E != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransferingE90E.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransferingE90E.filledFormUrl;
            }
            else if (formName == "91" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransfering91 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransfering91.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransfering91.filledFormUrl;
            }
            else if (formName == "92" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransfering92 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransfering92.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransfering92.filledFormUrl;
            }
            else if (formName == "92E" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransfering92E != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransfering92E.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransfering92E.filledFormUrl;
            }
            else if (formName == "92E" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransfering92E != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransfering92E.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransfering92.filledFormUrl;
            }
            else if (formName == "9B" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransfering9B != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransfering9B.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransfering9B.filledFormUrl;
            }
            else if (formName == "E9B" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransferingE9B != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransferingE9B.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransferingE9B.filledFormUrl;
            }
            else if (formName == "E9BE" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransferingE9BE != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransferingE9BE.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransferingE9BE.filledFormUrl;
            }
            else if (formName == "AT100" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransfering100 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransfering100.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransfering100.filledFormUrl;
            }

            else if (formName == "ATE100" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransferingE100 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransferingE100.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransferingE100.filledFormUrl;
            }
            else if (formName == "ATE100E" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransferingE100E != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransferingE100E.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransferingE100E.filledFormUrl;
            }


            else if (formName == "AT101" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransfering101 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransfering101.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransfering101.filledFormUrlaccountingsurveyE136a
            }

            else if (formName == "AT101E" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransfering101E != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransfering101E.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransfering101E.filledFormUrl;
            }

            else if (formName == "102" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransfering102 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransfering102.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransfering102.filledFormUrl;
            }
            else if (formName == "102E" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransfering102E != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransfering102E.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransfering102E.filledFormUrl;
            }
            else if (formName == "110B" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransfering110B != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransfering110B.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransfering110B.filledFormUrl;
            }
            else if (formName == "120" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransfering120 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransfering120.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransfering120.filledFormUrl;
            }
            else if (formName == "E120" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransferingE120 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransferingE120.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransferingE120.filledFormUrl;
            }
            else if (formName == "E120E" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransferingE120E != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransferingE120E.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransferingE120E.filledFormUrl;
            }
            else if (formName == "121A" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransfering121A != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransfering121A.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransfering121A.filledFormUrl;
            }
            else if (formName == "121AE" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.assetTransfering121AE != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.assetTransfering121AE.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.assetTransfering121AE.filledFormUrl;
            }
            else if (formName == "137a" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurvey137A != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurvey137A.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurvey137A.filledFormUrl;
            }
            else if (formName == "139" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurvey139 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurvey139.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurvey139.filledFormUrl;
            }
            else if (formName == "132" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurvey132 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurvey132.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurvey132.filledFormUrl;
            }
            else if (formName == "138" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey138 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey138.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey138.filledFormUrl;
            }
            else if (formName == "E138" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurveyE138 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurveyE138.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurveyE138.filledFormUrl;
            }
            else if (formName == "E138E" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurveyE138E != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurveyE138E.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurveyE138E.filledFormUrl;
            }
            else if (formName == "130" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurvey130 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurvey130.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurvey130.filledFormUrl;
            }
            else if (formName == "E130" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurveyE130 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurveyE130.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurveyE130.filledFormUrl;
            }
            else if (formName == "E130E" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.accountingSurveyE130E != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.accountingSurveyE130E.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.accountingSurveyE130E.filledFormUrl;
            }
            else if (formName == "1310" && responseBody.data != undefined && responseBody.data.legalFormByName != undefined && responseBody.data.legalFormByName.openingSurvey1310 != null) {
                this._apiService.setLoading(false)
                if (!fromPreview) {
                    window.open(responseBody.data.legalFormByName.openingSurvey1310.filledFormUrl, "_blank");
                }
                setTimeout(() => {
                    this._apiService.setLoading(false)
                }, 2000)
                return responseBody.data.legalFormByName.openingSurvey1310.filledFormUrl;
            }
            return "";
        } catch (error) {
            this._apiService.setLoading(false);
            this.toastr.error('Something went wrong. Please try again.', 'Error');
            console.error('Error fetching legal form data:', error);
            return '';
        }
    }
    toggleHamiltonLegalForms(): void {
        if (!this.isShowAllClicked) {
            // If toggle is OFF, restore original data (you must keep backup outside)
            this.legalFormListDuplicate = [...this.legalFormListOriginal];
            this.legalFormVisibleTotalCount = this.legalFormListDuplicate.length;
            return;
        }
        const stageOrder = [
            "Opening",
            "Inventory",
            "Asset Transfer",
            "Accounting",
            "Misc."
        ];
        // Get current matter stage
        const currentStage = this._sideBaseService.MatterModel.stage;
        // Find index of current stage
        const currentIndex = stageOrder.indexOf(currentStage);
        // Build allowed stages before or equal to current stage, plus Misc.
        const allowedStages = new Set([
            ...stageOrder.slice(0, currentIndex + 1).filter(stage => stage !== "Misc."),
            "Misc."
        ]);
        // Filter the list and update UI
        this.legalFormListDuplicate = this.legalFormListDuplicate.filter((form: any) =>
            allowedStages.has(form.stage)
        );
        this.legalFormVisibleTotalCount = this.legalFormListDuplicate.length;
        this.originalLegalFormVisibleTotalCount = this.legalFormVisibleTotalCount;
    }
    showAllLegalForms($event: any): void {
        this._apiService.setLoading(true);
        this.isShowAllClicked = $event.target.checked;
        if (this.isHamiltonCounty) {
            this.toggleHamiltonLegalForms();
            this._apiService.setLoading(false)
            return;
        }
        if (this.isShowAllClicked) {
            this.legalFormListDuplicate.forEach((currentValue: any) => {
                currentValue.visible = true;
                let stage = this._sideBaseService.MatterModel.stage;
                if (currentValue.legalFormName == 'PC-E-2.0P') {
                    currentValue.visible = false;
                }
                if (stage == 'Inventory') {
                    if (currentValue.legalFormName == 'PC-E-13.8') {
                        currentValue.visible = true;
                    }
                    if (currentValue.stage == 'Opening') {
                        currentValue.visible = true;
                    }
                    if (currentValue.stage == 'Accounting') {
                        currentValue.visible = false;
                    }
                    if (currentValue.stage == 'Asset Transfer') {
                        currentValue.visible = false;
                    }
                    if (currentValue.legalFormName == 'PC-E-13.0B') {
                        currentValue.visible = false;
                    }
                    if (currentValue.legalFormName == 'PC-EGT-1.W') {
                        currentValue.visible = false;
                    }
                    if (currentValue.legalFormName == 'PC-E-9.0' && currentValue.stage == 'Inventory') {
                        currentValue.visible = false;
                    }
                }
                else if (stage == 'Opening') {
                    if (currentValue.stage == 'Inventory') {
                        currentValue.visible = false;
                    }
                    if (currentValue.stage == 'Accounting') {
                        currentValue.visible = false;
                    }
                    if (currentValue.stage == 'Asset Transfer') {
                        currentValue.visible = false;
                    }
                }
                else if (stage == 'Accounting') {
                    if (currentValue.stage == 'Inventory') {
                        currentValue.visible = true;
                    }
                    if (currentValue.stage == 'Opening') {
                        currentValue.visible = true;
                    }
                    if (currentValue.stage == 'Accounting') {
                        currentValue.visible = true;
                    }
                    if (currentValue.stage == 'Asset Transfer') {
                        currentValue.visible = true;
                    }
                    if (currentValue.legalFormName == 'PC-E-13.8') {
                        currentValue.visible = true;
                    }
                    if (currentValue.legalFormName == 'PC-E-1.CC') {
                        currentValue.visible = true;
                    }
                    if (currentValue.legalFormName == 'PC-E-13.9') {
                        currentValue.visible = true;
                    }
                    if (currentValue.legalFormName == 'PC-E-13.7A') {
                        currentValue.visible = true;
                    }
                    if (currentValue.legalFormName == 'PC-E-13.1') {
                        currentValue.visible = true;
                    }
                    if (currentValue.legalFormName == 'PC-E-13.0') {
                        currentValue.visible = true;
                    }
                    if (currentValue.legalFormName == 'PC-E-13.10') {
                        currentValue.visible = true;
                    }
                    if (currentValue.legalFormName == 'PC-E-13.0B') {
                        currentValue.visible = true;
                    }
                    if (currentValue.legalFormName == 'PC-E-9.0' && currentValue.stage == 'Inventory') {
                        currentValue.visible = false;
                    }
                }
                else if (stage == 'Asset Transfer') {
                    if (currentValue.stage == 'Inventory') {
                        currentValue.visible = true;
                    }
                    if (currentValue.stage == 'Opening') {
                        currentValue.visible = true;
                    }
                    if (currentValue.stage == 'Accounting') {
                        currentValue.visible = false;
                    }
                    if (currentValue.legalFormName == 'PC-E-9.0' && currentValue.stage == 'Inventory') {
                        currentValue.visible = false;
                    }
                    if (currentValue.legalFormName == 'PC-E-13.0') {
                        currentValue.visible = true;
                    }
                    if (currentValue.legalFormName == 'PC-E-1.CC') {
                        currentValue.visible = true;
                    }
                    if (currentValue.legalFormName == 'PC-E-13.9') {
                        currentValue.visible = true;
                    }
                    if (currentValue.legalFormName == 'PC-E-13.6A') {
                        currentValue.visible = true;
                    }
                    if (currentValue.legalFormName == 'PC-E-13.1') {
                        currentValue.visible = true;
                    }
                    if (currentValue.legalFormName == 'PC-E-13.0B') {
                        currentValue.visible = true;
                    }
                    if (currentValue.legalFormName == 'PC-E-9.0' && currentValue.stage == 'Inventory') {
                        currentValue.visible = false;
                    }
                    if (currentValue.stage == 'Accounting') {
                        currentValue.visible = false;
                    }
                }
            });
            if (this.model != undefined) {
                this.emitFilterModel(this.model);
                this._apiService.setLoading(false)
            }
        }
        else {
            if (this.model != undefined)
                this.emitFilterModel(this.model);
            this._apiService.setLoading(false)
            this.getFormStatus();
        }
        this.getLegalFormCount();
    }
    setLegalFormStatus() {
        let stage = this._sideBaseService.MatterModel.stage;
        this.legalFormList["PC-E-1.0"].status = this.legalFormStatus.legalForms.openingSurvey10?.status;
        this.legalFormList["PC-E-1.0"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey10?.blankFormUrl;

        this.legalFormList["PC-EGT-1.C"].status = this.legalFormStatus.legalForms.openingSurvey1C.status;
        this.legalFormList["PC-EGT-1.C"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey1C.blankFormUrl;

        this.legalFormList["PC-EGT-1.ER"].status = this.legalFormStatus.legalForms.openingSurvey1E.status;
        this.legalFormList["PC-EGT-1.ER"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey1E.blankFormUrl;

        this.legalFormList["ePC-EGT-1.ER"].status = this.legalFormStatus.legalForms.openingSurveyE1E.status;
        this.legalFormList["ePC-EGT-1.ER"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE1E.blankFormUrl;

        this.legalFormList["PC-E-1.V"].status = this.legalFormStatus.legalForms.openingSurvey1V.status;
        this.legalFormList["PC-E-1.V"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey1V.blankFormUrl;

        this.legalFormList["PC-E-2.0"].status = this.legalFormStatus.legalForms.openingSurvey20.status;
        this.legalFormList["PC-E-2.0"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey20.blankFormUrl;


        this.legalFormList["ePC-E-e2.0"].status = this.legalFormStatus.legalForms.openingSurveye20.status;
        this.legalFormList["ePC-E-e2.0"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveye20.blankFormUrl;

        this.legalFormList["ePC-E-e2.0w"].status = this.legalFormStatus.legalForms.openingSurveye20w.status;
        this.legalFormList["ePC-E-e2.0w"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveye20w.blankFormUrl;

        this.legalFormList["PC-E-2.0P"].status = this.legalFormStatus.legalForms.openingSurvey20p.status;
        this.legalFormList["PC-E-2.0P"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey20p.blankFormUrl;
        this.legalFormList["PC-E-2.0P"].visible = false;


        this.legalFormList["PC-E-2.1"].status = this.legalFormStatus.legalForms.openingSurvey21.status;
        this.legalFormList["PC-E-2.1"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey21.blankFormUrl;

        this.legalFormList["PC-E-2.2"].status = this.legalFormStatus.legalForms.openingSurvey22.status;
        this.legalFormList["PC-E-2.2"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey22.blankFormUrl;

        this.legalFormList["PC-E-2.3"].status = this.legalFormStatus.legalForms.openingSurvey23.status;
        this.legalFormList["PC-E-2.3"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey23.blankFormUrl;



        this.legalFormList["ePC-E-2.3"].status = this.legalFormStatus.legalForms.openingSurvey23E.status;
        this.legalFormList["ePC-E-2.3"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey23E.blankFormUrl;

        this.legalFormList["PC-E-3.0A"].status = this.legalFormStatus.legalForms.openingSurvey30A.status;
        this.legalFormList["PC-E-3.0A"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey30A.blankFormUrl;


        this.legalFormList["ePC-E-3.0A"].status = this.legalFormStatus.legalForms.openingSurveyE30A.status;
        this.legalFormList["ePC-E-3.0A"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE30A.blankFormUrl;


        this.legalFormList["ePC-E-3.0Ae"].status = this.legalFormStatus.legalForms.openingSurveyE30AE.status;
        this.legalFormList["ePC-E-3.0Ae"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE30AE.blankFormUrl;


        this.legalFormList["PC-E-3.0B"].status = this.legalFormStatus.legalForms.openingSurvey30B.status;
        this.legalFormList["PC-E-3.0B"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey30B.blankFormUrl;

        this.legalFormList["ePC-E-3.0B"].status = this.legalFormStatus.legalForms.openingSurveyE30B.status;
        this.legalFormList["ePC-E-3.0B"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE30B.blankFormUrl;

        this.legalFormList["ePC-E-3.0Be"].status = this.legalFormStatus.legalForms.openingSurveyE30BE.status;
        this.legalFormList["ePC-E-3.0Be"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE30BE.blankFormUrl;

        this.legalFormList["PC-E-4.0"].status = this.legalFormStatus.legalForms.openingSurvey40.status;
        this.legalFormList["PC-E-4.0"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey40.blankFormUrl;

        this.legalFormList["ePC-E-4.0"].status = this.legalFormStatus.legalForms.openingSurveyE40.status;
        this.legalFormList["ePC-E-4.0"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE40.blankFormUrl;

        this.legalFormList["ePC-E-4.0w"].status = this.legalFormStatus.legalForms.openingSurveyE40W.status;
        this.legalFormList["ePC-E-4.0w"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE40W.blankFormUrl;


        this.legalFormList["PC-E-4.0A"].status = this.legalFormStatus.legalForms.openingSurvey40A.status;
        this.legalFormList["PC-E-4.0A"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey40A.blankFormUrl;

        this.legalFormList["PC-EGT-4.2"].status = this.legalFormStatus.legalForms.openingSurvey42.status;
        this.legalFormList["PC-EGT-4.2"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey42.blankFormUrl;

        this.legalFormList["ePC-EGT-4.2e"].status = this.legalFormStatus.legalForms.openingSurvey42e.status;
        this.legalFormList["ePC-EGT-4.2e"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey42e.blankFormUrl;

        this.legalFormList["PC-E-4.3A"].status = this.legalFormStatus.legalForms.openingSurvey43A.status;
        this.legalFormList["PC-E-4.3A"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey43A.blankFormUrl;

        this.legalFormList["PC-E-4.4"].status = this.legalFormStatus.legalForms.openingSurvey44.status;
        this.legalFormList["PC-E-4.4"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey44.blankFormUrl;

        this.legalFormList["ePC-E-4.4"].status = this.legalFormStatus.legalForms.openingSurvey44E.status;
        this.legalFormList["ePC-E-4.4"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey44E.blankFormUrl;

        this.legalFormList["PC-E-4.5"].status = this.legalFormStatus.legalForms.openingSurvey45.status;
        this.legalFormList["PC-E-4.5"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey45.blankFormUrl;

        this.legalFormList["ePC-E-4.5"].status = this.legalFormStatus.legalForms.openingSurvey45E.status;
        this.legalFormList["ePC-E-4.5"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey45E.blankFormUrl;

        this.legalFormList["PC-E-7.2"].status = this.legalFormStatus.legalForms.accountingSurvey72.status;
        this.legalFormList["PC-E-7.2"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey72.blankFormUrl;


        this.legalFormList["ePC-E-7.2"].status = this.legalFormStatus.legalForms.accountingSurveyE72.status;
        this.legalFormList["ePC-E-7.2"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE72.blankFormUrl;


        this.legalFormList["ePC-E-7.2e"].status = this.legalFormStatus.legalForms.accountingSurveyE72e.status;
        this.legalFormList["ePC-E-7.2e"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE72e.blankFormUrl;

        this.legalFormList["ePC-E-7.2h"].status = this.legalFormStatus.legalForms.accountingSurvey72h.status;
        this.legalFormList["ePC-E-7.2h"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey72h.blankFormUrl;

        if (this._sideBaseService.MatterModel.caseNumber != "" && this._sideBaseService.MatterModel.caseNumber == "") {
            this.legalFormList["PC-E-2.2R"].status = true; //22R
        }
        else {
            this.legalFormList["PC-E-2.2R"].status = false;
        }
        this.legalFormList["PC-E-2.4"].status = this.legalFormStatus.legalForms.openingSurvey24.status;
        this.legalFormList["PC-E-2.4"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey24.blankFormUrl;

        this.legalFormList["PC-E-6.B"].status = true;
        this.legalFormList["PC-E-6.B"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey6b.blankFormUrl;

        this.legalFormList["ePC-E-6.B"].visible = true;
        this.legalFormList["ePC-E-6.B"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE6B.blankFormUrl;

        this.legalFormList["ePC-E-6.Be"].visible = true;
        this.legalFormList["ePC-E-6.Be"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE6BE.blankFormUrl;

        this.legalFormList["PC-E-6.0"].visible = true;
        this.legalFormList["PC-E-6.0"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurvey60.blankFormUrl;


        this.legalFormList["ePC-E-6.0"].status = true;
        this.legalFormList["ePC-E-6.0"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurveyE60.blankFormUrl;

        this.legalFormList["ePC-E-6.0w"].status = this.legalFormStatus.legalForms.inventorySurveyE60W.status;
        this.legalFormList["ePC-E-6.0w"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurveyE60W.blankFormUrl;


        this.legalFormList["ePC-E-6.0e"].status = this.legalFormStatus.legalForms.inventorySurveyE60E.status;
        this.legalFormList["ePC-E-6.0e"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurveyE60E.blankFormUrl;


        this.legalFormList["PC-E-6.1"].status = this.legalFormStatus.legalForms.inventorySurvey61.status;
        this.legalFormList["PC-E-6.1"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurvey61.blankFormUrl;

        this.legalFormList["PC-E-6.2"].status = this.legalFormStatus.legalForms.openingSurvey62.status;
        this.legalFormList["PC-E-6.2"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey62.blankFormUrl;

        this.legalFormList["PC-E-6.3"].status = this.legalFormStatus.legalForms.openingSurvey63.status;
        this.legalFormList["PC-E-6.3"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey63.blankFormUrl;

        this.legalFormList["PC-E-7.0"].status = this.legalFormStatus.legalForms.openingSurvey70.status;
        this.legalFormList["PC-E-7.0"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey70.blankFormUrl;

        this.legalFormList["PC-E-7.0A"].status = this.legalFormStatus.legalForms.openingSurvey70A.status;
        this.legalFormList["PC-E-7.0A"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey70A.blankFormUrl;

        this.legalFormList["PC-E-7.1"].status = this.legalFormStatus.legalForms.openingSurvey71.status;
        this.legalFormList["PC-E-7.1"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey71.blankFormUrl;

        this.legalFormList["ePC-E-7.1"].visible = this.legalFormStatus.legalForms.openingSurveyE71.isVisible;
        this.legalFormList["ePC-E-7.1"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE71.blankFormUrl;

        this.legalFormList["ePC-E-7.1e"].visible = this.legalFormStatus.legalForms.openingSurveyE71E.isVisible;
        this.legalFormList["ePC-E-7.1e"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE71E.blankFormUrl;

        this.legalFormList["PC-E-9.0"].status = this.legalFormStatus.legalForms.inventorySurvey90.status;
        this.legalFormList["PC-E-9.0"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurvey90.blankFormUrl;

        this.legalFormList["PC-E-11.0A"].status = this.legalFormStatus.legalForms.inventorySurvey110A.status;
        this.legalFormList["PC-E-11.0A"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurvey110A.blankFormUrl;

        this.legalFormList["ePC-E-11.0A"].status = this.legalFormStatus.legalForms.inventorySurveyE110A.status;
        this.legalFormList["ePC-E-11.0A"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurveyE110A.blankFormUrl;

        this.legalFormList["ePC-E-11.0Ae"].status = this.legalFormStatus.legalForms.inventorySurveyE110AE.status;
        this.legalFormList["ePC-E-11.0Ae"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurveyE110AE.blankFormUrl;

        this.legalFormList["PC-E-1.CC"].status = this.legalFormStatus.legalForms.accountingSurvey1CC.status;
        this.legalFormList["PC-E-1.CC"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey1CC.blankFormUrl;

        this.legalFormList["PC-E-13.0"].status = this.legalFormStatus.legalForms.accountingSurvey130.status;
        this.legalFormList["PC-E-13.0"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey130.blankFormUrl;

        this.legalFormList["ePC-E-13.0"].status = this.legalFormStatus.legalForms.accountingSurveyE130.status;
        this.legalFormList["ePC-E-13.0"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE130.blankFormUrl;

        this.legalFormList["ePC-E-13.0e"].status = this.legalFormStatus.legalForms.accountingSurveyE130E.status;
        this.legalFormList["ePC-E-13.0e"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE130E.blankFormUrl;


        this.legalFormList["PC-E-13.0B"].status = this.legalFormStatus.legalForms.accountingSurvey130B.status;
        this.legalFormList["PC-E-13.0B"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey130B.blankFormUrl;

        this.legalFormList["PC-E-13.1"].status = this.legalFormStatus.legalForms.accountingSurvey131.status;
        this.legalFormList["PC-E-13.1"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey131.blankFormUrl;

        this.legalFormList["PC-E-13.2"].status = this.legalFormStatus.legalForms.accountingSurvey132.status;
        this.legalFormList["PC-E-13.2"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey132.blankFormUrl;

        this.legalFormList["PC-E-13.4"].status = this.legalFormStatus.legalForms.accountingSurvey134.status;
        this.legalFormList["PC-E-13.4"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey134.blankFormUrl;

        this.legalFormList["PC-E-13.5"].status = this.legalFormStatus.legalForms.accountingSurvey135.status;
        this.legalFormList["PC-E-13.5"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey135.blankFormUrl;

        this.legalFormList["PC-E-13.6A"].status = this.legalFormStatus.legalForms.accountingSurvey136A.status;
        this.legalFormList["PC-E-13.6A"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey136A.blankFormUrl;

        this.legalFormList["ePC-E-13.6A"].status = this.legalFormStatus.legalForms.accountingSurveyE136A.status;
        this.legalFormList["ePC-E-13.6A"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE136A.blankFormUrl;

        this.legalFormList["ePC-E-13.6Ae"].status = this.legalFormStatus.legalForms.accountingSurveyE136AE.status;
        this.legalFormList["ePC-E-13.6Ae"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE136AE.blankFormUrl;

        this.legalFormList["PC-E-13.7A"].status = this.legalFormStatus.legalForms.accountingSurvey137A.status;
        this.legalFormList["PC-E-13.7A"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey137A.blankFormUrl;

        this.legalFormList["PC-E-13.8"].status = true;
        this.legalFormList["PC-E-13.8"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey138.blankFormUrl;

        this.legalFormList["ePC-E-13.8"].status = true;
        this.legalFormList["ePC-E-13.8"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE138.blankFormUrl;

        this.legalFormList["ePC-E-13.8e"].status = true;
        this.legalFormList["ePC-E-13.8e"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE138E.blankFormUrl;


        this.legalFormList["PC-E-13.9"].status = this.legalFormStatus.legalForms.accountingSurvey139.status;
        this.legalFormList["PC-E-13.9"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey139.blankFormUrl;

        this.legalFormList["PC-E-13.10"].status = this.legalFormStatus.legalForms.openingSurvey1310.status;
        this.legalFormList["PC-E-13.10"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey1310.blankFormUrl;

        this.legalFormList["PC-EGT-1.W"].status = this.legalFormStatus.legalForms.accountingSurvey1w.status;
        this.legalFormList["PC-EGT-1.W"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey1w.blankFormUrl;

        this.legalFormList["ePC-EGT-1.W"].status = this.legalFormStatus.legalForms.accountingSurvey1we.status;
        this.legalFormList["ePC-EGT-1.W"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey1we.blankFormUrl;

        this.legalFormList["PC-E-9.0C"].status = this.legalFormStatus.legalForms.assetTransfering90C.status;
        this.legalFormList["PC-E-9.0C"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering90C.blankFormUrl;


        this.legalFormList["ePC-E-9.0C"].status = this.legalFormStatus.legalForms.assetTransferingE90C.status;
        this.legalFormList["ePC-E-9.0C"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE90C.blankFormUrl;

        this.legalFormList["ePC-E-9.0Ce"].status = this.legalFormStatus.legalForms.assetTransferingE90CE.status;
        this.legalFormList["ePC-E-9.0Ce"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE90CE.blankFormUrl;


        this.legalFormList["PC-E-9.0"].status = this.legalFormStatus.legalForms.assetTransfering90.status;
        this.legalFormList["PC-E-9.0"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering90.blankFormUrl;


        this.legalFormList["ePC-E-9.0"].status = this.legalFormStatus.legalForms.assetTransferingE90.status;
        this.legalFormList["ePC-E-9.0"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE90.blankFormUrl;

        this.legalFormList["ePC-E-9.0e"].status = this.legalFormStatus.legalForms.assetTransferingE90E.status;
        this.legalFormList["ePC-E-9.0e"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE90E.blankFormUrl;

        this.legalFormList["PC-E-9.1"].status = this.legalFormStatus.legalForms.assetTransfering91.status;
        this.legalFormList["PC-E-9.1"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering91.blankFormUrl;

        this.legalFormList["PC-E-9.2"].status = this.legalFormStatus.legalForms.assetTransfering92.status;
        this.legalFormList["PC-E-9.2"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering92.blankFormUrl;

        this.legalFormList["ePC-E-9.2"].status = this.legalFormStatus.legalForms.assetTransfering92E.status;
        this.legalFormList["ePC-E-9.2"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering92E.blankFormUrl;

        this.legalFormList["PC-E-9.B"].status = this.legalFormStatus.legalForms.assetTransfering9B.status;
        this.legalFormList["PC-E-9.B"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering9B.blankFormUrl;

        this.legalFormList["ePC-E-9.B"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE9B.blankFormUrl;;
        this.legalFormList["ePC-E-9.B"].status = this.legalFormStatus.legalForms.assetTransferingE9B.status;

        this.legalFormList["ePC-E-9.Be"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE9BE.blankFormUrl;;
        this.legalFormList["ePC-E-9.Be"].status = this.legalFormStatus.legalForms.assetTransferingE9BE.status;


        this.legalFormList["PC-E-10.0"].status = this.legalFormStatus.legalForms.assetTransfering100.status;
        this.legalFormList["PC-E-10.0"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering100.blankFormUrl;


        this.legalFormList["ePC-E-10.0"].status = this.legalFormStatus.legalForms.assetTransferingE100.status;
        this.legalFormList["ePC-E-10.0"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE100.blankFormUrl;


        this.legalFormList["ePC-E-10.0e"].status = this.legalFormStatus.legalForms.assetTransferingE100E.status;
        this.legalFormList["ePC-E-10.0e"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE100E.blankFormUrl;

        this.legalFormList["PC-E-10.1"].status = this.legalFormStatus.legalForms.assetTransfering101.status;
        this.legalFormList["PC-E-10.1"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering101.blankFormUrl;

        this.legalFormList["ePC-E-10.1"].status = this.legalFormStatus.legalForms.assetTransfering101E.status;
        this.legalFormList["ePC-E-10.1"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering101E.blankFormUrl;

        this.legalFormList["PC-E-10.2"].status = this.legalFormStatus.legalForms.assetTransfering102.status;
        this.legalFormList["PC-E-10.2"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering102.blankFormUrl;

        this.legalFormList["ePC-E-10.2"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering102E.blankFormUrl;
        this.legalFormList["ePC-E-10.2"].status = this.legalFormStatus.legalForms.assetTransfering102E.status;


        this.legalFormList["PC-E-11.0B"].status = this.legalFormStatus.legalForms.assetTransfering110B.status;
        this.legalFormList["PC-E-11.0B"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering110B.blankFormUrl;

        this.legalFormList["PC-E-12.0"].status = this.legalFormStatus.legalForms.assetTransfering120.status;
        this.legalFormList["PC-E-12.0"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering120.blankFormUrl;

        this.legalFormList["ePC-E-12.0"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE120.blankFormUrl;
        this.legalFormList["ePC-E-12.0"].status = this.legalFormStatus.legalForms.assetTransferingE120.status;

        this.legalFormList["ePC-E-12.0e"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE120E.blankFormUrl;
        this.legalFormList["ePC-E-12.0e"].status = this.legalFormStatus.legalForms.assetTransferingE120.status;

        this.legalFormList["PC-E-12.1A"].status = this.legalFormStatus.legalForms.assetTransfering121A.status;
        this.legalFormList["PC-E-12.1A"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering121A.blankFormUrl;

        this.legalFormList["ePC-E-12.1A"].status = this.legalFormStatus.legalForms.assetTransfering121AE.status;
        this.legalFormList["ePC-E-12.1A"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering121AE.blankFormUrl;

        //this.legalFormList["PC-E-1.S"].visible = false;
        //this.legalFormList["PC-E-1.S"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey1s.blankFormUrl;
        //this.legalFormList["PC-E-1.S"].status = this.legalFormStatus.legalForms.accountingSurvey1s.status;

        this.settingValueFor1SLegalForms();


        if (stage == 'Opening') {

            this.legalFormList["PC-E-1.0"].visible = this.legalFormStatus.legalForms.openingSurvey10.isVisible;
            this.legalFormList["PC-EGT-1.C"].visible = this.legalFormStatus.legalForms.openingSurvey1C.isVisible;
            this.legalFormList["PC-EGT-1.ER"].visible = this.legalFormStatus.legalForms.openingSurvey1E.isVisible;
            this.legalFormList["ePC-EGT-1.ER"].visible = this.legalFormStatus.legalForms.openingSurveyE1E.isVisible;

            this.legalFormList["PC-E-1.V"].visible = this.legalFormStatus.legalForms.openingSurvey1V.isVisible;
            this.legalFormList["PC-E-2.0"].visible = this.legalFormStatus.legalForms.openingSurvey20.isVisible;
            this.legalFormList["ePC-E-e2.0"].visible = this.legalFormStatus.legalForms.openingSurveye20.isVisible;
            this.legalFormList["ePC-E-e2.0w"].visible = this.legalFormStatus.legalForms.openingSurveye20w.isVisible;
            this.legalFormList["PC-E-2.0P"].visible = this.legalFormStatus.legalForms.openingSurvey20p.isVisible;
            this.legalFormList["PC-E-2.0P"].visible = false;

            this.legalFormList["PC-E-2.1"].visible = this.legalFormStatus.legalForms.openingSurvey21.isVisible;
            this.legalFormList["PC-E-2.1"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey21.blankFormUrl;

            this.legalFormList["PC-E-2.2"].visible = this.legalFormStatus.legalForms.openingSurvey22.isVisible;
            this.legalFormList["PC-E-2.2"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey22.blankFormUrl;

            this.legalFormList["PC-E-2.3"].visible = this.legalFormStatus.legalForms.openingSurvey23.isVisible;
            this.legalFormList["PC-E-2.3"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey23.blankFormUrl;

            this.legalFormList["ePC-E-2.3"].visible = this.legalFormStatus.legalForms.openingSurvey23E.isVisible;
            this.legalFormList["ePC-E-2.3"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey23E.blankFormUrl;


            this.legalFormList["PC-E-3.0A"].visible = this.legalFormStatus.legalForms.openingSurvey30A.isVisible;
            this.legalFormList["PC-E-3.0A"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey30A.blankFormUrl;


            this.legalFormList["ePC-E-3.0A"].visible = this.legalFormStatus.legalForms.openingSurveyE30A.isVisible;
            this.legalFormList["ePC-E-3.0A"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE30A.blankFormUrl;


            this.legalFormList["ePC-E-3.0Ae"].visible = this.legalFormStatus.legalForms.openingSurveyE30AE.isVisible;
            this.legalFormList["ePC-E-3.0Ae"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE30AE.blankFormUrl;

            this.legalFormList["PC-E-3.0B"].visible = this.legalFormStatus.legalForms.openingSurvey30B.isVisible;
            this.legalFormList["PC-E-3.0B"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey30B.blankFormUrl;


            this.legalFormList["ePC-E-3.0B"].status = this.legalFormStatus.legalForms.openingSurveyE30B.status;
            this.legalFormList["ePC-E-3.0B"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE30B.blankFormUrl;

            this.legalFormList["ePC-E-3.0Be"].status = this.legalFormStatus.legalForms.openingSurveyE30BE.status;
            this.legalFormList["ePC-E-3.0Be"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE30BE.blankFormUrl;



            this.legalFormList["PC-E-4.0"].visible = this.legalFormStatus.legalForms.openingSurvey40.isVisible;
            this.legalFormList["PC-E-4.0"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey40.blankFormUrl;

            this.legalFormList["ePC-E-4.0"].status = this.legalFormStatus.legalForms.openingSurveyE40.status;
            this.legalFormList["ePC-E-4.0"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE40.blankFormUrl;

            this.legalFormList["ePC-E-4.0w"].status = this.legalFormStatus.legalForms.openingSurveyE40W.status;
            this.legalFormList["ePC-E-4.0w"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE40W.blankFormUrl;


            this.legalFormList["PC-E-4.0A"].visible = this.legalFormStatus.legalForms.openingSurvey40A.isVisible;
            this.legalFormList["PC-E-4.0A"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey40A.blankFormUrl;

            this.legalFormList["PC-EGT-4.2"].visible = this.legalFormStatus.legalForms.openingSurvey42.isVisible;

            this.legalFormList["ePC-EGT-4.2e"].visible = this.legalFormStatus.legalForms.openingSurvey42e.isVisible;

            this.legalFormList["PC-E-4.3A"].visible = this.legalFormStatus.legalForms.openingSurvey43A.isVisible;
            this.legalFormList["PC-E-4.4"].visible = this.legalFormStatus.legalForms.openingSurvey44.isVisible;
            this.legalFormList["ePC-E-4.4"].visible = this.legalFormStatus.legalForms.openingSurvey44E.isVisible;

            this.legalFormList["PC-E-4.5"].visible = this.legalFormStatus.legalForms.openingSurvey45.isVisible;
            this.legalFormList["PC-E-4.5"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey45.blankFormUrl;

            this.legalFormList["ePC-E-4.5"].visible = this.legalFormStatus.legalForms.openingSurvey45E.isVisible;
            this.legalFormList["ePC-E-4.5"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey45E.blankFormUrl;

            this.legalFormList["PC-E-7.2"].visible = this.legalFormStatus.legalForms.accountingSurvey72.isVisible;; //22R
            this.legalFormList["PC-E-7.2"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey72.blankFormUrl;

            this.legalFormList["ePC-E-7.2"].status = this.legalFormStatus.legalForms.accountingSurveyE72.status;
            this.legalFormList["ePC-E-7.2"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE72.blankFormUrl;


            this.legalFormList["ePC-E-7.2e"].status = this.legalFormStatus.legalForms.accountingSurveyE72e.status;
            this.legalFormList["ePC-E-7.2e"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE72e.blankFormUrl;

            this.legalFormList["ePC-E-7.2h"].status = this.legalFormStatus.legalForms.accountingSurvey72h.status;
            this.legalFormList["ePC-E-7.2h"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey72h.blankFormUrl;


            this.legalFormList["ePC-E-12.0"].visible = false;
            this.legalFormList["ePC-E-12.0"].visible = false;
            this.legalFormList["PC-E-2.2R"].visible = false; //22R
            this.legalFormList["PC-E-2.4"].visible = false;
            this.legalFormList["PC-E-6.B"].visible = false;
            this.legalFormList["ePC-E-6.B"].visible = false;
            this.legalFormList["ePC-E-6.Be"].visible = false;
            this.legalFormList["PC-E-6.0"].visible = false;
            this.legalFormList["ePC-E-6.0"].visible = false;
            this.legalFormList["ePC-E-6.0w"].visible = false;
            this.legalFormList["ePC-E-6.0e"].visible = false;
            this.legalFormList["PC-E-6.1"].visible = false;
            this.legalFormList["PC-E-6.2"].visible = false;
            this.legalFormList["PC-E-6.3"].visible = false;
            this.legalFormList["PC-E-7.0"].visible = false;
            this.legalFormList["PC-E-7.0A"].visible = false;
            this.legalFormList["PC-E-7.1"].visible = false;
            this.legalFormList["ePC-E-7.1"].visible = false;
            this.legalFormList["ePC-E-7.1e"].visible = false;
            this.legalFormList["PC-E-9.0"].visible = false;
            this.legalFormList["ePC-E-9.0"].visible = false;
            this.legalFormList["ePC-E-9.0e"].visible = false;
            this.legalFormList["PC-E-11.0A"].visible = false;
            this.legalFormList["ePC-E-11.0A"].visible = false;
            this.legalFormList["ePC-E-11.0Ae"].visible = false;
            this.legalFormList["PC-E-1.CC"].visible = false;
            this.legalFormList["PC-E-13.0"].visible = false;
            this.legalFormList["ePC-E-13.0"].visible = false;
            this.legalFormList["ePC-E-13.0e"].visible = false;
            this.legalFormList["PC-E-13.0B"].visible = false;
            this.legalFormList["PC-E-13.1"].visible = false;
            this.legalFormList["PC-E-13.2"].visible = false;
            this.legalFormList["PC-E-13.4"].visible = false;
            this.legalFormList["PC-E-13.5"].visible = false;
            this.legalFormList["PC-E-13.6A"].visible = false;
            this.legalFormList["ePC-E-13.6A"].visible = false;
            this.legalFormList["ePC-E-13.6Ae"].visible = false;
            this.legalFormList["PC-E-13.7A"].visible = false;
            this.legalFormList["PC-E-13.8"].visible = false;
            this.legalFormList["ePC-E-13.8"].visible = false;
            this.legalFormList["ePC-E-13.8e"].visible = false;
            this.legalFormList["PC-E-13.9"].visible = false;
            this.legalFormList["PC-E-13.10"].visible = false;
            this.legalFormList["PC-EGT-1.W"].visible = false;
            this.legalFormList["ePC-EGT-1.W"].visible = false;
            this.legalFormList["PC-E-9.0C"].visible = false;
            this.legalFormList["ePC-E-9.0C"].visible = false;
            this.legalFormList["ePC-E-9.0Ce"].visible = false;
            this.legalFormList["PC-E-9.0"].visible = false;
            this.legalFormList["ePC-E-9.0"].visible = false;
            this.legalFormList["ePC-E-9.0e"].visible = false;

            this.legalFormList["PC-E-9.1"].visible = false;
            this.legalFormList["PC-E-9.2"].visible = false;
            this.legalFormList["ePC-E-9.2"].visible = false;
            this.legalFormList["PC-E-9.B"].visible = false;
            this.legalFormList["ePC-E-10.0"].visible = false;
            this.legalFormList["ePC-E-10.0e"].visible = false;
            this.legalFormList["ePC-E-9.B"].visible = false;
            this.legalFormList["ePC-E-9.Be"].visible = false
            this.legalFormList["PC-E-10.0"].visible = false;
            this.legalFormList["PC-E-10.1"].visible = false;
            this.legalFormList["ePC-E-10.1"].visible = false;
            this.legalFormList["PC-E-10.2"].visible = false;
            this.legalFormList["ePC-E-10.2"].visible = false;
            this.legalFormList["PC-E-11.0B"].visible = false;
            this.legalFormList["PC-E-12.0"].visible = false;
            this.legalFormList["PC-E-12.1A"].visible = false;
            this.legalFormList["ePC-E-12.1A"].visible = false;
            this.legalFormList["ePC-E-12.0e"].visible = false;
            //this.legalFormList["PC-E-1.S"].visible = false;
            this.legalFormList["PC-E-1.S-3"].visible = true;
            this.legalFormList["PC-E-1.S-4"].visible = true;
            this.legalFormList["PC-E-1.S-6"].visible = true;
            this.legalFormList["PC-E-1.S-9"].visible = true;
            this.legalFormList["PC-E-1.S-10"].visible = true;
            this.legalFormList["PC-E-1.S-13"].visible = true;
        }
        else if (stage == 'Inventory') {

            this.legalFormList["PC-E-1.0"].visible = this.legalFormStatus.legalForms.openingSurvey10.isVisible;
            this.legalFormList["PC-EGT-1.C"].visible = this.legalFormStatus.legalForms.openingSurvey1C.isVisible;
            this.legalFormList["PC-EGT-1.ER"].visible = this.legalFormStatus.legalForms.openingSurvey1E.isVisible;
            this.legalFormList["ePC-EGT-1.ER"].visible = this.legalFormStatus.legalForms.openingSurveyE1E.isVisible;

            this.legalFormList["PC-E-1.V"].visible = this.legalFormStatus.legalForms.openingSurvey1V.isVisible;
            this.legalFormList["PC-E-2.0"].visible = this.legalFormStatus.legalForms.openingSurvey20.isVisible;
            this.legalFormList["ePC-E-e2.0"].status = this.legalFormStatus.legalForms.openingSurveye20.status;



            this.legalFormList["ePC-E-e2.0w"].status = this.legalFormStatus.legalForms.openingSurveye20w.status;

            this.legalFormList["PC-E-2.0P"].visible = this.legalFormStatus.legalForms.openingSurvey20p.isVisible;
            this.legalFormList["PC-E-2.0P"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey20p.blankFormUrl;
            this.legalFormList["PC-E-2.0P"].visible = false;

            this.legalFormList["PC-E-2.1"].visible = this.legalFormStatus.legalForms.openingSurvey21.isVisible;
            this.legalFormList["PC-E-2.1"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey21.blankFormUrl;

            this.legalFormList["PC-E-2.2"].visible = this.legalFormStatus.legalForms.openingSurvey22.isVisible;
            this.legalFormList["PC-E-2.2"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey22.blankFormUrl;

            this.legalFormList["PC-E-2.3"].visible = this.legalFormStatus.legalForms.openingSurvey23.isVisible;
            this.legalFormList["PC-E-2.3"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey23.blankFormUrl;


            this.legalFormList["ePC-E-2.3"].visible = this.legalFormStatus.legalForms.openingSurvey23E.isVisible;
            this.legalFormList["ePC-E-2.3"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey23E.blankFormUrl;

            this.legalFormList["PC-E-3.0A"].visible = this.legalFormStatus.legalForms.openingSurvey30A.isVisible;
            this.legalFormList["PC-E-3.0A"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey30A.blankFormUrl;

            this.legalFormList["ePC-E-3.0A"].visible = this.legalFormStatus.legalForms.openingSurveyE30A.isVisible;
            this.legalFormList["ePC-E-3.0A"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE30A.blankFormUrl;


            this.legalFormList["ePC-E-3.0Ae"].visible = this.legalFormStatus.legalForms.openingSurveyE30AE.isVisible;
            this.legalFormList["ePC-E-3.0Ae"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE30AE.blankFormUrl;

            this.legalFormList["PC-E-3.0B"].visible = this.legalFormStatus.legalForms.openingSurvey30B.isVisible;
            this.legalFormList["ePC-E-3.0B"].visible = this.legalFormStatus.legalForms.openingSurveyE30B.isVisible;
            this.legalFormList["ePC-E-3.0Be"].visible = this.legalFormStatus.legalForms.openingSurveyE30BE.isVisible;
            this.legalFormList["PC-E-4.0"].visible = this.legalFormStatus.legalForms.openingSurvey40.isVisible;
            this.legalFormList["ePC-E-4.0"].visible = this.legalFormStatus.legalForms.openingSurveyE40.isVisible;
            this.legalFormList["ePC-E-4.0w"].visible = this.legalFormStatus.legalForms.openingSurveyE40W.isVisible;
            this.legalFormList["PC-E-4.0A"].visible = this.legalFormStatus.legalForms.openingSurvey40A.isVisible;
            this.legalFormList["PC-EGT-4.2"].visible = this.legalFormStatus.legalForms.openingSurvey42.isVisible;
            this.legalFormList["ePC-EGT-4.2e"].visible = this.legalFormStatus.legalForms.openingSurvey42e.isVisible;

            this.legalFormList["ePC-EGT-4.2e"].visible = this.legalFormStatus.legalForms.openingSurvey42e.isVisible;

            this.legalFormList["PC-E-4.3A"].visible = this.legalFormStatus.legalForms.openingSurvey43A.isVisible;
            this.legalFormList["PC-E-4.4"].visible = this.legalFormStatus.legalForms.openingSurvey44.isVisible;

            this.legalFormList["ePC-E-4.4"].visible = this.legalFormStatus.legalForms.openingSurvey44E.isVisible;

            this.legalFormList["PC-E-4.5"].visible = this.legalFormStatus.legalForms.openingSurvey45.isVisible;
            this.legalFormList["PC-E-4.5"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey45.blankFormUrl;

            this.legalFormList["ePC-E-4.5"].visible = this.legalFormStatus.legalForms.openingSurvey45E.isVisible;
            this.legalFormList["ePC-E-4.5"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey45E.blankFormUrl;


            this.legalFormList["PC-E-7.2"].visible = this.legalFormStatus.legalForms.accountingSurvey72.isVisible;
            this.legalFormList["PC-E-7.2"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey72.blankFormUrl;


            this.legalFormList["ePC-E-7.2"].visible = this.legalFormStatus.legalForms.accountingSurveyE72.isVisible;
            this.legalFormList["ePC-E-7.2"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE72.blankFormUrl;


            this.legalFormList["ePC-E-7.2e"].visible = this.legalFormStatus.legalForms.accountingSurveyE72e.isVisible;
            this.legalFormList["ePC-E-7.2e"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE72e.blankFormUrl;

            this.legalFormList["ePC-E-7.2h"].visible = this.legalFormStatus.legalForms.accountingSurvey72h.isVisible;
            this.legalFormList["ePC-E-7.2h"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey72h.blankFormUrl;

            this.legalFormList["PC-E-2.2R"].visible = this.legalFormStatus.legalForms.openingSurvey22R.isVisible;;
            this.legalFormList["PC-E-2.2R"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey22R.blankFormUrl; //22R

            this.legalFormList["PC-E-2.4"].visible = this.legalFormStatus.legalForms.openingSurvey24.isVisible;
            this.legalFormList["PC-E-2.4"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey24.blankFormUrl;

            this.legalFormList["PC-E-6.B"].visible = true;
            this.legalFormList["PC-E-6.B"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey6b.blankFormUrl;


            this.legalFormList["ePC-E-6.B"].visible = true;
            this.legalFormList["ePC-E-6.B"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE6B.blankFormUrl;

            this.legalFormList["ePC-E-6.Be"].visible = true;
            this.legalFormList["ePC-E-6.Be"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE6BE.blankFormUrl;


            this.legalFormList["PC-E-6.0"].visible = true;
            this.legalFormList["PC-E-6.0"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurvey60.blankFormUrl;

            this.legalFormList["ePC-E-6.0"].visible = true;
            this.legalFormList["ePC-E-6.0"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurveyE60.blankFormUrl;


            this.legalFormList["ePC-E-6.0w"].status = true;
            this.legalFormList["ePC-E-6.0w"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurveyE60W.blankFormUrl;


            this.legalFormList["ePC-E-6.0e"].status = true;
            this.legalFormList["ePC-E-6.0e"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurveyE60E.blankFormUrl;


            this.legalFormList["PC-E-6.1"].visible = true;
            this.legalFormList["PC-E-6.1"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurvey61.blankFormUrl;

            this.legalFormList["PC-E-6.2"].visible = true;
            this.legalFormList["PC-E-6.2"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey62.blankFormUrl;

            this.legalFormList["PC-E-6.3"].visible = true;
            this.legalFormList["PC-E-6.3"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey63.blankFormUrl;

            this.legalFormList["PC-E-7.0"].visible = this.legalFormStatus.legalForms.openingSurvey70.isVisible;
            this.legalFormList["PC-E-7.0"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey70.blankFormUrl;

            this.legalFormList["PC-E-7.0A"].visible = this.legalFormStatus.legalForms.openingSurvey70A.isVisible;
            this.legalFormList["PC-E-7.0A"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey70A.blankFormUrl;

            this.legalFormList["PC-E-7.1"].visible = this.legalFormStatus.legalForms.openingSurvey71.isVisible;
            this.legalFormList["PC-E-7.1"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey71.blankFormUrl;


            this.legalFormList["ePC-E-7.1"].visible = this.legalFormStatus.legalForms.openingSurveyE71.isVisible;
            this.legalFormList["ePC-E-7.1"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE71.blankFormUrl;

            this.legalFormList["ePC-E-7.1e"].visible = this.legalFormStatus.legalForms.openingSurveyE71E.isVisible;
            this.legalFormList["ePC-E-7.1e"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE71E.blankFormUrl;

            this.legalFormList["PC-E-9.0"].visible = false;
            this.legalFormList["PC-E-9.0"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurvey90.blankFormUrl;


            this.legalFormList["ePC-E-9.0"].visible = false;
            this.legalFormList["ePC-E-9.0"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE90.blankFormUrl;


            this.legalFormList["ePC-E-9.0e"].visible = false;
            this.legalFormList["ePC-E-9.0e"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE90E.blankFormUrl;


            this.legalFormList["PC-E-11.0A"].visible = this.legalFormStatus.legalForms.inventorySurvey110A.isVisible;
            this.legalFormList["PC-E-11.0A"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurvey110A.blankFormUrl;


            this.legalFormList["ePC-E-11.0A"].visible = this.legalFormStatus.legalForms.inventorySurveyE110A.isVisible;
            this.legalFormList["ePC-E-11.0A"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurveyE110A.blankFormUrl;


            this.legalFormList["ePC-E-11.0Ae"].visible = this.legalFormStatus.legalForms.inventorySurveyE110AE.isVisible;
            this.legalFormList["ePC-E-11.0Ae"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurveyE110AE.blankFormUrl;


            this.legalFormList["PC-E-1.CC"].visible = false;
            this.legalFormList["PC-E-13.0"].visible = false;
            this.legalFormList["ePC-E-13.0"].visible = false;
            this.legalFormList["ePC-E-13.0e"].visible = false;
            this.legalFormList["PC-E-13.0B"].visible = false;
            this.legalFormList["PC-E-13.1"].visible = false;
            this.legalFormList["PC-E-13.2"].visible = false;
            this.legalFormList["PC-E-13.4"].visible = false;
            this.legalFormList["PC-E-13.5"].visible = false;
            this.legalFormList["PC-E-13.6A"].visible = false;
            this.legalFormList["ePC-E-13.6A"].visible = false;
            this.legalFormList["ePC-E-13.6Ae"].visible = false;
            this.legalFormList["PC-E-13.7A"].visible = false;
            this.legalFormList["PC-E-13.8"].visible = false;
            this.legalFormList["ePC-E-13.8"].visible = false;
            this.legalFormList["ePC-E-13.8e"].visible = false;
            this.legalFormList["PC-E-13.9"].visible = false;
            this.legalFormList["PC-E-13.10"].visible = false;
            this.legalFormList["PC-EGT-1.W"].visible = false;
            this.legalFormList["ePC-EGT-1.W"].visible = false;
            this.legalFormList["PC-E-9.0C"].visible = false;
            this.legalFormList["ePC-E-9.0C"].visible = false;
            this.legalFormList["ePC-E-9.0Ce"].visible = false;
            this.legalFormList["PC-E-9.0"].visible = false;
            this.legalFormList["ePC-E-9.0"].visible = false;
            this.legalFormList["ePC-E-9.0e"].visible = false;
            this.legalFormList["PC-E-9.1"].visible = false;
            this.legalFormList["PC-E-9.2"].visible = false;
            this.legalFormList["ePC-E-9.2"].visible = false;
            this.legalFormList["PC-E-9.B"].visible = false;
            this.legalFormList["ePC-E-10.0"].visible = false;
            this.legalFormList["ePC-E-10.0e"].visible = false;
            this.legalFormList["ePC-E-9.B"].visible = false;
            this.legalFormList["ePC-E-9.Be"].visible = false
            this.legalFormList["PC-E-10.0"].visible = false;
            this.legalFormList["PC-E-10.1"].visible = false;
            this.legalFormList["ePC-E-10.1"].visible = false;
            this.legalFormList["PC-E-10.2"].visible = false;
            this.legalFormList["ePC-E-10.2"].visible = false;
            this.legalFormList["PC-E-11.0B"].visible = false;
            this.legalFormList["PC-E-12.0"].visible = false;
            this.legalFormList["ePC-E-12.0"].visible = false;
            this.legalFormList["ePC-E-12.0e"].visible = false;
            this.legalFormList["ePC-E-12.0"].visible = false;
            this.legalFormList["ePC-E-12.0e"].visible = false;
            this.legalFormList["PC-E-12.1A"].visible = false;
            this.legalFormList["ePC-E-12.1A"].visible = false;
            //this.legalFormList["PC-E-1.S"].visible = false;
            this.settingStatusFor1SLegalFormsToVisible();
        }


        else if (stage == 'Accounting') {
            this.legalFormList["PC-E-1.0"].visible = this.legalFormStatus.legalForms.openingSurvey10.isVisible;
            this.legalFormList["PC-EGT-1.C"].visible = this.legalFormStatus.legalForms.openingSurvey1C.isVisible;
            this.legalFormList["PC-EGT-1.ER"].visible = this.legalFormStatus.legalForms.openingSurvey1E.isVisible;
            this.legalFormList["ePC-EGT-1.ER"].visible = this.legalFormStatus.legalForms.openingSurveyE1E.isVisible;

            this.legalFormList["PC-E-1.V"].visible = this.legalFormStatus.legalForms.openingSurvey1V.isVisible;
            this.legalFormList["PC-E-2.0"].visible = this.legalFormStatus.legalForms.openingSurvey20.isVisible;
            this.legalFormList["ePC-E-e2.0"].visible = this.legalFormStatus.legalForms.openingSurveye20.isVisible;
            this.legalFormList["ePC-E-e2.0w"].visible = this.legalFormStatus.legalForms.openingSurveye20w.isVisible;

            this.legalFormList["PC-E-2.0P"].visible = this.legalFormStatus.legalForms.openingSurvey20p.isVisible;
            this.legalFormList["PC-E-2.0P"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey20p.blankFormUrl;
            this.legalFormList["PC-E-2.0P"].visible = false;

            this.legalFormList["PC-E-2.1"].visible = this.legalFormStatus.legalForms.openingSurvey21.isVisible;
            this.legalFormList["PC-E-2.1"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey21.blankFormUrl;

            this.legalFormList["PC-E-2.2"].visible = this.legalFormStatus.legalForms.openingSurvey22.isVisible;
            this.legalFormList["PC-E-2.2"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey22.blankFormUrl;


            this.legalFormList["PC-E-2.3"].visible = this.legalFormStatus.legalForms.openingSurvey23.isVisible;
            this.legalFormList["PC-E-2.3"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey23.blankFormUrl;

            this.legalFormList["ePC-E-2.3"].visible = this.legalFormStatus.legalForms.openingSurvey23E.isVisible;
            this.legalFormList["ePC-E-2.3"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey23E.blankFormUrl;

            this.legalFormList["PC-E-3.0A"].visible = this.legalFormStatus.legalForms.openingSurvey30A.isVisible;
            this.legalFormList["PC-E-3.0A"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey30A.blankFormUrl;

            this.legalFormList["ePC-E-3.0A"].visible = this.legalFormStatus.legalForms.openingSurveyE30A.isVisible;
            this.legalFormList["ePC-E-3.0A"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE30A.blankFormUrl;


            this.legalFormList["ePC-E-3.0Ae"].visible = this.legalFormStatus.legalForms.openingSurveyE30AE.isVisible;
            this.legalFormList["ePC-E-3.0Ae"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE30AE.blankFormUrl;

            this.legalFormList["PC-E-3.0B"].visible = this.legalFormStatus.legalForms.openingSurvey30B.isVisible;
            this.legalFormList["PC-E-3.0B"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey30B.blankFormUrl;

            this.legalFormList["ePC-E-3.0B"].status = this.legalFormStatus.legalForms.openingSurveyE30B.status;
            this.legalFormList["ePC-E-3.0B"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE30B.blankFormUrl;

            this.legalFormList["ePC-E-3.0Be"].status = this.legalFormStatus.legalForms.openingSurveyE30BE.status;
            this.legalFormList["ePC-E-3.0Be"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE30BE.blankFormUrl;


            this.legalFormList["PC-E-4.0"].visible = this.legalFormStatus.legalForms.openingSurvey40.isVisible;
            this.legalFormList["ePC-E-4.0"].visible = this.legalFormStatus.legalForms.openingSurveyE40.isVisible;
            this.legalFormList["ePC-E-4.0w"].visible = this.legalFormStatus.legalForms.openingSurveyE40W.isVisible;

            this.legalFormList["PC-E-4.0A"].visible = this.legalFormStatus.legalForms.openingSurvey40A.isVisible;
            this.legalFormList["PC-EGT-4.2"].visible = this.legalFormStatus.legalForms.openingSurvey42.isVisible;
            this.legalFormList["ePC-EGT-4.2e"].visible = this.legalFormStatus.legalForms.openingSurvey42e.isVisible;
            this.legalFormList["PC-E-4.3A"].visible = this.legalFormStatus.legalForms.openingSurvey43A.isVisible;
            this.legalFormList["PC-E-4.4"].visible = this.legalFormStatus.legalForms.openingSurvey44.isVisible;
            this.legalFormList["ePC-E-4.4"].visible = this.legalFormStatus.legalForms.openingSurvey44E.isVisible;

            this.legalFormList["PC-E-4.5"].visible = this.legalFormStatus.legalForms.openingSurvey45.isVisible;
            this.legalFormList["PC-E-4.5"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey45.blankFormUrl;

            this.legalFormList["ePC-E-4.5"].visible = this.legalFormStatus.legalForms.openingSurvey45E.isVisible;
            this.legalFormList["ePC-E-4.5"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey45E.blankFormUrl;

            this.legalFormList["PC-E-7.2"].visible = this.legalFormStatus.legalForms.accountingSurvey72.isVisible;
            this.legalFormList["PC-E-7.2"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey72.blankFormUrl;


            this.legalFormList["ePC-E-7.2"].visible = this.legalFormStatus.legalForms.accountingSurveyE72.isVisible;
            this.legalFormList["ePC-E-7.2"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE72.blankFormUrl;


            this.legalFormList["ePC-E-7.2e"].visible = this.legalFormStatus.legalForms.accountingSurveyE72e.isVisible;
            this.legalFormList["ePC-E-7.2e"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE72e.blankFormUrl;

            this.legalFormList["ePC-E-7.2h"].visible = this.legalFormStatus.legalForms.accountingSurvey72h.isVisible;
            this.legalFormList["ePC-E-7.2h"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey72h.blankFormUrl;

            this.legalFormList["PC-E-2.2R"].visible = this.legalFormStatus.legalForms.openingSurvey22R.isVisible;; //22R
            this.legalFormList["PC-E-2.2R"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey22R.blankFormUrl; //22R

            this.legalFormList["PC-E-2.4"].visible = this.legalFormStatus.legalForms.openingSurvey24.isVisible;
            this.legalFormList["PC-E-2.4"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey24.blankFormUrl;

            this.legalFormList["PC-E-6.B"].visible = true;
            this.legalFormList["PC-E-6.B"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey6b.blankFormUrl;

            this.legalFormList["ePC-E-6.B"].visible = true;
            this.legalFormList["ePC-E-6.B"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE6B.blankFormUrl;

            this.legalFormList["ePC-E-6.Be"].visible = true;
            this.legalFormList["ePC-E-6.Be"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE6BE.blankFormUrl;


            this.legalFormList["PC-E-6.0"].visible = true;
            this.legalFormList["PC-E-6.0"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurvey60.blankFormUrl;

            this.legalFormList["ePC-E-6.0"].visible = true;
            this.legalFormList["ePC-E-6.0"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurveyE60.blankFormUrl;

            this.legalFormList["ePC-E-6.0w"].visible = true;
            this.legalFormList["ePC-E-6.0w"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurveyE60W.blankFormUrl;

            this.legalFormList["ePC-E-6.0e"].visible = true;
            this.legalFormList["ePC-E-6.0e"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurveyE60E.blankFormUrl;

            this.legalFormList["PC-E-6.1"].visible = true;
            this.legalFormList["PC-E-6.1"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurvey61.blankFormUrl;


            this.legalFormList["PC-E-6.2"].visible = true;
            this.legalFormList["PC-E-6.2"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey62.blankFormUrl;


            this.legalFormList["PC-E-6.3"].visible = true;
            this.legalFormList["PC-E-6.3"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey63.blankFormUrl;

            this.legalFormList["PC-E-7.0"].visible = this.legalFormStatus.legalForms.openingSurvey70.isVisible;
            this.legalFormList["PC-E-7.0"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey70.blankFormUrl;

            this.legalFormList["PC-E-7.0A"].visible = this.legalFormStatus.legalForms.openingSurvey70A.isVisible;
            this.legalFormList["PC-E-7.0A"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey70A.blankFormUrl;

            this.legalFormList["PC-E-7.1"].visible = this.legalFormStatus.legalForms.openingSurvey71.isVisible;
            this.legalFormList["PC-E-7.1"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey71.blankFormUrl;

            this.legalFormList["ePC-E-7.1"].visible = this.legalFormStatus.legalForms.openingSurveyE71.isVisible;
            this.legalFormList["ePC-E-7.1"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE71.blankFormUrl;

            this.legalFormList["ePC-E-7.1e"].visible = this.legalFormStatus.legalForms.openingSurveyE71E.isVisible;
            this.legalFormList["ePC-E-7.1e"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE71E.blankFormUrl;


            this.legalFormList["PC-E-9.0"].visible = false;
            this.legalFormList["PC-E-9.0"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurvey90.blankFormUrl;


            this.legalFormList["ePC-E-9.0"].visible = false;
            this.legalFormList["ePC-E-9.0"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE90.blankFormUrl;


            this.legalFormList["ePC-E-9.0e"].visible = false;
            this.legalFormList["ePC-E-9.0e"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE90E.blankFormUrl;

            this.legalFormList["PC-E-11.0A"].visible = this.legalFormStatus.legalForms.inventorySurvey110A.isVisible;
            this.legalFormList["PC-E-11.0A"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurvey110A.blankFormUrl;


            this.legalFormList["ePC-E-11.0A"].visible = this.legalFormStatus.legalForms.inventorySurveyE110A.isVisible;
            this.legalFormList["ePC-E-11.0A"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurveyE110A.blankFormUrl;

            this.legalFormList["ePC-E-11.0Ae"].visible = this.legalFormStatus.legalForms.inventorySurveyE110AE.isVisible;
            this.legalFormList["ePC-E-11.0Ae"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurveyE110AE.blankFormUrl;

            this.legalFormList["PC-E-1.CC"].visible = this.legalFormStatus.legalForms.accountingSurvey1CC.isVisible;
            this.legalFormList["PC-E-1.CC"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey1CC.blankFormUrl;

            this.legalFormList["PC-E-13.0"].visible = this.legalFormStatus.legalForms.accountingSurvey130.isVisible;
            this.legalFormList["PC-E-13.0"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey130.blankFormUrl;


            this.legalFormList["ePC-E-13.0"].visible = this.legalFormStatus.legalForms.accountingSurveyE130.isVisible;
            this.legalFormList["ePC-E-13.0"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE130.blankFormUrl;

            this.legalFormList["ePC-E-13.0e"].visible = this.legalFormStatus.legalForms.accountingSurveyE130E.isVisible;
            this.legalFormList["ePC-E-13.0e"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE130E.blankFormUrl;


            this.legalFormList["PC-E-13.0B"].visible = this.legalFormStatus.legalForms.accountingSurvey130B.isVisible;
            this.legalFormList["PC-E-13.0B"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey130B.blankFormUrl;

            this.legalFormList["PC-E-13.1"].visible = this.legalFormStatus.legalForms.accountingSurvey131.isVisible;
            this.legalFormList["PC-E-13.1"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey131.blankFormUrl;

            this.legalFormList["PC-E-13.2"].visible = this.legalFormStatus.legalForms.accountingSurvey132.isVisible;
            this.legalFormList["PC-E-13.2"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey132.blankFormUrl;

            this.legalFormList["PC-E-13.4"].visible = this.legalFormStatus.legalForms.accountingSurvey134.isVisible;
            this.legalFormList["PC-E-13.4"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey134.blankFormUrl;

            this.legalFormList["PC-E-13.5"].visible = this.legalFormStatus.legalForms.accountingSurvey135.isVisible;
            this.legalFormList["PC-E-13.5"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey135.blankFormUrl;

            this.legalFormList["PC-E-13.6A"].visible = this.legalFormStatus.legalForms.accountingSurvey136A.isVisible;
            this.legalFormList["PC-E-13.6A"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey136A.blankFormUrl;


            this.legalFormList["ePC-E-13.6A"].visible = this.legalFormStatus.legalForms.accountingSurveyE136A.isVisible;
            this.legalFormList["ePC-E-13.6A"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE136A.blankFormUrl;

            this.legalFormList["ePC-E-13.6Ae"].visible = this.legalFormStatus.legalForms.accountingSurveyE136AE.isVisible;
            this.legalFormList["ePC-E-13.6Ae"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE136AE.blankFormUrl;


            this.legalFormList["PC-E-13.7A"].visible = this.legalFormStatus.legalForms.accountingSurvey137A.isVisible;
            this.legalFormList["PC-E-13.7A"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey137A.blankFormUrl;

            this.legalFormList["PC-E-13.8"].visible = true;
            this.legalFormList["PC-E-13.8"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey138.blankFormUrl;

            this.legalFormList["ePC-E-13.8"].visible = true;
            this.legalFormList["ePC-E-13.8"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE138.blankFormUrl;

            this.legalFormList["ePC-E-13.8e"].visible = true;
            this.legalFormList["ePC-E-13.8e"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE138E.blankFormUrl;


            this.legalFormList["PC-E-13.9"].visible = this.legalFormStatus.legalForms.accountingSurvey139.isVisible;
            this.legalFormList["PC-E-13.9"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey139.blankFormUrl;

            this.legalFormList["PC-E-13.10"].visible = this.legalFormStatus.legalForms.openingSurvey1310.isVisible;
            this.legalFormList["PC-E-13.10"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey1310.blankFormUrl;

            this.legalFormList["PC-EGT-1.W"].visible = true;
            this.legalFormList["PC-EGT-1.W"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey1w.blankFormUrl;

            this.legalFormList["ePC-EGT-1.W"].visible = true;
            this.legalFormList["ePC-EGT-1.W"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey1we.blankFormUrl;

            this.legalFormList["PC-E-9.0C"].visible = false;
            this.legalFormList["PC-E-9.0C"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering90C.blankFormUrl;


            this.legalFormList["ePC-E-9.0C"].visible = false;
            this.legalFormList["ePC-E-9.0C"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE90C.blankFormUrl;

            this.legalFormList["ePC-E-9.0Ce"].visible = false;
            this.legalFormList["ePC-E-9.0Ce"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE90CE.blankFormUrl;


            this.legalFormList["PC-E-9.0"].visible = false;
            this.legalFormList["PC-E-9.0"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering90.blankFormUrl;


            this.legalFormList["ePC-E-9.0"].visible = false;
            this.legalFormList["ePC-E-9.0"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE90.blankFormUrl;


            this.legalFormList["ePC-E-9.0e"].visible = false;
            this.legalFormList["ePC-E-9.0e"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE90E.blankFormUrl;


            this.legalFormList["PC-E-9.1"].visible = false;
            this.legalFormList["PC-E-9.1"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering91.blankFormUrl;

            this.legalFormList["PC-E-9.2"].visible = false;
            this.legalFormList["PC-E-9.2"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering92.blankFormUrl;


            this.legalFormList["ePC-E-9.2"].visible = false;
            this.legalFormList["ePC-E-9.2"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering92E.blankFormUrl;

            this.legalFormList["PC-E-9.B"].visible = false;
            this.legalFormList["PC-E-9.B"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering9B.blankFormUrl;


            this.legalFormList["ePC-E-9.B"].visible = false;
            this.legalFormList["ePC-E-9.B"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE9B.blankFormUrl;


            this.legalFormList["ePC-E-9.Be"].visible = false;
            this.legalFormList["ePC-E-9.Be"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE9BE.blankFormUrl;


            this.legalFormList["PC-E-10.0"].visible = true;
            this.legalFormList["PC-E-10.0"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering100.blankFormUrl;


            this.legalFormList["ePC-E-10.0"].status = this.legalFormStatus.legalForms.assetTransferingE100.status;
            this.legalFormList["ePC-E-10.0"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE100.blankFormUrl;


            this.legalFormList["ePC-E-10.0e"].status = this.legalFormStatus.legalForms.assetTransferingE100E.status;
            this.legalFormList["ePC-E-10.0e"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE100E.blankFormUrl;

            this.legalFormList["PC-E-10.1"].visible = true;
            this.legalFormList["PC-E-10.1"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering101.blankFormUrl;

            this.legalFormList["ePC-E-10.1"].visible = true;
            this.legalFormList["ePC-E-10.1"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering101E.blankFormUrl;

            this.legalFormList["PC-E-10.2"].visible = true;
            this.legalFormList["PC-E-10.2"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering102.blankFormUrl;

            this.legalFormList["ePC-E-10.2"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering102E.blankFormUrl;
            this.legalFormList["ePC-E-10.2"].visible = true;

            this.legalFormList["PC-E-11.0B"].visible = true;
            this.legalFormList["PC-E-11.0B"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering110B.blankFormUrl;

            this.legalFormList["PC-E-12.0"].visible = true;
            this.legalFormList["PC-E-12.0"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering120.blankFormUrl;

            this.legalFormList["ePC-E-12.0"].visible = true;
            this.legalFormList["ePC-E-12.0"].status = this.legalFormStatus.legalForms.assetTransferingE120.status;

            this.legalFormList["ePC-E-12.0e"].visible = true;
            this.legalFormList["ePC-E-12.0e"].status = this.legalFormStatus.legalForms.assetTransferingE120.status;

            this.legalFormList["PC-E-12.1A"].visible = true;
            this.legalFormList["PC-E-12.1A"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering121A.blankFormUrl;

            this.legalFormList["ePC-E-12.1A"].visible = true
            this.legalFormList["ePC-E-12.1A"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering121AE.blankFormUrl;

            //this.legalFormList["PC-E-1.S"].visible = false;
            //this.legalFormList["PC-E-1.S"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey1s.blankFormUrl;

            this.legalFormList["ePC-E-10.0"].visible = false;
            this.legalFormList["ePC-E-10.0e"].visible = false;
            this.legalFormList["ePC-E-10.2"].visible = false;


            this.settingValueFor1SLegalForms();

        }
        else if (stage == 'Asset Transfer') {
            this.legalFormList["PC-E-1.0"].visible = this.legalFormStatus.legalForms.openingSurvey10.isVisible;
            this.legalFormList["PC-EGT-1.C"].visible = this.legalFormStatus.legalForms.openingSurvey1C.isVisible;
            this.legalFormList["PC-EGT-1.ER"].visible = this.legalFormStatus.legalForms.openingSurvey1E.isVisible;
            this.legalFormList["ePC-EGT-1.ER"].visible = this.legalFormStatus.legalForms.openingSurveyE1E.isVisible;

            this.legalFormList["PC-E-1.V"].visible = this.legalFormStatus.legalForms.openingSurvey1V.isVisible;
            this.legalFormList["PC-E-2.0"].visible = this.legalFormStatus.legalForms.openingSurvey20.isVisible;
            this.legalFormList["ePC-E-e2.0"].visible = this.legalFormStatus.legalForms.openingSurveye20.isVisible;
            this.legalFormList["ePC-E-e2.0w"].visible = this.legalFormStatus.legalForms.openingSurveye20w.isVisible;

            this.legalFormList["PC-E-2.0P"].visible = this.legalFormStatus.legalForms.openingSurvey20p.isVisible;
            this.legalFormList["PC-E-2.0P"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey20p.blankFormUrl;
            this.legalFormList["PC-E-2.0P"].visible = false;


            this.legalFormList["PC-E-2.1"].visible = this.legalFormStatus.legalForms.openingSurvey21.isVisible;
            this.legalFormList["PC-E-2.1"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey21.blankFormUrl;

            this.legalFormList["PC-E-2.2"].visible = this.legalFormStatus.legalForms.openingSurvey22.isVisible;
            this.legalFormList["PC-E-2.2"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey22.blankFormUrl;

            this.legalFormList["PC-E-2.3"].visible = this.legalFormStatus.legalForms.openingSurvey23.isVisible;
            this.legalFormList["PC-E-2.3"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey23.blankFormUrl;

            this.legalFormList["ePC-E-2.3"].visible = this.legalFormStatus.legalForms.openingSurvey23E.isVisible;
            this.legalFormList["ePC-E-2.3"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey23E.blankFormUrl;

            this.legalFormList["PC-E-3.0A"].visible = this.legalFormStatus.legalForms.openingSurvey30A.isVisible;
            this.legalFormList["PC-E-3.0A"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey30A.blankFormUrl;

            this.legalFormList["ePC-E-3.0A"].visible = this.legalFormStatus.legalForms.openingSurveyE30A.isVisible;
            this.legalFormList["ePC-E-3.0A"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE30A.blankFormUrl;


            this.legalFormList["ePC-E-3.0Ae"].visible = this.legalFormStatus.legalForms.openingSurveyE30AE.isVisible;
            this.legalFormList["ePC-E-3.0Ae"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE30AE.blankFormUrl;



            this.legalFormList["PC-E-3.0B"].visible = this.legalFormStatus.legalForms.openingSurvey30B.isVisible;
            this.legalFormList["ePC-E-3.0B"].visible = this.legalFormStatus.legalForms.openingSurveyE30B.isVisible;
            this.legalFormList["ePC-E-3.0Be"].visible = this.legalFormStatus.legalForms.openingSurveyE30BE.isVisible;
            this.legalFormList["PC-E-4.0"].visible = this.legalFormStatus.legalForms.openingSurvey40.isVisible;
            this.legalFormList["ePC-E-4.0"].visible = this.legalFormStatus.legalForms.openingSurveyE40.isVisible;
            this.legalFormList["ePC-E-4.0w"].visible = this.legalFormStatus.legalForms.openingSurveyE40W.isVisible;
            this.legalFormList["PC-E-4.0A"].visible = this.legalFormStatus.legalForms.openingSurvey40A.isVisible;
            this.legalFormList["PC-EGT-4.2"].visible = this.legalFormStatus.legalForms.openingSurvey42.isVisible;
            this.legalFormList["ePC-EGT-4.2e"].visible = this.legalFormStatus.legalForms.openingSurvey42e.isVisible;
            this.legalFormList["PC-E-4.3A"].visible = this.legalFormStatus.legalForms.openingSurvey43A.isVisible;
            this.legalFormList["PC-E-4.4"].visible = this.legalFormStatus.legalForms.openingSurvey44.isVisible;
            this.legalFormList["ePC-E-4.4"].visible = this.legalFormStatus.legalForms.openingSurvey44E.isVisible;

            this.legalFormList["PC-E-4.5"].visible = this.legalFormStatus.legalForms.openingSurvey45.isVisible;
            this.legalFormList["PC-E-4.5"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey45.blankFormUrl;

            this.legalFormList["ePC-E-4.5"].visible = this.legalFormStatus.legalForms.openingSurvey45E.isVisible;
            this.legalFormList["ePC-E-4.5"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey45E.blankFormUrl;

            this.legalFormList["PC-E-7.2"].visible = this.legalFormStatus.legalForms.accountingSurvey72.isVisible;
            this.legalFormList["PC-E-7.2"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey72.blankFormUrl;

            this.legalFormList["ePC-E-7.2"].visible = this.legalFormStatus.legalForms.accountingSurveyE72.isVisible;
            this.legalFormList["ePC-E-7.2"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE72.blankFormUrl;


            this.legalFormList["ePC-E-7.2e"].visible = this.legalFormStatus.legalForms.accountingSurveyE72e.isVisible;
            this.legalFormList["ePC-E-7.2e"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE72e.blankFormUrl;

            this.legalFormList["ePC-E-7.2h"].visible = this.legalFormStatus.legalForms.accountingSurvey72h.isVisible;
            this.legalFormList["ePC-E-7.2h"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey72h.blankFormUrl;


            this.legalFormList["PC-E-2.2R"].visible = this.legalFormStatus.legalForms.openingSurvey22R.isVisible;; //22R
            this.legalFormList["PC-E-2.2R"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey22R.blankFormUrl; //22R

            this.legalFormList["PC-E-2.4"].visible = this.legalFormStatus.legalForms.openingSurvey24.isVisible;
            this.legalFormList["PC-E-2.4"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey24.blankFormUrl;

            this.legalFormList["PC-E-6.B"].visible = true;
            this.legalFormList["PC-E-6.B"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey6b.blankFormUrl;


            this.legalFormList["ePC-E-6.B"].visible = true;
            this.legalFormList["ePC-E-6.B"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE6B.blankFormUrl;

            this.legalFormList["ePC-E-6.Be"].visible = true;
            this.legalFormList["ePC-E-6.Be"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE6BE.blankFormUrl;



            this.legalFormList["PC-E-6.0"].visible = true;
            this.legalFormList["PC-E-6.0"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurvey60.blankFormUrl;


            this.legalFormList["ePC-E-6.0"].visible = true;
            this.legalFormList["ePC-E-6.0"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurveyE60.blankFormUrl;

            this.legalFormList["ePC-E-6.0w"].visible = true;
            this.legalFormList["ePC-E-6.0w"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurveyE60W.blankFormUrl;

            this.legalFormList["ePC-E-6.0e"].visible = true;
            this.legalFormList["ePC-E-6.0e"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurveyE60E.blankFormUrl;


            this.legalFormList["PC-E-6.1"].visible = true;
            this.legalFormList["PC-E-6.1"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurvey61.blankFormUrl;

            this.legalFormList["PC-E-6.2"].visible = true;
            this.legalFormList["PC-E-6.2"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey62.blankFormUrl;

            this.legalFormList["PC-E-6.3"].visible = true;
            this.legalFormList["PC-E-6.3"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey63.blankFormUrl;

            this.legalFormList["PC-E-7.0"].visible = this.legalFormStatus.legalForms.openingSurvey70.isVisible;
            this.legalFormList["PC-E-7.0"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey70.blankFormUrl;

            this.legalFormList["PC-E-7.0A"].visible = this.legalFormStatus.legalForms.openingSurvey70A.isVisible;
            this.legalFormList["PC-E-7.0A"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey70A.blankFormUrl;

            this.legalFormList["PC-E-7.1"].visible = this.legalFormStatus.legalForms.openingSurvey71.isVisible;
            this.legalFormList["PC-E-7.1"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey71.blankFormUrl;


            this.legalFormList["ePC-E-7.1"].visible = this.legalFormStatus.legalForms.openingSurveyE71.isVisible;
            this.legalFormList["ePC-E-7.1"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE71.blankFormUrl;

            this.legalFormList["ePC-E-7.1e"].visible = this.legalFormStatus.legalForms.openingSurveyE71E.isVisible;
            this.legalFormList["ePC-E-7.1e"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE71E.blankFormUrl;

            this.legalFormList["PC-E-9.0"].visible = false;
            this.legalFormList["PC-E-9.0"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurvey90.blankFormUrl;

            this.legalFormList["PC-E-11.0A"].visible = this.legalFormStatus.legalForms.inventorySurvey110A.isVisible;
            this.legalFormList["PC-E-11.0A"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurvey110A.blankFormUrl;


            this.legalFormList["ePC-E-11.0A"].visible = this.legalFormStatus.legalForms.inventorySurveyE110A.isVisible;
            this.legalFormList["ePC-E-11.0A"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurveyE110A.blankFormUrl;

            this.legalFormList["ePC-E-11.0Ae"].visible = this.legalFormStatus.legalForms.inventorySurveyE110AE.isVisible;
            this.legalFormList["ePC-E-11.0Ae"].blankFormUrl = this.legalFormStatus.legalForms.inventorySurveyE110AE.blankFormUrl;

            this.legalFormList["PC-E-1.CC"].visible = false;
            this.legalFormList["PC-E-1.CC"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey1CC.blankFormUrl;

            this.legalFormList["PC-E-13.0"].visible = false;
            this.legalFormList["PC-E-13.0"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey130.blankFormUrl;

            this.legalFormList["ePC-E-13.0"].visible = false;
            this.legalFormList["ePC-E-13.0"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey130.blankFormUrl;

            this.legalFormList["ePC-E-13.0e"].visible = false;
            this.legalFormList["ePC-E-13.0e"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE130E.blankFormUrl;

            this.legalFormList["PC-E-13.0B"].visible = false;
            this.legalFormList["PC-E-13.0B"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey130B.blankFormUrl;

            this.legalFormList["PC-E-13.1"].visible = false;
            this.legalFormList["PC-E-13.1"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey131.blankFormUrl;

            this.legalFormList["PC-E-13.2"].visible = false;
            this.legalFormList["PC-E-13.2"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey132.blankFormUrl;

            this.legalFormList["PC-E-13.4"].visible = false;;
            this.legalFormList["PC-E-13.4"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey134.blankFormUrl;

            this.legalFormList["PC-E-13.5"].visible = false;
            this.legalFormList["PC-E-13.5"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey135.blankFormUrl;

            this.legalFormList["PC-E-13.6A"].visible = false;
            this.legalFormList["PC-E-13.6A"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey136A.blankFormUrl;


            this.legalFormList["ePC-E-13.6A"].visible = false;
            this.legalFormList["ePC-E-13.6A"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE136A.blankFormUrl;

            this.legalFormList["ePC-E-13.6Ae"].visible = false;
            this.legalFormList["ePC-E-13.6Ae"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurveyE136AE.blankFormUrl;

            this.legalFormList["PC-E-13.7A"].visible = false;
            this.legalFormList["PC-E-13.7A"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey137A.blankFormUrl;

            this.legalFormList["PC-E-13.8"].visible = false;
            this.legalFormList["PC-E-13.8"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey138.blankFormUrl;

            this.legalFormList["ePC-E-13.8"].visible = false;
            this.legalFormList["ePC-E-13.8"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE138.blankFormUrl;

            this.legalFormList["ePC-E-13.8e"].visible = false;
            this.legalFormList["ePC-E-13.8e"].blankFormUrl = this.legalFormStatus.legalForms.openingSurveyE138E.blankFormUrl;


            this.legalFormList["PC-E-13.9"].visible = false;
            this.legalFormList["PC-E-13.9"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey139.blankFormUrl;

            this.legalFormList["PC-E-13.10"].visible = false;
            this.legalFormList["PC-E-13.10"].blankFormUrl = this.legalFormStatus.legalForms.openingSurvey1310.blankFormUrl;

            this.legalFormList["PC-EGT-1.W"].visible = false;
            this.legalFormList["PC-EGT-1.W"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey1w.blankFormUrl;


            this.legalFormList["ePC-EGT-1.W"].visible = false;
            this.legalFormList["ePC-EGT-1.W"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey1we.blankFormUrl;

            this.legalFormList["PC-E-9.0C"].visible = true;
            this.legalFormList["PC-E-9.0C"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering90C.blankFormUrl;


            this.legalFormList["ePC-E-9.0C"].visible = true;
            this.legalFormList["ePC-E-9.0C"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE90C.blankFormUrl;

            this.legalFormList["ePC-E-9.0Ce"].visible = true;
            this.legalFormList["ePC-E-9.0Ce"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE90CE.blankFormUrl;


            this.legalFormList["PC-E-9.0"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering90.blankFormUrl;
            this.legalFormList["PC-E-9.0"].visible = true;


            this.legalFormList["ePC-E-9.0"].visible = true;
            this.legalFormList["ePC-E-9.0"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE90.blankFormUrl;


            this.legalFormList["ePC-E-9.0e"].visible = true;
            this.legalFormList["ePC-E-9.0e"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE90E.blankFormUrl;


            this.legalFormList["PC-E-9.1"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering91.blankFormUrl;
            this.legalFormList["PC-E-9.1"].visible = true;

            this.legalFormList["PC-E-9.2"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering92.blankFormUrl;
            this.legalFormList["PC-E-9.2"].visible = true;

            this.legalFormList["ePC-E-9.2"].status = this.legalFormStatus.legalForms.assetTransfering92E.status;
            this.legalFormList["ePC-E-9.2"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering92E.blankFormUrl;

            this.legalFormList["PC-E-9.B"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering9B.blankFormUrl;
            this.legalFormList["PC-E-9.B"].visible = true;


            this.legalFormList["ePC-E-9.B"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE9B.blankFormUrl;;
            this.legalFormList["ePC-E-9.B"].visible = true;


            this.legalFormList["ePC-E-9.Be"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE9BE.blankFormUrl;;
            this.legalFormList["ePC-E-9.Be"].visible = true;

            this.legalFormList["PC-E-10.0"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering100.blankFormUrl;
            this.legalFormList["PC-E-10.0"].visible = true;


            this.legalFormList["ePC-E-10.0"].status = this.legalFormStatus.legalForms.assetTransferingE100.status;
            this.legalFormList["ePC-E-10.0"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE100.blankFormUrl;


            this.legalFormList["ePC-E-10.0e"].status = this.legalFormStatus.legalForms.assetTransferingE100E.status;
            this.legalFormList["ePC-E-10.0e"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE100E.blankFormUrl;

            this.legalFormList["PC-E-10.1"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering101.blankFormUrl;
            this.legalFormList["PC-E-10.1"].visible = true;


            this.legalFormList["ePC-E-10.1"].visible = true;
            this.legalFormList["ePC-E-10.1"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering101E.blankFormUrl;

            this.legalFormList["PC-E-10.2"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering102.blankFormUrl;
            this.legalFormList["PC-E-10.2"].visible = true;

            this.legalFormList["ePC-E-10.2"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering102E.blankFormUrl;
            this.legalFormList["ePC-E-10.2"].visible = true;

            this.legalFormList["PC-E-11.0B"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering110B.blankFormUrl;
            this.legalFormList["PC-E-11.0B"].visible = true;

            this.legalFormList["PC-E-12.0"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering120.blankFormUrl;
            this.legalFormList["PC-E-12.0"].visible = true;


            this.legalFormList["ePC-E-12.0"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE120.blankFormUrl;
            this.legalFormList["ePC-E-12.0"].visible = true;

            this.legalFormList["ePC-E-12.0e"].blankFormUrl = this.legalFormStatus.legalForms.assetTransferingE120E.blankFormUrl;
            this.legalFormList["ePC-E-12.0e"].visible = true;


            this.legalFormList["PC-E-12.1A"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering121A.blankFormUrl;
            this.legalFormList["PC-E-12.1A"].visible = true;

            this.legalFormList["ePC-E-12.1A"].blankFormUrl = this.legalFormStatus.legalForms.assetTransfering121AE.blankFormUrl;
            this.legalFormList["ePC-E-12.1A"].visible = true

            //this.legalFormList["PC-E-1.S"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey1s.blankFormUrl;
            //this.legalFormList["PC-E-1.S"].visible = false;

            this.settingValueFor1SLegalForms();
        }


        this.legalFormList["PC-E-2.0P"].visible = false;
        var isAnyFileSelected = this.legalFormListDuplicate.filter((x: any) => x.isChecked == true && x.visible == true);
        if (!this.checkAll) {
            this.count = this.legalFormListDuplicate.filter((x: any) => x.isChecked == true && x.visible == true).length;
        }

        this.legalFormListDuplicate.filter((x: any) => x.visible == false).forEach((x: any) => {
            x.isChecked = false;
        })

        this.legalFormListDuplicate = Object.values(this.legalFormList);
        this.legalFormListDuplicateBeforeFilter = this.legalFormListDuplicate;
        if (this.model != undefined) {
            this.emitFilterModel(this.model);
        }
        if (!this.isShowAllClicked) {
            Object.values(this.legalFormListDuplicate).forEach((form: any) => {
                form.visible = true;
            });
        }
        this.getLegalFormCount();
    }
    setLegalFormStatusForHamilton() {
        // Dynamically set status and blankFormUrl for all Hamilton forms
        Object.keys(this.legalFormList).forEach((formKey) => {
            const form = this.legalFormList[formKey];

            // Map graphQLFormName to legalFormStatus property
            if (form.graphQLFormName && this.legalFormStatus.legalForms) {
                const statusData = (this.legalFormStatus.legalForms as any)[form.graphQLFormName];

                if (statusData) {
                    // Set status if available
                    this.legalFormList[formKey].status = statusData.status;

                    // Set blankFormUrl if available
                    if (statusData.blankFormUrl) {
                        this.legalFormList[formKey].blankFormUrl = statusData.blankFormUrl;
                    }
                }
            }
        });

        // Convert object to array for duplicate list
        this.legalFormListDuplicate = Object.values(this.legalFormList);
        this.legalFormListDuplicateBeforeFilter = this.legalFormListDuplicate;

        if (this.model != undefined) {
            this.emitFilterModel(this.model);
        }

        if (!this.isShowAllClicked) {
            Object.values(this.legalFormListDuplicate).forEach((form: any) => {
                form.visible = true;
            });
        }
        this._apiService.setLoading(false)
        this.getLegalFormCount();
    }

    public legalFormInfo: any = null;
    emitFilterModel(model: any) {
        this.model = model;
        if (model.stage == undefined) {
            return;
        }

        if (model.stage.length == 0) {
            this.legalFormListDuplicate = this.legalFormListDuplicateBeforeFilter;

            const countForVisible = this.legalFormListDuplicate.filter((attorney: any) => (attorney.visible && attorney.stage == "Opening" || attorney.stage == "Inventory" || attorney.stage == "All")).length;
            this.count = countForVisible;

        }
        else if (model.stage.length == 1) {
            if (model.stage[0] == ("Completed")) {
                this.legalFormListDuplicate = this.legalFormListDuplicateBeforeFilter.filter((x: any) => x.status == false);
                const countForVisible = this.legalFormListDuplicate.filter((attorney: any) => (attorney.visible && attorney.stage == "Opening" || attorney.stage == "Inventory" || attorney.stage == "All")).length;
                this.count = countForVisible;
            }
            else {
                this.legalFormListDuplicate = this.legalFormListDuplicateBeforeFilter.filter((x: any) => x.status == true);
                const countForVisible = this.legalFormListDuplicate.filter((attorney: any) => (attorney.visible && attorney.stage == "Opening" || attorney.stage == "Inventory" || attorney.stage == "All")).length;
                this.count = countForVisible;
            }
        }
        else {
            if (!this.isShowAllClicked) {
                this.legalFormListDuplicate = this.legalFormListDuplicateBeforeFilter;
                const countForVisible = this.legalFormListDuplicate.filter((attorney: any) => (attorney.visible && attorney.stage == "Opening" || attorney.stage == "Inventory" || attorney.stage == "All")).length;
                this.count = countForVisible;
            }

            else {
                const countForVisible = this.legalFormListDuplicate.filter((attorney: any) => (attorney.visible && attorney.stage == "Opening" || attorney.stage == "Inventory" || attorney.stage == "All")).length;
                this.count = countForVisible;
                this.legalFormListDuplicate = this.legalFormList;
            }
        }
    }
    openDownloadWindow() {
        const listValue: string[] = [];
        this.fileUrls = [];
        this.fileName = [];

        let checkedValues = this.legalFormListDuplicate.filter((attorney: any) => (attorney.isChecked) && attorney.visible);

        if (this.isFranklinCounty) {
            checkedValues = checkedValues.filter((legalForm: any) => legalForm.county == CountyEnum.ALL || legalForm.county == CountyEnum.FRANKLIN);
        }
        else if (this.isHamiltonCounty) {
            checkedValues = checkedValues.filter((legalForm: any) => legalForm.county == CountyEnum.ALL || legalForm.county == CountyEnum.HAMILTON);
        }
        else {
            checkedValues = checkedValues.filter((legalForm: any) => legalForm.county == CountyEnum.ALL || legalForm.county == CountyEnum.OTHER);
        }

        checkedValues.forEach((x: any) => {
            const legalFormName = x.legalFormName.split("-")[2];
            this.fileName.push(legalFormName + "-" + x.title + ".pdf");
            listValue.push(x.graphQLFormName)
        });
        if (listValue.length > 0) {

            this.toast = {
                message: 'Your download will complete in few minutes!!',
                title: 'Download',
                type: "s",
                ic: {
                    timeOut: 2500,
                    closeButton: true,
                } as IndividualConfig,
            };

            this.toastr.info(
                this.toast.message,
                this.toast.title,
                this.toast.ic,
            );

            this.fileUrls = listValue;

            setTimeout(() => {
                let head = this.document.getElementById('toast-container');
                if (head != null) {
                    head.getElementsByClassName("toast-info")[0].setAttribute("style", "background-color:#3f51b5 !important;");
                    this.document.body.appendChild(head);
                }
            }, 100);

            // Reset checkboxes after notification
            this.legalFormListDuplicate.forEach((form: any) => form.isChecked = false);
            this.isFileSelected = false;
            this.count = 0;
            this.checkAll = false;

            this.getLegalFormUrl(false);
        }
    }
    async getLegalFormUrl(isFromZipDownload: boolean, filesUrlFromEsigned?: any) {
        const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
            },
            body: JSON.stringify({
                query: GET_DOWNLOAD_LEGAL_FORM_QUERY_FETCH,
                variables: {
                    formNameUrls: filesUrlFromEsigned ?? this.fileUrls,
                    id: this._sideBaseService.MatterModel.iid,
                },
            })
        })

        const responseBody = await response.json();

        if (responseBody.data != undefined && responseBody.data.downloadLegalFormUI != undefined) {

            this.fileUrls = [];
            this.fileUrls = responseBody.data.downloadLegalFormUI;
            this._apiService.setLoading(false);

            this.downloadAll();
            this.resetCheckboxes();
        }
        else {

        }
        return responseBody.data;
    }
    downloadFile(fileUrl: string, fileName: string): Promise<void> {
        return fetch(fileUrl)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.blob();
            })
            .then(blob => {
                const link = document.createElement('a');
                const objectUrl = URL.createObjectURL(blob);
                link.href = objectUrl;
                link.download = fileName;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(objectUrl);
            })
            .catch(error => {
                console.error('Error downloading file:', error);
                this.toastr.error(
                    `Failed to download ${fileName}. Please try again.`,
                    'Download Error',
                    {
                        timeOut: 3000,
                        closeButton: true,
                    } as IndividualConfig
                );
                throw error;
            });
    }
    async downloadAll() {
        let hasError = false;
        for (var i = 0; i < this.fileUrls.length; i++) {
            try {
                await this.downloadFile(this.fileUrls[i].legalFormUrl, this.fileUrls[i].legalFormName + ".pdf");
            } catch (error) {
                hasError = true;
            }
        }
        if (!hasError) {
            this.toastr.success(
                'All files have been downloaded.',
                'Download Complete',
                {
                    timeOut: 2500,
                    closeButton: true,
                } as IndividualConfig
            );
        }
    }
    async downloadAllForZip() {

        for (var i = 0; i < this.fileUrls.length; i++) {
            await this.downloadFile(this.fileUrls[i].legalFormUrl, this.fileUrls[i].legalFormName + ".pdf");
        }

        this.toastr.success(
            'All files have been downloaded.',
            'Download Complete',
            {
                timeOut: 2500,
                closeButton: true,
            } as IndividualConfig
        );
    }
    async getLegalFormUrlForZip(isFromZipDownload: boolean) {

        const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', tenantId: this._apiService.ConfigurationModel.tenantId, Authorization: "Bearer " + this._apiService.ConfigurationModel.token
            },
            body: JSON.stringify({
                query: GET_DOWNLOAD_LEGAL_FORM_QUERY_FETCH,
                variables: {
                    formNameUrls: this.fileUrlsZip,
                    id: this._sideBaseService.MatterModel.iid,
                },
            })
        })

        const responseBody = await response.json();

        if (responseBody.data != undefined && responseBody.data.downloadLegalFormUI != undefined) {

            this.fileUrls = responseBody.data.downloadLegalFormUI;
            this._apiService.setLoading(false);

            this.downloadAllForZip();
        }

        return responseBody.data;
    }
    get legalFormListDuplicateArray() {
        // If already an array, return as is
        if (Array.isArray(this.legalFormListDuplicate)) {
            return this.legalFormListDuplicate;
        }
        // If it's an object, return its values as an array
        return Object.values(this.legalFormListDuplicate || {});
    }
    checkingDataForCounty(legalFormData: any): boolean {
        if (this.isFranklinCounty) {
            return (legalFormData.county == CountyEnum.ALL || legalFormData.county == CountyEnum.FRANKLIN);
        }
        else if (this.isHamiltonCounty) {
            return (legalFormData.county == CountyEnum.ALL || legalFormData.county == CountyEnum.HAMILTON);
        }
        else if (this.isCalifoniaCounty) {
            return (true);
        }
        else {
            return ((legalFormData.county == CountyEnum.ALL || legalFormData.county == CountyEnum.OTHER || legalFormData.county == CountyEnum.OTHER));
        }
    }
    settingStatusFor1SLegalFormsToVisible() {
        this.legalFormList["PC-E-1.S-3"].visible = true;
        this.legalFormList["PC-E-1.S-4"].visible = true;
        this.legalFormList["PC-E-1.S-6"].visible = true;
        this.legalFormList["PC-E-1.S-9"].visible = true;
        this.legalFormList["PC-E-1.S-10"].visible = true;
        this.legalFormList["PC-E-1.S-13"].visible = true;

    }
    settingValueFor1SLegalForms() {
        this.legalFormList["PC-E-1.S-3"].visible = true;
        this.legalFormList["PC-E-1.S-3"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey1s.blankFormUrl;
        this.legalFormList["PC-E-1.S-3"].status = this.legalFormStatus.legalForms.accountingSurvey1s.status;
        this.legalFormList["PC-E-1.S-3"].legalFormName = "PC-E-1.S";

        this.legalFormList["PC-E-1.S-4"].visible = true;
        this.legalFormList["PC-E-1.S-4"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey1s.blankFormUrl;
        this.legalFormList["PC-E-1.S-4"].status = this.legalFormStatus.legalForms.accountingSurvey1s.status;
        this.legalFormList["PC-E-1.S-4"].legalFormName = "PC-E-1.S";


        this.legalFormList["PC-E-1.S-6"].visible = true;
        this.legalFormList["PC-E-1.S-6"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey1s.blankFormUrl;
        this.legalFormList["PC-E-1.S-6"].status = this.legalFormStatus.legalForms.accountingSurvey1s.status;
        this.legalFormList["PC-E-1.S-6"].legalFormName = "PC-E-1.S";

        this.legalFormList["PC-E-1.S-9"].visible = true;
        this.legalFormList["PC-E-1.S-9"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey1s.blankFormUrl;
        this.legalFormList["PC-E-1.S-9"].status = this.legalFormStatus.legalForms.accountingSurvey1s.status;
        this.legalFormList["PC-E-1.S-9"].legalFormName = "PC-E-1.S";

        this.legalFormList["PC-E-1.S-10"].visible = true;
        this.legalFormList["PC-E-1.S-10"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey1s.blankFormUrl;
        this.legalFormList["PC-E-1.S-10"].status = this.legalFormStatus.legalForms.accountingSurvey1s.status;
        this.legalFormList["PC-E-1.S-10"].legalFormName = "PC-E-1.S";

        this.legalFormList["PC-E-1.S-13"].visible = true;
        this.legalFormList["PC-E-1.S-13"].blankFormUrl = this.legalFormStatus.legalForms.accountingSurvey1s.blankFormUrl;
        this.legalFormList["PC-E-1.S-13"].status = this.legalFormStatus.legalForms.accountingSurvey1s.status;
        this.legalFormList["PC-E-1.S-13"].legalFormName = "PC-E-1.S";

    }
    onFiltersChanged(updatedFilters: any) {
        this.fileUrlsZip = [];
        this.fileNameZip = [];

        const selectedStage = updatedFilters[0].options.filter((x: any) => x.checked == true);
        if (selectedStage.length > 0) {
            const selectedStageValue = selectedStage[0].value;

            let selectedStageList = []
            if (this.isHamiltonCounty) {
                selectedStageList = this.legalFormListDuplicate.filter((x: any) =>
                    x.stage.toLowerCase() === selectedStageValue.toLowerCase()
                )
            } else {
                selectedStageList = this.legalFormListDuplicate.filter((x: any) => x.stage.toLowerCase() == selectedStageValue.toLowerCase() && x.visible == true)
            }

            if (this.isFranklinCounty) {
                selectedStageList = selectedStageList.filter((legalForm: any) => legalForm.county == CountyEnum.ALL || legalForm.county == CountyEnum.FRANKLIN);
            }
            else if (this.isHamiltonCounty) {
                selectedStageList = selectedStageList.filter((legalForm: any) => legalForm.county == CountyEnum.HAMILTON);
            }
            else {
                selectedStageList = selectedStageList.filter((legalForm: any) => legalForm.county == CountyEnum.ALL || legalForm.county == CountyEnum.OTHER);
            }

            this.fileNameForZip = "legalform";
            if (selectedStageList.length > 0) {
                this.fileNameForZip = "legalform_" + selectedStageList[0].stage + ".zip"
                this.toast = {
                    message: 'Downloading forms for the selected stage. Please wait',
                    title: 'Download',
                    type: "s",
                    ic: {
                        timeOut: 2500,
                        closeButton: true,
                    } as IndividualConfig,
                };

                this.toastr.info(
                    this.toast.message,
                    this.toast.title,
                    this.toast.ic,
                );

                setTimeout(() => {
                    let head = this.document.getElementById('toast-container');
                    if (head != null) {
                        head.getElementsByClassName("toast-info")[0].setAttribute("style", "background-color:#3f51b5 !important;");
                        this.document.body.appendChild(head);
                    }
                }, 100);

                selectedStageList.forEach((x: any, index: number) => {
                    const legalFormName = x.legalFormName.split("-")[2];
                    this.fileUrlsZip.push(x.graphQLFormName);
                    this.fileNameZip.push(legalFormName + "-" + x.title + ".pdf");

                    if (index == selectedStageList.length - 1) {
                        if (!this.isHamiltonCounty) {
                            this.fileUrlsZip.push("accountingsurvey1s");
                            this.fileUrlsZip.push("accountingsurvey3s");
                            this.fileUrlsZip.push("accountingsurvey4s");
                            this.fileUrlsZip.push("accountingsurvey6s");
                            this.fileUrlsZip.push("accountingsurvey9s");
                            this.fileUrlsZip.push("accountingsurvey10s");
                            this.fileUrlsZip.push("accountingsurvey13s");
                            this.fileNameZip.push("1.S-Return of Certified Mail Service" + ".pdf");

                            this.fileNameZip.push("1.S-Return of Certified Mail Service" + ".pdf");
                            this.fileNameZip.push("1.S-Return of Certified Mail Service" + ".pdf");
                            this.fileNameZip.push("1.S-Return of Certified Mail Service" + ".pdf");
                            this.fileNameZip.push("1.S-Return of Certified Mail Service" + ".pdf");
                            this.fileNameZip.push("1.S-Return of Certified Mail Service" + ".pdf");
                            this.fileNameZip.push("1.S-Return of Certified Mail Service" + ".pdf");
                        }
                        this.getLegalFormUrlForZip(true);
                    }
                });
            }

        }
    }
    getLegalFormCount() {
        this._apiService.setLoading(true)
        setTimeout(() => {
            this._apiService.setLoading(false)
        }, 500);
        if (this.isFranklinCounty) {
            this.legalFormVisibleTotalCount = this.legalFormListDuplicateArray.filter((item: any) => item.visible === true && (item.county == CountyEnum.ALL || item.county == CountyEnum.FRANKLIN)).length;
            this.originalLegalFormVisibleTotalCount = this.legalFormVisibleTotalCount;
            return;
        }
        else if (this.isHamiltonCounty) {
            this.legalFormVisibleTotalCount = this.legalFormListDuplicateArray.filter((item: any) => item.visible === true && (item.county == CountyEnum.ALL || item.county == CountyEnum.HAMILTON)).length;
            this.originalLegalFormVisibleTotalCount = this.legalFormVisibleTotalCount;
            return;
        }
        else {
            this.legalFormVisibleTotalCount = this.legalFormListDuplicateArray.filter((item: any) => item.visible === true && (item.county == CountyEnum.ALL || item.county == CountyEnum.OTHER)).length;
            this.originalLegalFormVisibleTotalCount = this.legalFormVisibleTotalCount;
            return;
        }
    }
    getTotalLegalFormCount() {
        if (this.isFranklinCounty) {
            return this.legalFormListDuplicateArray.filter((item: any) => (item.county == CountyEnum.ALL || item.county == CountyEnum.FRANKLIN)).length;
        }
        else if (this.isHamiltonCounty) {
            return this.legalFormListOriginal.length;;
        }
        else {
            return this.legalFormListDuplicateArray.filter((item: any) => (item.county == CountyEnum.ALL || item.county == CountyEnum.OTHER)).length;
        }
    }
    // ======================
    // E-Sign Options Enable
    // ======================
    isEsignedEnabled(legalForm?:any, isSignNow?: boolean): boolean {
        if(!legalForm){
            return this.isEsignTabEnabled && this.isFranklinCounty;
        }
        if(isSignNow){
            return legalForm.isSelfSign && this.isEsignTabEnabled && this.isFranklinCounty;
        }
        return legalForm.isSigneAble && this.isEsignTabEnabled && this.isFranklinCounty;
    }
    // ===================
    // E-Signature Methods
    // ===================
    selectTab(tab: string) {
        // Prevent selecting esigned tab if feature is disabled
        if (tab === 'esigned') {
            // this.getESignedForms(this._sideBaseService.MatterModel.iid);
            if (!this.isEsignTabEnabled) {
                return;
            }
        }

        this.currentTab = tab;

        // Reset all selected checkboxes
        if (this.legalFormListDuplicate) {
            this.legalFormListDuplicate.forEach((form: any) => {
                form.isChecked = false;
            });
        }

        // Close all collapse rows
        if (this.esignedFormsData) {
            this.esignedFormsData.forEach((form: any) => {
                form.expanded = false;
            });
        }

        if (this.esignedFormsData) {
            this.esignedFormsData.forEach((form: any) => {
                form.isChecked = false;
            });
        }

        // Reset counters and flags to hide download button
        this.isFileSelected = false;
        this.count = 0;
        this.checkAll = false;
        this.isCheckItemMin = false;
        this.selectedESignedFormsCount = 0;

        // Reset search inputs
        this.searchTitle = '';
        this.searchESignedTitle = '';

        // Reset counts to original values
        this.legalFormVisibleTotalCount = this.originalLegalFormVisibleTotalCount;
        this.esignedFormsCount = this.originalESignedFormsCount;

        // Scroll table container to the top
        setTimeout(() => {
            if (this.tableContainer && this.tableContainer.nativeElement) {
                this.tableContainer.nativeElement.scrollTop = 0;
            }
        }, 0);
    }
    onCheckSignedForm(form: any, event: any): void {
        form.isChecked = event.target.checked;
        this.selectedESignedFormsCount = this.esignedFormsData.filter(f => f.isChecked).length;
        this.isCheckItemMin = this.selectedESignedFormsCount >= 1;
    }
    private resetCheckboxes(): void {
        this.esignedFormsData.forEach(form => form.isChecked = false);
        this.isFileSelected = false;
        this.isCheckItemMin = false;
    }
    // ==========================
    // Fetches e-signed forms for the given MatterId and maps them with legal form details
    // ==========================
    getESignedForms(MatterId: any): void {
        if (!this.legalFormListDuplicate || this.legalFormListDuplicate.length === 0) {
            setTimeout(() => this.getESignedForms(MatterId), 500);
            return;
        }
        this._matterService.getESignedForms(MatterId).subscribe({
            next: (response: any) => {
                const forms = response.data?.fileUploadList?.signWellFileUploadInfoList || [];

                this.esignedFormsData = forms.map((item: any) => ({
                    ...item,
                    isChecked: false,
                    legalForm: this.legalFormListDuplicate?.find((form: any) => form.graphQLFormName === item.formNo) || null,
                }));
                this.esignedFormsCount = this.esignedFormsData.length;
                this.originalESignedFormsCount = this.esignedFormsData.length
                this._apiService.setLoading(false);
            },
            error: (error) => {
                console.error('Error fetching e-signed forms:', error);
                this._apiService.setLoading(false);
            }
        });
    }
    getFilteredESignedForms() {
        let arr = this.esignedFormsData || [];
        if (this.searchESignedTitle && this.searchESignedTitle.trim()) {
            const search = this.searchESignedTitle.trim().toLowerCase();
            arr = arr.filter((item: any) => {
                const titleMatch = item.title && item.title.toLowerCase().includes(search);
                const formNumberMatch = item.formNumber && item.formNumber.toLowerCase().includes(search);
                const childMatch = item.receiptList?.some((child: any) =>
                    child.signedBy?.toLowerCase().includes(search) ||
                    child.signedByEmail?.toLowerCase().includes(search) ||
                    child.uploadedBy?.toLowerCase().includes(search)
                );
                return titleMatch || formNumberMatch || childMatch;
            });
            this.esignedFormsCount = arr.length;
        } else {
            this.esignedFormsCount = this.originalESignedFormsCount;
        }
        return arr.sort((a: any, b: any) => {
            const dateA = new Date(a.uploadedAt).getTime();
            const dateB = new Date(b.uploadedAt).getTime();
            return dateB - dateA;
        });
    }
    sendForESignModel(formData: any, isMultiSignNow = false, isResend: boolean = false) {
        this.currentFormData = formData;
        // Show global loader
        this._apiService.setLoading(true);
        // Get recipient list first
        this._matterService.getRecipientListForSignature(
            formData.graphQLFormName,
            this._sideBaseService.MatterModel.iid,
            this._apiService.ConfigurationModel.tenantId
        ).subscribe({
            next: (response: any) => {
                // Hide global loader
                this._apiService.setLoading(false);

                if (response.error) {
                    this.toastr.error('Failed to load recipient list. Please try again.', 'Error');
                    return;
                }

                const recipientList = response.data?.recipientForSignatureList?.recipientEmailLists || [];
                // Check if recipientList is empty or response.name is empty
                // !recipientList[0].name this is temporary we will remove when we multiple recipient support from backend
                if (recipientList.length === 0) {
                    this.toastr.error('Failed to load recipient list. Please try again.', 'Error');
                    return;
                }

                // Open modal with recipient list
                const dialogRef = this.dialog.open(ESignModalComponent, {
                    width: '600px',
                    data: {
                        isResend: isResend,
                        isMultiSignNow: isMultiSignNow,
                        recipientList: recipientList,
                        clientEmail: this._sideBaseService.MatterModel.client?.emailAddress || '',
                        currentUserEmail: this.currentUserService.getProperty('email') || '',
                        onSend: (recipientsData: any) => this.sendESignInvitations(recipientsData, dialogRef)
                    },
                    disableClose: true
                });

                // Prevent closing on backdrop click during loading
                dialogRef.backdropClick().subscribe(() => {
                    if (!dialogRef.componentInstance.isLoading) {
                        dialogRef.close();
                    }
                });
            },
            error: (error) => {
                // Hide global loader on error
                this._apiService.setLoading(false);
                console.error('Error fetching recipient list:', error);
                this.toastr.error('Failed to load recipient list. Please try again.', 'Error');
            }
        });
    }
    // Sends e-signature invitations
    sendESignInvitations(recipientsData: any, dialogRef?: any): void {
        // Skip mutation call if isMultiSignNow is true
        if (recipientsData.isMultiSignNow) {
            if (dialogRef) {
                dialogRef.componentInstance.isLoading = false;
                dialogRef.close();
            }
            
            this.toastr.success('Ready for signing!', 'Success');
            this.onSignNow(this.currentFormData, recipientsData.recipients);
            return;
        }

        const eSignPayload = {
            matterName: this._sideBaseService.MatterModel.matterName,
            clientId: this.currentUserService.getCurrentUser()?.userId,
            tenantId: this.currentUserService.getProperty('tenantId'),
            uploadedBy: this.currentUserService.loggedInName,
            tenantName: this.currentUserService.getProperty('tenantName'),
            uploadedByEmail: this.currentUserService.getProperty('email'),
            matterId: this._sideBaseService.MatterModel?.iid || '',
            formNo: this.currentFormData?.graphQLFormName || '',
            title: this.currentFormData?.title || '',
            formName: this.currentFormData?.legalFormName || '',
            recipients: recipientsData.recipients
                .map((recipient: any, index: number) => ({
                    ...recipient,
                    embedded_signing: false,
                    id: `${index + 1}`,
                    index: index + 1
                }))
                .filter((recipient: any) => recipient.email && recipient.email.trim() !== ''),
            fileList: []
        };

        // Show loading if modal is open
        if (dialogRef) {
            dialogRef.componentInstance.isLoading = true;
        }

        this._matterService.sendESignInvitation(eSignPayload).subscribe({
            next: (response: any) => {
                if (dialogRef) {
                    dialogRef.componentInstance.isLoading = false;
                    dialogRef.close();
                }

                if (response.data?.uploadFileToOpenSign?.status === 'Created') {
                    this.toastr.success('E-signature invitations sent successfully!', 'Success');
                    if (recipientsData.isMultiSignNow) {
                        this.onSignNow(this.currentFormData, recipientsData.recipients);
                    }
                    this.getESignedForms(this._sideBaseService.MatterModel.iid);
                } else {
                    this.toastr.error(response.data?.uploadFileToOpenSign?.message || 'Failed to send invitations', 'Error');
                }
            },
            error: (error) => {
                if (dialogRef) {
                    dialogRef.componentInstance.isLoading = false;
                    dialogRef.close();
                }
                console.error('Error sending e-sign invitations:', error);
                this.toastr.error('Failed to send invitations. Please try again.', 'Error');
            }
        });
    }
    // ReSent e-signature invitations
    resendESignForm(documentId: any, userEmail: any): void {
        if (!userEmail || !documentId) {
            this.toastr.error('Missing required information for resending', 'Error');
            return;
        }
        this._apiService.setLoading(true);


        // Rate limiting: Allow resend only once per hour per documentId + userEmail combination
        const resendKey = `esign_resend_${documentId}_${userEmail}`;
        const lastResendTime = localStorage.getItem(resendKey);
        const oneHourInMs = 60 * 60 * 1000;
        if (lastResendTime && (Date.now() - parseInt(lastResendTime)) < oneHourInMs) {
            const remainingTime = Math.ceil((oneHourInMs - (Date.now() - parseInt(lastResendTime))) / (60 * 1000));
            this.toastr.error(`Please wait ${remainingTime} minutes before resending`, 'Error');
            this._apiService.setLoading(false);
            return;
        }

        // Proceed with resend
        this._matterService.resendESignForm(documentId, userEmail).subscribe({
            next: (response: any) => {
                this._apiService.setLoading(false);
                if (response.error) {
                    this.toastr.error('Failed to resend E-Sign form', 'Error');
                } else {
                    const resendKey = `esign_resend_${documentId}_${userEmail}`;
                    localStorage.setItem(resendKey, Date.now().toString());
                    this.toastr.success('E-Sign form resent successfully. You can resend again after one hour.', 'Success');
                }
            },
            error: () => {
                this._apiService.setLoading(false);
                this.toastr.error('Failed to resend E-Sign form', 'Error');
            }
        });
    }
    // View Signed PDF
    viewFileFromSignWell(form: any): void {
        this._apiService.setLoading(true);
        this._matterService.viewFileFromSignWell(
            this.currentUserService.getProperty('clientId') || '',
            this.currentUserService.getProperty('tenantId') || '',
            this._sideBaseService.MatterModel.iid || '',
            "sds",
            [form.fileId || '']
        ).subscribe({
            next: (response: any) => {
                this._apiService.setLoading(false);
                if (response.data?.viewFileFromSignWell) {
                    window.open(response.data.viewFileFromSignWell, '_blank');
                } else {
                    this.toastr.error('Unable to load the document. Please refresh or try again later.', 'Error');
                }
            },
            error: (error) => {
                this._apiService.setLoading(false);
                console.error('Error viewing file:', error);
                this.toastr.error('Unable to load the document. Please refresh or try again later.', 'Error');
            }
        });
    }
    // Cancel Signed PDF
    cancelSignedPdf(documentId: any): void {
        if (!documentId) {
            this.toastr.error('Unable to cancel the e-signature request. Please try again.', 'Error');
            return;
        }

        const form = this.esignedFormsData.find(f => f.fileId === documentId);
        const documentTitle = form?.formNumber || '';

        import('./cancel-confirmation-dialog.component').then(m => {
            const dialogRef = this.dialog.open(m.CancelConfirmationDialogComponent, {
                width: '480px',
                data: { documentTitle }
            });

            dialogRef.afterClosed().subscribe(result => {
                if (result) {
                    this._apiService.setLoading(true);
                    const payload = {
                        documentId: documentId,
                        recipients: [],
                        cancelledBy: this.currentUserService.loggedInName
                    }
                    this._matterService.cancelFileToOpenSign(payload).subscribe({
                        next: (response: any) => {
                            this._apiService.setLoading(false);
                            if (response.data?.cancleFileToOpenSign?.status) {
                                this.toastr.success('Signed PDF cancelled successfully!', 'Success');
                                this.getESignedForms(this._sideBaseService.MatterModel.iid);
                            } else {
                                this.toastr.error(response.data?.cancelFileToOpenSign?.message || 'Failed to cancel signed PDF', 'Error');
                            }
                        },
                        error: (error) => {
                            this._apiService.setLoading(false);
                            this.toastr.error('Unable to cancel the e-signature request. Please try again later.', 'Error');
                        }
                    });
                }
            });
        });
    }
    // =========================
    // History of E-Signed Forms
    // =========================
    viewESignHistory(form: any) {
        this._apiService.setLoading(true);
        this._matterService.getDocumentHistory(form.fileId).subscribe({
            next: (response: any) => {
                this._apiService.setLoading(false);
                if (response.data?.documentHistoryList) {
                    const historyData: ESignHistoryData = {
                        formNumber: form.formNumber,
                        formTitle: response.data.documentHistoryList.formTitle,
                        status: response.data.documentHistoryList.status,
                        signedCount: response.data.documentHistoryList.signedCount,
                        history: response.data.documentHistoryList.history.map((item: any) => ({
                            action: item.action,
                            performedBy: item.performedBy,
                            timestamp: item.timestamp,
                            status: item.status,
                            sendTo: item.sendTo,
                            sendToEmail: item.sendToEmail
                        }))
                    };
                    this._eSignHistoryService.open(historyData);
                } else {
                    this.toastr.error('No e-signature history available for this document.', 'Error');
                }
            },
            error: (error) => {
                this._apiService.setLoading(false);
                console.error('Error fetching document history:', error);
                this.toastr.error('Unable to load e-signature history. Please try again later.', 'Error');
            }
        });
    }
    // ======================
    // Self Sign E-Sign
    // ======================
    isSelfSignEnabled(): boolean {
        const signingAuthority = this._sideBaseService.MatterModel.signingAuthority;
        if (signingAuthority !== "ATTORNEY") {
            return false;
        }
        const matterRegNo = this._sideBaseService.MatterModel.attoneyRegistrationNo;
        const userRegNo = this.currentUserService.getCurrentUser()?.registrationNo;
        return !!(matterRegNo && userRegNo && matterRegNo === userRegNo);
    }
    onSignNow(legalForm: any, recipients?: any[]): void {
        let recipientsList;
        if (recipients && recipients.length > 0) {
            recipientsList = recipients.map((recipient, index) => ({
                ...recipient,
                id: (index + 1).toString(),
                index: index + 1,
                signing_order: index + 1,
                embedded_signing: false
            }));
        } else {
            recipientsList = [
                {
                    email: this.currentUserService.getCurrentUser()?.email,
                    id: "1",
                    index: 1,
                    name: this.currentUserService.getCurrentUser()?.name,
                    role: this.currentUserService.getCurrentUser()?.role,
                    signer_type: "Signer",
                    signing_order: 1,
                    embedded_signing: true
                }
            ];
        }

        const eSignPayload = {
            clientId: this.currentUserService.getCurrentUser()?.userId,
            tenantId: this.currentUserService.getProperty('tenantId'),
            uploadedBy: this.currentUserService.loggedInName,
            tenantName: this.currentUserService.getProperty('tenantName'),
            uploadedByEmail: this.currentUserService.getCurrentUser()?.email,
            matterId: this._sideBaseService.MatterModel?.iid || '',
            formNo: legalForm?.graphQLFormName || '',
            title: legalForm?.title || '',
            formName: legalForm?.legalFormName || '',
            recipients: recipientsList,
            fileList: [],
            matterName: this._sideBaseService.MatterModel.matterName,
        };
        this._apiService.setLoading(true);
        this._matterService.OpenSelfSignPopup(eSignPayload).subscribe({
            next: (res: any) => {
                this._apiService.setLoading(false);
                if (res.data?.uploadFileSelfSignToOpenSign) {
                    // Open SignWell Component for embedded signing
                    this.signWellComponent.openSignWell(res.data.uploadFileSelfSignToOpenSign);
                } else {
                    this.toastr.error(res.data?.uploadFileToOpenSign?.message || 'Failed to send self-sign invitation', 'Error');
                }
            },
            error: (error) => {
                this._apiService.setLoading(false);
                this.toastr.error('Failed to send self-sign. Please try again.', 'Error');
            }
        });
    }
    onSignCompleted(event: any): void {
        this.toastr.success('Signature completed successfully.', 'Success');
        this._apiService.setLoading(true);
        setTimeout(() => {
            this.getESignedForms(this._sideBaseService.MatterModel.iid);
        }, 1000);
    }
    onSignClosed(event: any): void {
        
        this.getESignedForms(this._sideBaseService.MatterModel.iid);
    }
    canUserSignReceipt(receipt: any): boolean {
        return this.currentUserService?.getCurrentUser()?.email === receipt.signedByEmail;
    }
    resetSearchInput(): void {
        if (this.currentTab === 'allforms') {
            this.searchTitle = '';
        } else if (this.currentTab === 'esigned') {
            this.searchESignedTitle = '';
        }
    }
    /**===================================================
        Downloads the signed file for the given form
    =================================================== **/
    public downloadSignedPdf(forms: any, fileIds?: string[], openInNewTab: boolean = false): void {
        // this._apiService.setLoading(true);
        // Handle single form case
        if (!Array.isArray(forms)) {
            fileIds = [forms.fileId];
            forms = [forms];
        }

        this._matterService.downloadSignedFile(
            fileIds,
            this.currentUserService.getProperty('clientId'),
            this.currentUserService.getProperty('tenantId'),
            this._sideBaseService.MatterModel.iid,
        ).subscribe({
            next: (response: any) => {
                // this._apiService.setLoading(false);
                if (response.data?.downloadFileFromSignWell) {
                    const base64Files = Array.isArray(response.data.downloadFileFromSignWell)
                        ? response.data.downloadFileFromSignWell
                        : [response.data.downloadFileFromSignWell];

                    base64Files.forEach((base64Data: string, index: number) => {
                        this.converBase64ToPDF(base64Data, forms[index].formNumber, index, openInNewTab);
                    });

                } else {
                    this.toastr.error('This document is not available for download.', 'Error');
                }

                // Reset checkboxes after successful download
                if (Array.isArray(forms) && forms.length > 0) {
                    setTimeout(() => this.resetCheckboxes(), (forms.length * 300) + 500);
                }
            },
            error: (error) => {
                // this._apiService.setLoading(false);
                console.error('Error downloading signed file:', error);
                this.toastr.error('Unable to download the document. Please try again.', 'Error');
            }
        });
    }
    public downloadSingleUnsignedForm(unsignedForms: any): void {
        const listValue: any = [];
        this.fileUrls = [];
        if (unsignedForms.length > 0) {
            unsignedForms.forEach((x: any) => {
                listValue.push(x?.legalForm.graphQLFormName)
            });
            if (listValue.length > 0) {

                this.toast = {
                    message: 'Your download will complete in few minutes!!',
                    title: 'Download',
                    type: "s",
                    ic: {
                        timeOut: 2500,
                        closeButton: true,
                    } as IndividualConfig,
                };

                this.toastr.info(
                    this.toast.message,
                    this.toast.title,
                    this.toast.ic,
                );


                this.fileUrls = listValue;
                this.getLegalFormUrl(false);
            }
        }
    }
    // ==========
    //  Multiple 
    // ==========
    public downloadMultipleSignedAndUnSignedFiles(): void {
        const selectedForms = this.esignedFormsData.filter(form => form.isChecked);

        if (selectedForms.length === 0) {
            this.toastr.warning('Please select at least one form to download.', 'No Selection');
            return;
        }

        // Show download notification
        this.toast = {
            message: 'Your download will complete in few minutes!!',
            title: 'Download',
            type: "s",
            ic: {
                timeOut: 2500,
                closeButton: true,
            } as IndividualConfig,
        };

        this.toastr.info(
            this.toast.message,
            this.toast.title,
            this.toast.ic,
        );

        setTimeout(() => {
            let head = this.document.getElementById('toast-container');
            if (head != null) {
                head.getElementsByClassName("toast-info")[0].setAttribute("style", "background-color:#3f51b5 !important;");
                this.document.body.appendChild(head);
            }
        }, 100);

        const signedForms: any = [];
        const unsignedForms: any = [];

        selectedForms.forEach(form => {
            if (form.status?.toLowerCase() === 'signed') {
                signedForms.push(form);
            } else {
                unsignedForms.push(form);
            }
        });


        // Signed Form
        if (signedForms.length > 0) {
            this.downloadMultipleSignedFilesFromApi(signedForms);
        }
        // Un Signed Form
        if (unsignedForms.length > 0) {
            this.downloadSingleUnsignedForm(unsignedForms)
        }

    }
    // API Calls Download
    private downloadMultipleSignedFilesFromApi(signedForms: any[]): void {
        const fileIds = signedForms.map(form => form.fileId);
        this.downloadSignedPdf(signedForms, fileIds);
    }
    private converBase64ToPDF(base64Data: string, formNumber: string, index: number = 0, openInNewTab: boolean = false): void {
        setTimeout(() => {
            fetch(`data:application/pdf;base64,${base64Data}`)
                .then(res => res.blob())
                .then(blob => {
                    const url = URL.createObjectURL(blob);
                    if (openInNewTab) {
                        window.open(url, '_blank');
                    } else {
                        const link = document.createElement('a');
                        link.href = url;
                        link.download = `${formNumber}_signed.pdf`;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                    }
                    URL.revokeObjectURL(url);
                })
                .catch(() => {
                    this.toastr.error(`Failed to ${openInNewTab ? 'open' : 'download'} ${formNumber}`, 'Error');
                });
        }, index * 300);
    }

    /**
     * Highlights search text within a string by wrapping matches with highlight class
     * Used for search functionality in tables
     */
    highlightSearchText(text: string, searchQuery: string): string {
        if (!searchQuery || !text) {
            return text;
        }

        const searchStr = String(searchQuery).trim();
        if (searchStr.length === 0) {
            return text;
        }

        const textStr = String(text);
        // Escape special regex characters
        const escapedSearch = searchStr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        // Case-insensitive search
        const regex = new RegExp(`(${escapedSearch})`, 'gi');
        
        return textStr.replace(regex, '<mark class="search-highlight">$1</mark>');
    }

    /**
     * Method to highlight form name in All Forms table
     */
    getHighlightedFormName(legalForm: any): string {
        const formName = this.isEFillingClicked ? legalForm.eLegalFormName : legalForm.legalFormName;
        return this.highlightSearchText(formName, this.searchTitle);
    }

    /**
     * Method to highlight form title in All Forms table
     * Truncates first, then highlights the truncated text
     */
    getHighlightedFormTitle(title: string, truncateLength: number = 50): string {
        if (!title) return title;
        
        // Truncate first
        const truncatedTitle = title.length > truncateLength 
            ? title.substring(0, truncateLength) + '...' 
            : title;
        
        // Then highlight
        return this.highlightSearchText(truncatedTitle, this.searchTitle);
    }

    /**
     * Method to highlight form number in E-Signed Forms table
     */
    getHighlightedFormNumber(formNumber: string): string {
        return this.highlightSearchText(formNumber, this.searchESignedTitle);
    }

    /**
     * Method to highlight form title in E-Signed Forms table
     * Truncates first, then highlights the truncated text
     */
    getHighlightedESignedFormTitle(title: string, truncateLength: number = 70): string {
        if (!title) return title;
        
        // Truncate first
        const truncatedTitle = title.length > truncateLength 
            ? title.substring(0, truncateLength) + '...' 
            : title;
        
        // Then highlight
        return this.highlightSearchText(truncatedTitle, this.searchESignedTitle);
    }
}


