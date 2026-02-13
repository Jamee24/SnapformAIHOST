/* eslint-disable @typescript-eslint/no-explicit-any */
import S3 from 'aws-sdk/clients/s3';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { S3BuckletService } from './s3.bucket.service';
import { Observable, Observer } from 'rxjs';
import { IAttachment, IS3BucketModel } from '../../../../models/matterModel';


@Injectable({
    providedIn: 'root'
})
export class UploadService {
    FOLDER: any;
    accessKeyId: any;
    secretAccessKey: any;
    index: number;
    urls: string;
    fileListToBeReturned: IAttachment[];
    constructor(private http: HttpClient, private _s3bucketservice: S3BuckletService) {
        this.index = 0;
        this.urls = "";
        this.fileListToBeReturned = [];

    }



    downloadFile(key: string, s3BucketModel: IS3BucketModel): Promise<any> {

        const bucket = new S3(
            {
                region: 'us-east-1',
                secretAccessKey: s3BucketModel.secretAccessKey,
                accessKeyId: s3BucketModel.accessKeyID,
            }
        );

        const params = {
            Bucket: 'kings-probate-2',
            Key: key,
        };
        return this._s3bucketservice.downloadFile(bucket, params);
    }
}
