import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'kingprobate-guard-confirmation',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './guard-confirmation.component.html',
  styleUrls: ['./guard-confirmation.component.scss'],
})
export class GuardConfirmationComponent {
  
  constructor(
    public dialogRef: MatDialogRef<GuardConfirmationComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {}

  closeDialog() {
    this.dialogRef.close(false);
  }

  onSuccess() {
    if(this.data.data.status === 'active') {
      this.dialogRef.close({ status: 'closed' });
    } else {
      this.dialogRef.close({ status: 'active' });
    }
  }

}