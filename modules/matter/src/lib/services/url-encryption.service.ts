/* eslint-disable no-var */
import { HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import * as CryptoJS from 'crypto-js';
@Injectable({
    providedIn: 'root',
})
export class UrlEncryptionService {
    private readonly saltkey = CryptoJS.enc.Utf8.parse(
        'YHS5UIvy3ʤʥUSOsHCgFS82KQ==ʨб'
    );
    private readonly Ivector = CryptoJS.enc.Utf8.parse('HR$2pIjHR$2pIj12');
    private readonly key = CryptoJS.lib.WordArray.random(16);
    private readonly iv = CryptoJS.lib.WordArray.random(8);
   


    setHeaderKeys(options: HttpHeaders): HttpHeaders {
        return options.set('key', this.key.toString()).set('iv', this.iv.toString());
    }


    convertURL(conversion: any) {

        var plaintext = CryptoJS.enc.Utf8.parse(conversion);
        var encrypted = CryptoJS.AES.encrypt(plaintext, this.saltkey, {
            keySize: 128 / 8,
            iv: this.Ivector,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7,
        });
        return encrypted.toString();
    }

    DecryptURL(conversion: any) {

        var decrypted = CryptoJS.AES.decrypt(conversion, this.saltkey, {
            keySize: 128 / 8,
            iv: this.Ivector,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7,
        }).toString(CryptoJS.enc.Utf8);
        return decrypted.toString();
    }
}
