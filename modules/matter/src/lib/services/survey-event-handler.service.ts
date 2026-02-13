import { Injectable } from '@angular/core';
import { ReplaySubject, Observable } from 'rxjs';

export interface SurveyEventData {
  type: 'save' | 'next' | 'previous' | 'complete';
  data?: any;
  timestamp: number;
  spouseExistAndAlive: boolean
}

@Injectable({
  providedIn: 'root'
})
export class SurveyEventHandlerService {
  private surveyEventSubject = new ReplaySubject<SurveyEventData>(10);
  
  public surveyEvent$: Observable<SurveyEventData> = this.surveyEventSubject.asObservable();

  constructor() {
    this.setupGlobalListeners();
  }

  private setupGlobalListeners(): void {
    
    // Listen on window
    window.addEventListener('surveyEvent', (event: Event) => {
      this.handleSurveyEvent(event);
    });

    // Listen on document
    document.addEventListener('surveyEvent', (event: Event) => {
      this.handleSurveyEvent(event);
    });
  }

  private handleSurveyEvent(event: Event): void {
    const customEvent = event as CustomEvent;
    const eventData = customEvent.detail as SurveyEventData;
    console.log('Event data from survey event handler:', eventData?.data);
    
    if (eventData && (eventData.type === 'next' || eventData.type === 'save' || eventData.type === 'complete' || eventData.type === 'previous')) {;
      this.surveyEventSubject.next(eventData);
    }
  }
}
