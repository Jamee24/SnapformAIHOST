import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { ApiService } from 'src/services/apiService.service';
import { UploadService } from 'modules/matter/src/lib/services/upload.service';
import { SidebarService } from '@kingprobate/modules/matter/src';

@Component({
  selector: 'app-document-viewer',
  standalone: true,
  imports: [CommonModule, NgxDocViewerModule],
  templateUrl: './document-viewer.component.html',
  styleUrls: ['./document-viewer.component.scss'],
})
export class DocumentViewerComponent {
  
  currentIndex: number = 0;
  files: any = [];
  downloading: boolean = true;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<DocumentViewerComponent>,
    private _sideBaseService: SidebarService,
    private _uploadService: UploadService,
    private _apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.files = this.data.documents;
  }

  goToSlide(index: number) {
    this.currentIndex = index; // Update the current index
  }

  isImage(file: string): boolean {
    return /\.(jpg|jpeg|png)$/i.test(file);
  }
  
  isPDF(file: string): boolean {
    return /\.pdf$/i.test(file);
  }
  
  isExcel(file: string): boolean {
    return /\.(xlsx|xls)$/i.test(file);
  }
  
  isWord(file: string): boolean {
    return /\.(docx|doc)$/i.test(file);
  }

  next() {
    if (this.currentIndex < this.files.length - 1) {
      this.currentIndex++;
    }
  }

  prev() {
    if (this.currentIndex > 0) {
        this.currentIndex--;
    }
  }

  closeDialog() {
    this.dialogRef.close();
  }

  downloadDocument(docUrl: string, originalName: string) {
    const link = document.createElement('a');
    link.href = docUrl;
    link.download = originalName;
    link.click();
  }

  async downloadFile(key: string, fileName: string): Promise<any> {
    this._apiService.setDownloading(true)
    this._uploadService.downloadFile(key, this._sideBaseService.MatterModel.s3Bucket).then(response => {
      const uint8Array = response.Body;
      const blob = new Blob([uint8Array]);
      const downloadLink = document.createElement('a');
      downloadLink.href = URL.createObjectURL(blob);
      downloadLink.download = fileName;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      this.downloading = false;
      this._apiService.setDownloading(false)
    })
    .catch(error => {
      console.error('Error downloading file:', error);
      this._apiService.setDownloading(false)
    });
  }

}