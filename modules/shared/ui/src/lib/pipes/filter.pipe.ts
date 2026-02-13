import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'filter',
  standalone: true,
})
export class FilterPipe implements PipeTransform {

  transform(items: any[], searchText: string, keys: string[]): any[] {
    if (!items || !searchText) return items || [];
    const lowerCaseSearchText = searchText.toLowerCase();
    return items.filter(item => {
      return keys.some(key => {
        const keysArray = key.split('.');
        let value = item;
        for (const k of keysArray) {
          value = value ? value[k] : null;
        }
        return value && value.toString().toLowerCase().includes(lowerCaseSearchText);
      });
    });
  }
}