import { Component, Injectable } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconsComponent } from '@kingprobate/modules/icons';
import { Subject } from 'rxjs';

export interface ESignHistoryRecord {
  action: string;
  performedBy: string;
  timestamp: string;
  status: 'signed' | 'sent' | 'viewed' | 'created';
  sendTo: string;
}

export interface ESignHistoryData {
  formNumber: string;
  formTitle: string;
  status: string;
  signedCount: string;
  history: ESignHistoryRecord[];
}

@Injectable({
  providedIn: 'root'
})
export class ESignHistorySidebarService {
  private openSubject = new Subject<ESignHistoryData>();
  private closeSubject = new Subject<void>();

  open$ = this.openSubject.asObservable();
  close$ = this.closeSubject.asObservable();

  open(data: ESignHistoryData) {
    this.openSubject.next(data);
  }

  close() {
    this.closeSubject.next();
  }
}

@Component({
  selector: 'app-esign-history-sidebar',
  standalone: true,
  imports: [CommonModule, IconsComponent],
  templateUrl: './esign-history-sidebar.component.html',
  styleUrls: ['./esign-history-sidebar.component.scss']
})
export class ESignHistorySidebarComponent {
  isOpen = false;
  data: ESignHistoryData | null = null;

  constructor(private service: ESignHistorySidebarService) {
    this.service.open$.subscribe(data => {
      this.data = data;
      this.isOpen = true;
    });

    this.service.close$.subscribe(() => {
      this.close();
    });
  }

  close() {
    this.isOpen = false;
    setTimeout(() => {
      this.data = null;
    }, 300);
  }

  getStatusIcon(status: string): string {
    switch (status.toLowerCase()) {
      case 'signed':
        return 'success_signed';
      case 'sent':
      case 'created':
        return 'sent_signed';
      case 'viewed':
        return 'viewed_signed';
      default:
        return 'sent_signed';
    }
  }

  getStatusBadgeClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'in-progress':
      case 'in progress':
        return 'text-[#CC8A08] bg-[#FFF7E7]';
      case 'signed':
        return 'text-success-500 bg-success-100';
      case 'cancelled':
        return 'text-[#364251] bg-[#EFF0F1]';
      default:
        return 'text-[#CC8A08] bg-[#FFF7E7]';
    }
  }
}