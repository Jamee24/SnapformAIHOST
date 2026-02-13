import { IconsComponent } from './../../../../../modules/icons/src/lib/icons.component';
import { GlobalErrorService } from 'src/services/global-error.service';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  selector: 'app-error-popup',
  imports: [CommonModule, IconsComponent],
  template: `
    <div
      *ngIf="errorMessage"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white rounded-xl shadow-lg p-6 w-full max-w-sm text-center space-y-4">
        <div>
          <i-icon [name]="'reject'" class="w-[40px] h-[40px] text-red-500"></i-icon>
          <h3 class="text-lg font-semibold text-gray-800 flex items-center justify-center gap-2">
          Error
        </h3>
        </div>
        <p class="text-gray-600">{{ errorMessage }}</p>
        <button
          (click)="close()"
          class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 focus:outline-none"
        >
          OK
        </button>
      </div>
    </div>
  `
})
export class ErrorPopupComponent {
  errorMessage: string | null = null;

  constructor(private readonly errorService: GlobalErrorService) {
    this.errorService.errorMessage$.subscribe(msg => this.errorMessage = msg);
  }

  close() {
    this.errorService.clearError();
  }
}
