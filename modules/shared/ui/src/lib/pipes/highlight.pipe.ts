import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

/**
 * HighlightPipe
 * Highlights search text within a string by wrapping matches in a span with highlight class
 */
@Pipe({
  name: 'highlight',
  standalone: true
})
export class HighlightPipe implements PipeTransform {
  constructor(private readonly sanitizer: DomSanitizer) {}

  transform(value: any, searchText: string): SafeHtml {
    if (!searchText || !value) {
      return value;
    }

    const valueStr = String(value);
    const searchStr = String(searchText);

    // Case-insensitive search
    const regex = new RegExp(`(${this.escapeRegex(searchStr)})`, 'gi');
    const highlightedText = valueStr.replace(regex, '<mark class="highlight">$1</mark>');

    return this.sanitizer.bypassSecurityTrustHtml(highlightedText);
  }

  private escapeRegex(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
