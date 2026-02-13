import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { NgxPrintModule } from 'ngx-print';
@Component({
    selector: 'app-file-viewer-pop-up',
    standalone: true,
    imports: [CommonModule, MatDialogModule, NgxDocViewerModule, NgxPrintModule],
    templateUrl: './file-viewer-pop-up.component.html',
    styleUrls: ['./file-viewer-pop-up.component.scss'],
})
export class FileViewerComponent implements OnInit {
    isImage: boolean;
    constructor(@Inject(MAT_DIALOG_DATA) public attachment: any) {
        this.isImage = false;
    }
    ngOnInit(): void {
        const imageExtension = this.attachment.downloadModel.file.docExtension.split('/');
        if (imageExtension[1] == "png" || imageExtension[1] == "jpg" || imageExtension[1] == "jpeg") {
            this.isImage = true;
        }
        else {
            this.isImage = false;
        }
    }
    
    close() {
        if (window != null && window.top != null) {
            
        }
            //window.close();
    }

}

