import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconsComponent } from '@kingprobate/modules/icons';

@Component({
  selector: 'app-confirmation-modal',
  standalone: true,
  imports: [CommonModule, IconsComponent],
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-0">
      <div class="fixed inset-0 bg-gray-900 opacity-50"></div>
      <div class="bg-white rounded-xl shadow-2xl p-6 sm:p-8 w-full max-w-lg z-10 mx-4">
        <!-- <div class="flex justify-end">
          <button (click)="close.emit();goToHomepage.emit()" class="text-gray-400 hover:text-gray-600 transition-colors">
            <i-icon [name]="'close'" class="h-6 w-6 text-[#344054]"  ></i-icon>
          </button>
        </div> -->

        <div class="flex flex-col items-center text-center">
          <!-- Checkmark Icon -->
          <div class="inline-block">
             <i-icon [name]="'greenPopupTick'"  class="w-[72px] h-[72px] text-secondary-600"></i-icon>
          </div>
          
          <h2 class="text-2xl font-semibold text-gray-800 mt-6">You're all set!</h2>
          <p class="text-gray-500 mt-2">
              {{ message }}
          </p>
        </div>

        <div class="mt-8">
          <button
            [disabled]="isLoading"
            class="relative w-full px-4 py-3 text-white bg-sky-500 rounded-full hover:bg-sky-600 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
            (click)="onGoToHomepage()"
          >
            <!-- Centered text -->
            <span class="flex justify-center">Go To Homepage</span>
            <!-- Spinner on the right -->
            <i-icon *ngIf="isLoading" [name]="'loader'" class="w-6 h-6 text-white animate-spin absolute right-4 top-[13px]"></i-icon>
          </button>
        </div>
      </div>
    </div>
  `
})
export class ConfirmationPopupComponent implements OnInit {
  @Input() title: string = "You're all set!";
  @Input() message: string = "Your firm has been created successfully. You are now the administrator of your firm on Snapform AI.";
  @Output() goToHomepage = new EventEmitter<void>();
  @Output() close = new EventEmitter<void>();
  @Input() isLoading: boolean = false;

  ngOnInit() {
    setTimeout(() => {
      this.onGoToHomepage();
    }, 15000);
  }

  onGoToHomepage() {
    if (!this.isLoading) {
      this.goToHomepage.emit();
    }
  }
}
