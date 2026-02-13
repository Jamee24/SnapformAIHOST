import { Injectable } from '@angular/core';

export interface ESignModalData {
  isResend: boolean;
  isMultiSignNow: boolean;
  clientEmail:string;
  currentUserEmail:string;
  recipientList?: { name: string; role: string; custodianName?: string }[];
  onSend?: (data: any) => void;
}

@Injectable({
  providedIn: 'root'
})
export class ESignModalService {
  private modalComponent: any = null;

  openModal(data: ESignModalData): void {
    if (this.modalComponent) {
      this.modalComponent.open(data);
    }
  }

  registerComponent(component: any): void {
    this.modalComponent = component;
  }

  unregisterComponent(): void {
    this.modalComponent = null;
  }

  // Additional methods for modal management can be added here
}