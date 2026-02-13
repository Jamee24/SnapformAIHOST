import { Component, ViewChild, ViewContainerRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { loadRemoteModule } from '@angular-architects/module-federation';
import { ApiService } from 'src/services/apiService.service';
import { FormsModule } from '@angular/forms';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule } from '@angular/material/dialog';
 
@Component({
  selector: 'kingprobate-guard-survey',
  standalone: true,
  imports: [CommonModule, FormsModule, MatNativeDateModule, MatDatepickerModule, MatDialogModule],
  providers: [MatNativeDateModule, MatDatepickerModule],
  templateUrl: './guard-survey.component.html',
  styleUrls: ['./guard-survey.component.scss'],
})
export class GuardSurveyComponent {
  @ViewChild('guardSurveyComponentRef', { read: ViewContainerRef }) guardSurveyComponentRef!: ViewContainerRef;
  @ViewChild('legalFormComponentRef', { read: ViewContainerRef }) legalFormComponentRef!: ViewContainerRef;
  tabs = ['Opening Survey', 'Inventory Survey'];
  activeTab = this.tabs[0];
 
  constructor(
    private _apiService: ApiService,
  ) {}
 
  ngOnInit(): void {
    this.loadRemoteSurvey('Opening Survey');
  }
 
  selectTab(tab: string): void {
    this.activeTab = tab;
    this.loadRemoteSurvey(tab);
  }
 
  async loadRemoteSurvey(type?: string): Promise<void> {
    const m = await loadRemoteModule({
      type: 'module',
      remoteEntry: this._apiService.ConfigurationModel.remoteJs,
      exposedModule: './GuardSurveyModule'
    });
    this.guardSurveyComponentRef.clear();
    const componentRef = this.guardSurveyComponentRef.createComponent(m.GuardOpeningSurveyComponent);
    componentRef.setInput('selectedTab', type);
  }
 
  copyLink(): void {
    console.log('Copy Link clicked');
  }
 
  sendMail(): void {
    console.log('Send Mail clicked');
  }
}