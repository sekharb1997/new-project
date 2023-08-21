
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'searchName'
})
export class SearchNamePipe implements PipeTransform {
  transform(data: any[], searchTerm: string): any[] {
    if (!data || !searchTerm) {
      return data;
    }

    searchTerm = searchTerm.toLowerCase();

    return data.filter(item => {
      if (item.issues) {
        item.issues = item.issues.filter(issue => issue.title.toLowerCase().includes(searchTerm));
        return item.issues.length > 0;
      }
      return data;
    });
  }
}
