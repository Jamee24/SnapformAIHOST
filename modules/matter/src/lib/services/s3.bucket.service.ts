/* eslint-disable @typescript-eslint/no-explicit-any */
import * as S3 from 'aws-sdk/clients/s3';
import { Injectable } from '@angular/core';
import { Observable, Observer } from "rxjs";


@Injectable({ providedIn: 'root' })
export class S3BuckletService {


    downloadFile(bucket: S3, params: S3.PutObjectRequest): Promise<any> {
        return bucket.getObject(params).promise();
    }
}
