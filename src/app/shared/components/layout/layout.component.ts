/* eslint-disable @nx/enforce-module-boundaries */
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss'],
})
export class LayoutComponent implements OnInit {
  isV2Url: boolean = false;

  ngOnInit() {
    this.checkV2InUrl()  
  }

  checkV2InUrl(): void {
    const currentUrl = window.location.href;
    
    this.isV2Url = currentUrl.toLowerCase().includes('v2') || currentUrl.toLowerCase().includes('probate');
    console.log(currentUrl, this.isV2Url);
  }
}
