import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Subject } from 'rxjs';
import { matterDetails, IS3BucketModel } from '../../../../models/matterModel';
import { Get_S3_BUCKET_CONFIGURATION_FETCH } from '../GraphQL/queries';
import { ApiService } from 'src/services/apiService.service';
import { UrlEncryptionService } from './url-encryption.service';


const SideBar = {
    open: false,
    data: null,
    id: 0,
    message: null,
    messageId: 0,
    isDefaultTriage: false,
    userId: 0,
    dataResult: null,
};

@Injectable({
    providedIn: 'root',
})

export class SidebarService {
    constructor(
        private _apiService: ApiService,
        private _encryption: UrlEncryptionService
    ) {
        this.loghedInName = '';
    }
    private MatterDetailsModelValue!: matterDetails;
    private openingSurvey!: any;
    private loghedInName: any;
    private matterModelSubject = new BehaviorSubject<matterDetails | null>(null);
    public MatterModel$ = this.matterModelSubject.asObservable();

    get getOpeningSurvey() {
        return this.openingSurvey;
    }

    set setOpeningSurvey(value: any) {
        this.openingSurvey = value;
    }
    get MatterModel() {
        return this.MatterDetailsModelValue;
    }
    set MatterModel(value: any) {
        this.MatterDetailsModelValue = value;
        this.matterModelSubject.next(value);
    }

    set SetMatterModel(value: any) {
        this.MatterDetailsModelValue = value;
        this.matterModelSubject.next(value);
    }

    get loggedInName() {
        return this.loghedInName;
    }
    set loggedInName(name: any) {
        this.loghedInName = name;
    }

    async getS3BucketConfiguration(): Promise<IS3BucketModel | null> {
        const environmentNameFromConfig = localStorage.getItem('environmenrName');
        let environmentName = environmentNameFromConfig!;

        if (environmentName == "Development" || environmentName == "STAGE" || environmentName == "QA" || environmentName == "DEV") {
            environmentName = "QA"
        } else {
            environmentName = "PROD"
        }
        
        const response = await fetch(this._apiService.ConfigurationModel.apiGateWayUrl, {
            method: 'POST',
            headers: {
                'content-type': 'application/json', 
                tenantId: this._apiService.ConfigurationModel.tenantId
            },
            body: JSON.stringify({
                query: Get_S3_BUCKET_CONFIGURATION_FETCH,
                variables: {
                    environment: environmentName,
                },
            })
        })
        const responseBody = await response.json();
        if (responseBody.data.s3BucketConfigList != null && responseBody.data.s3BucketConfigList.length > 0) {
            const s3BucketModel = responseBody.data.s3BucketConfigList[0] as IS3BucketModel;
            s3BucketModel.accessKeyID = this._encryption.DecryptURL(s3BucketModel.accessKeyID);
            s3BucketModel.secretAccessKey = this._encryption.DecryptURL(s3BucketModel.secretAccessKey);
            if (this.MatterDetailsModelValue) {
                this.MatterDetailsModelValue.s3Bucket = s3BucketModel;
            }
            return s3BucketModel;
        }
        return null;
    }
}