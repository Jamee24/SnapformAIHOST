import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * ButtonComponent
 * A reusable button component with multiple variants and optional icon support
 * 
 * @example
 * <app-button 
 *   label="Click Me" 
 *   variant="primary"
 *   (clickEvent)="handleClick($event)">
 * </app-button>
 * 
 * @example With icon
 * <app-button 
 *   label="Save" 
 *   variant="primary"
 *   iconPosition="left">
 *   <svg>...</svg>
 * </app-button>
 */
@Component({
  selector: 'app-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './button.component.html',
  styleUrls: ['./button.component.scss']
})
export class ButtonComponent {
  /** Button text label */
  @Input() label: string = '';
  
  /** Visual variant of the button */
  @Input() variant: 'primary' | 'secondary' | 'danger' = 'primary';
  
  /** Whether the button is disabled */
  @Input() disabled: boolean = false;
  
  /** Position of the icon (via ng-content) relative to label */
  @Input() iconPosition: 'left' | 'right' = 'left';
  
  /** Emits when button is clicked */
  @Output() clickEvent = new EventEmitter<Event>();

  /**
   * Handles button click and emits event
   * @param event Native click event
   */
  onClick(event: Event): void {
    if (!this.disabled) {
      this.clickEvent.emit(event);
    }
  }

  /**
   * Returns Tailwind classes based on variant
   */
  get variantClasses(): string {
    const baseClasses = 'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-sans font-medium text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2';
    
    const variantMap = {
      primary: 'bg-[#0D99FF] text-white hover:bg-[#0B7FD9] focus:ring-[#0D99FF] active:bg-[#096AB8]',
      secondary: 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 focus:ring-gray-400 active:bg-gray-100',
      danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 active:bg-red-800'
    };
    
    const disabledClasses = 'opacity-50 cursor-not-allowed pointer-events-none';
    
    return `${baseClasses} ${variantMap[this.variant]} ${this.disabled ? disabledClasses : 'cursor-pointer'}`;
  }
}
