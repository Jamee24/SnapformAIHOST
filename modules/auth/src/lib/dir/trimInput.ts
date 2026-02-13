import { Directive, HostListener } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[trimInput]',
  standalone: true
})
export class TrimInputDirective {
  constructor(private control: NgControl) {}

  @HostListener('blur')
  onBlur() {
    let value = this.control.value;
    if (typeof value === 'string') {
      // 1. Trim leading/trailing spaces
      // 2. Replace multiple spaces with a single space
      value = value.trim().replace(/\s+/g, ' ');
      this.control.control?.setValue(value);
    }
  }
}
