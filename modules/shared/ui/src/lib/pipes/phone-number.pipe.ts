import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'phoneNumber',
  standalone: true
})
export class PhoneNumberPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) {
      return '';
    }

    // Remove all non-numeric characters
    const cleaned = value.replace(/\D/g, '');

    // Check if we have a valid 10-digit number
    if (cleaned.length === 10) {
      const area = cleaned.substring(0, 3);
      const prefix = cleaned.substring(3, 6);
      const suffix = cleaned.substring(6, 10);
      return `(${area}) ${prefix}-${suffix}`;
    }

    // For 11-digit numbers starting with 1 (US country code)
    if (cleaned.length === 11 && cleaned.charAt(0) === '1') {
      const area = cleaned.substring(1, 4);
      const prefix = cleaned.substring(4, 7);
      const suffix = cleaned.substring(7, 11);
      return `(${area}) ${prefix}-${suffix}`;
    }

    // Return original value if it doesn't match expected format
    return value;
  }
}
