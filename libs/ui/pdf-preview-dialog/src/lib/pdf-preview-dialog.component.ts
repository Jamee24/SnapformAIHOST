import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';
import { Component, Input, OnInit, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
    selector: 'app-pdf-preview-dialog',
    standalone: true,
    imports: [CommonModule, NgxExtendedPdfViewerModule],
    templateUrl: './pdf-preview-dialog.component.html',
    styleUrls: ['./pdf-preview-dialog.component.scss'],
    encapsulation: ViewEncapsulation.None,
})
export class PdfPreviewDialogComponent implements OnInit {
    @Input() fileUrl = '';

    ngOnint() {

    }
    constructor(private http: HttpClient) {
        this.fileUrl = "";
    }
    ngOnInit(): void {
        if (this.fileUrl != null)
            this.convertToBase64(this.fileUrl);
    }


    convertToBase64(url: string) {
        this.http.get(url, {
            responseType:
                "blob"
        }).subscribe(blob => {
            const reader = new FileReader();
            const binaryString = reader.readAsDataURL(blob);
            reader.onload = (event: any) => {
                //Here you can do whatever you want with the base64 String
                // console.log("File in Base64: ", event.target.result);
            };

            reader.onerror = (event: any) => {
                console.log("File could not be read: " + event.target.error.code);
            };
        });
    }
}
