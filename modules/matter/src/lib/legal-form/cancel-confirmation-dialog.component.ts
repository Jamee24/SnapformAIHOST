import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';

@Component({
  selector: 'app-cancel-confirmation-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule],
  template: `
    <div class="rounded-[16px]">
      
      <div class="flex justify-between items-start  bg-[#EFF0F1] p-4 rounded-tl-md rounded-tr-md">
        <h2 class="text-[16px] font-sans font-semibold">Confirmation</h2>
        <button (click)="onNo()" class="text-gray-400 hover:text-gray-600">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>
      
      <div class="px-4 py-6 min-h-[200px]">
        <p class="text-[#111827] font-sans text-[16px] leading-6 ">
          Are you sure you want to cancel the signature request for this document <strong>{{data.documentTitle}} ?</strong>
        </p>
      </div>
      
      <div class="flex justify-end gap-3 border-t border-[#E1E3E5] px-4 py-3">
        <button 
          (click)="onNo()" 
          class="px-[10px] py-[5px] border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">
          No
        </button>
        <button 
          (click)="onYes()" 
          class="px-[10px] py-[5px] bg-red-600 text-white rounded-md hover:bg-red-700">
          Yes, Cancel
        </button>
      </div>
    </div>
  `
})
export class CancelConfirmationDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<CancelConfirmationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { documentTitle: string }
  ) {}

  onNo(): void {
    this.dialogRef.close(false);
  }

  onYes(): void {
    this.dialogRef.close(true);
  }
}
