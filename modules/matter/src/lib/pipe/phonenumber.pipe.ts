import { Pipe, PipeTransform } from '@angular/core';
@Pipe({
    name: 'phoneNumber'
})
export class PhoneNumberPipe implements PipeTransform {
    transform(value: string): string {
        // Check if the value is not empty and has 10 digits
        if (value && value.length === 10) {
            const areaCode = value.slice(0, 3);
            const part1 = value.slice(3, 6);
            const part2 = value.slice(6);
            return `(${areaCode}) ${part1}-${part2}`;
        }
        // If the value doesn't match the expected format, return it as is
        return value;
    }
}
