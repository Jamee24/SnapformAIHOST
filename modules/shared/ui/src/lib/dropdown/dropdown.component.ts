import { Component, Input, forwardRef, ViewEncapsulation, HostListener, ElementRef, EventEmitter, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IconsComponent } from '@kingprobate/modules/icons';

@Component({
  selector: 'app-dropdown',
  standalone: true,
  imports: [CommonModule, FormsModule, IconsComponent],
  templateUrl: './dropdown.component.html',
  styleUrls: ['./dropdown.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class DropdownComponent {
  @Input() options: string[] = [];
  @Input() placeholder: string = '';
  @Input() label: string = '';
  @Input() required: boolean = false;
  @Input() isSelected: any = null;
  @Input() errorMessage: string = '*required';
  @Input() prefillValue: string = '';
  @Input() position: 'top' | 'bottom' = 'bottom'; // Add this line
  @Input() width: string = '200px'; // Add this line
  @Input() InputClasses: string | string[] = 'dropdown-toggle';
  @Input() optionsClasses: string | string[] = '';

  @Output() valueSelected: EventEmitter<any> = new EventEmitter();

  value: string = '';
  isDisabled: boolean = false;
  dropdownOpen: boolean = false;
  hasError: boolean = false;
  touched: boolean = false;

  constructor(private elementRef: ElementRef) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isSelected']) {
      this.value = changes['isSelected'].currentValue;
    }
    if (changes['prefillValue']) { // Update this block
      this.value = changes['prefillValue'].currentValue;
    }
    if (changes['width']) { // Add this block
      this.width = changes['width'].currentValue || '200px';
    }
  }

  onSelect(value: string): void {
    this.value = value;
    this.valueSelected.emit(value);
    this.dropdownOpen = false;
    this.validateSelection();
  }

  toggleDropdown(): void {
    this.dropdownOpen = !this.dropdownOpen;
    if (!this.dropdownOpen) {
      this.validateSelection();
    } else {
      this.touched = true;
    }
  }

  validateSelection(): void {
    if (this.required && !this.value && this.touched) {
      this.hasError = true;
    } else {
      this.hasError = false;
    }
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.dropdownOpen = false;
      this.validateSelection();
    }
  }
}
