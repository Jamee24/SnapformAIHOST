import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { IconsComponent } from '@kingprobate/modules/icons';
import { CurrentUserService } from 'src/services/current-user.service';
import { Router } from '@angular/router';

export interface TrialExpiredData {
  expiredDate: string;
}

@Component({
  selector: 'app-trial-expired-modal',
  standalone: true,
  imports: [CommonModule, IconsComponent],
  templateUrl: './trial-expired-modal.component.html',
  styleUrls: ['./trial-expired-modal.component.scss']
})
export class TrialExpiredModalComponent {
  constructor(
    public dialogRef: MatDialogRef<TrialExpiredModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: TrialExpiredData,
    private currentUserService: CurrentUserService,
    private router: Router
  ) {}

  onUpgrade(): void {
    this.router.navigate(['/admin/subscription-billing']);
    this.dialogRef.close('upgrade');
  }

  onContinueReadOnly(): void {
    // Set read-only mode and save to localStorage
    this.currentUserService.setReadOnlyMode();
    // Clear modal shown flag immediately
    localStorage.removeItem('modalShown');
    this.dialogRef.close('continue');
  }
}