import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'address',
  standalone: true
})
export class AddressPipe implements PipeTransform {
  transform(address: any): string {
    if (!address) {
      return 'N/A';
    }
    
    const { streetAddress, streetAddress1, city, county, state, zipCode } = address;
    const street = (streetAddress || streetAddress1)?.trim();
    const cityTrimmed = city?.trim();
    const countyTrimmed = county?.trim();
    const formattedStateZip = [state?.trim(), zipCode?.trim()].filter((p) => p).join(' ');
    const parts = [street, cityTrimmed, formattedStateZip, countyTrimmed].filter((part) => part && part !== "");
    
    return parts.length > 0 ? parts.join(", ") : 'N/A';
  }
}
