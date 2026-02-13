import { CurrencyPipe } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'formatter',
})
export class FormatterPipe implements PipeTransform {
  constructor(private currencyPipe: CurrencyPipe) { }

  transform(value: any): any {
    return this.currencyPipe.transform(value, 'USD', '', '1.0-2', 'en-US') || ''
  }
}
