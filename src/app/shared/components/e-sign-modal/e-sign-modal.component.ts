import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IconsComponent } from '@kingprobate/modules/icons';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ESignModalData } from './e-sign-modal.service';
import { TrimInputDirective } from 'modules/auth/src/lib/dir/trimInput';

@Component({
  selector: 'app-e-sign-modal',
  standalone: true,
  imports: [CommonModule, IconsComponent, FormsModule, TrimInputDirective],
  templateUrl: './e-sign-modal.component.html',
  styleUrls: ['./e-sign-modal.component.scss']
})
export class ESignModalComponent {
  defaultColors = ['#0891B2', '#16A34A', '#F59E0B', '#8B5CF6', '#EF4444', '#06B6D4'];
  users: { name: string; fullName: string; email: string; color: string,role:string }[] = [];
  isLoading = false;

  constructor(
    public dialogRef: MatDialogRef<ESignModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ESignModalData
  ) {
    this.initializeUsers();
  }

  initializeUsers() {
    this.users = (this.data.recipientList || []).map((recipient, index) => ({
      name: this.extractFirstName(recipient.name),
      fullName: recipient.name,
      role: recipient.role,
      email: recipient.role?.toLowerCase() === 'attorney' ? this.data.currentUserEmail : 
             recipient.role?.toLowerCase() === 'client' ? this.data.clientEmail : '',
      color: this.defaultColors[index % this.defaultColors.length]
    }));
  }


 onSendInvites(): void {
    if (this.isLoading) return;
    
    const recipients = this.users.map((user, index) => ({
      email: user.email,
      name: user.fullName,
      role: user.role,
      signer_type: "Signer",
      signing_order: 1,
      index: index + 1
    }));
    
    if (this.data.onSend) {
      this.data.onSend({ recipients: recipients, isResend: this.data.isResend, isMultiSignNow: this.data.isMultiSignNow });
    } else {
      this.dialogRef.close({ 
        action: 'send', 
        recipients: recipients,
        isResend: this.data.isResend,
        isMultiSignNow: this.data.isMultiSignNow
      });
    }
  }
  // =========================
  // Helping Functions
  // =========================
  extractFirstName(fullName: string): string {
    const firstName = fullName.split(',')[0].trim();
    const words = firstName.split(' ');
    return words.slice(0, 2).join(' ');
  }
  get modalTitle(): string {
    return this.data.isResend ? 'Resend for E-Sign' : 'Request E-Signature';
  }
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
  isDuplicateEmail(email: string, currentIndex: number): boolean {
    if (!email) return false;
    return this.users.some((user, index) => 
      index !== currentIndex && user.email && user.email.toLowerCase() === email.toLowerCase()
    );
  }
  get hasValidEmails(): boolean {
    return this.users.filter((user, index) => 
      user.email && this.isValidEmail(user.email) && !this.isDuplicateEmail(user.email, index)
    ).length >= 1;
  }
  onCancel(): void {
    if (!this.isLoading) {
      this.dialogRef.close();
    }
  }
  isEmailDisabled(role: string): boolean {
    return role?.toLowerCase() === 'attorney';
  }
  getRoleColorClass(role: string): string {
    switch (role?.toLowerCase()) {
      case 'fiduciary':
        return 'text-p-purple-800 bg-p-purple-100';
      case 'attorney':
        return 'text-green-500 bg-success-100';
      case 'beneficiary':
        return 'text-blue-500 bg-primary-50';
      case 'client':
        return 'text-blue-500 bg-primary-50';
      default:
        return 'text-blue-500 bg-primary-50';
    }
  }
}