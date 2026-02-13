import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from 'src/services/apiService.service';
import { HttpClient } from '@angular/common/http';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

@Component({
    selector: 'app-download-files',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './download-files.component.html',
    styleUrls: ['./download-files.component.scss'],
})
export class DownloadFilesComponent {
    zip = new JSZip();
    private fileUrls = [
        'https://kings-probate-2.s3.amazonaws.com//PopulateLegalForms/2233_PC-E-1.0.pdf',
        'https://kings-probate-2.s3.amazonaws.com//PopulateLegalForms/2233_PC-E-1.0.pdf',
        // Add more file URLs as needed
    ];
    constructor(
        private apiService: ApiService,
        private http: HttpClient,
    ) { }

    ngOnInit() {
        this.apiService.setLoading(true);
        this.zipFiles();
    }

    zipFiles() {
        JSZip.support.nodebuffer = false;

        const headerDict = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Access-Control-Allow-Headers': 'Content-Type',
            'responseType': 'blob'
        }


        // Fetch each file from the URLs
        const fetchPromises = this.fileUrls.map(url =>
            this.http.get(url, { responseType: 'blob' }).toPromise()
        );
        // Wait for all fetch operations to complete
        Promise.all(fetchPromises).then(fileContents => {
            // Add each file's content to the ZIP
            fileContents.forEach((blob, index) => {
                if (blob != undefined)
                    this.zip.file("OrderEmail" + index + ".pdf", blob);
            });
            this.zip.generateAsync({ type: 'blob' }).then(content => {
                // Save the ZIP file
                saveAs(content, 'files.zip');
                this.apiService.setLoading(false);
            });
            // Generate the ZIP file

        }).catch(error => {
            console.error('Error fetching files:', error);
        });
    }


    fetchFile() {
        const fileUrl = 'https://kings-probate-2.s3.amazonaws.com//PopulateLegalForms/2233_PC-E-1.0.pdf';
        this.http.get(fileUrl).subscribe((data: any) => {
            const url = window.URL.createObjectURL(data);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'file.txt';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }, err => {
            console.error('Error fetching file:', err);
        });
    }
}