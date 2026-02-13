// boldsign-page.component.ts
import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-boldsign-page',
  standalone: true,
  template: `
    <iframe 
      [src]="safeUrl" 
      style="width: 100vw; height: 100vh; border: none; margin: 0; padding: 0;">
    </iframe>
  `
})
export class BoldSignPageComponent {
  safeUrl: SafeResourceUrl;
  
  private defaultUrl = 'https://app.boldsign.com/document/embed/?documentId=1ed0caec-3fdf-49de-a6c8-621db9349259e_MCJVdPdt;ad849ee6-32e2-4228-a1b2-f382a7099783';
  private defaltUrlNew = 'https://app.boldsign.com/document/embed/?documentId=0cd79d15-1e3a-4a71-932b-2e68847efaf2e_0ykACrTN;ad849ee6-32e2-4228-a1b2-f382a7099783';
  constructor(
    private route: ActivatedRoute,
    private sanitizer: DomSanitizer
  ) {
    const urlFromQuery = this.route.snapshot.queryParamMap.get('url');
    const url = urlFromQuery || this.defaltUrlNew;
    this.safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }
}