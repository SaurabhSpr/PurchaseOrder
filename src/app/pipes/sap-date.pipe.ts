import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'sapDate',
  standalone: true
})
export class SapDatePipe implements PipeTransform {
  transform(sapDate: string): string {
    if (!sapDate || sapDate.length !== 8 || sapDate === '00000000') {
      return 'Date Not Available';
    }

    const year = sapDate.substring(0, 4);
    const month = sapDate.substring(4, 6);
    const day = sapDate.substring(6, 8);

    const date = new Date(Number(year), Number(month) - 1, Number(day));
    
    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }

    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }
}
