import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'timediffrence'
})
export class TimeDifferencePipe implements PipeTransform {
  transform(uploadedOn: string): string {
    const uploadedDate = new Date(uploadedOn);
    const currentDate = new Date();
    const timeDifference = currentDate.getTime() - uploadedDate.getTime();
    const daysDifference = Math.floor(timeDifference / (1000 * 60 * 60 * 24));

    if (daysDifference === 0) {
      return 'Today';
    } else if (daysDifference === 1) {
      return 'Yesterday';
    } else {
      return `${daysDifference} days ago`;
    }
  }
}