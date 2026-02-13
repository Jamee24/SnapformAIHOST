import { Injectable } from '@angular/core';

/**
 * DateUtilsService provides utility methods for handling dates without timezone dependencies.
 * This service is designed to work with dates in a timezone-independent manner,
 * which is particularly useful for storing and displaying dates consistently
 * across different timezones.
 */
@Injectable({
  providedIn: 'root'
})
export class DateUtilsService {

  /**
   * Parses a date value and returns a Date object without timezone dependencies.
   * Handles both Date objects and string values in YYYY-MM-DD format.
   * 
   * @param dateValue - The date value to parse (Date object or YYYY-MM-DD string)
   * @returns Date object or null if parsing fails
   */
  parseTimezoneIndependentDate(dateValue: any): Date | null {
    if (!dateValue) return null;

    // If it's already a Date object, convert it to timezone-independent format
    if (dateValue instanceof Date) {
      const year = dateValue.getFullYear();
      const month = dateValue.getMonth();
      const day = dateValue.getDate();
      return new Date(year, month, day);
    }

    // If it's a string in YYYY-MM-DD format
    if (typeof dateValue === 'string') {
      const parts = dateValue.split('-');
      if (parts.length === 3) {
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed
        const day = parseInt(parts[2], 10);
        return new Date(year, month, day);
      }
    }

    return null;
  }

  /**
   * Formats a Date object or date string to a timezone-independent string in YYYY-MM-DD format.
   * This method ensures consistent date formatting regardless of the user's timezone.
   * 
   * @param date - The Date object or string to format
   * @returns String in YYYY-MM-DD format or empty string if date is null/undefined
   */
  formatDateForStorage(date: any): string {
    if (!date) return '';

    // If it's already a string in YYYY-MM-DD format, return it as-is
    if (typeof date === 'string') {
      // Validate if it's already in the correct format
      const datePattern = /^\d{4}-\d{2}-\d{2}$/;
      if (datePattern.test(date)) {
        return date;
      }
      // If it's a string but not in the expected format, try to parse it
      const parsedDate = this.parseTimezoneIndependentDate(date);
      if (parsedDate) {
        const year = parsedDate.getFullYear();
        const month = String(parsedDate.getMonth() + 1).padStart(2, '0');
        const day = String(parsedDate.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      }
      return '';
    }

    // Handle Date object
    if (date instanceof Date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }

    return '';
  }
  
}