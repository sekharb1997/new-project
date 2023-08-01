import { Pipe, PipeTransform } from '@angular/core';
import { DateUtility } from '../utilities';
import { CommonConstant } from '../constants';

@Pipe({ name: 'serverDisplayDate' })
export class ServerDisplayDatePipe implements PipeTransform {
    transform(date: string) {
        return date ? DateUtility.dateToString(DateUtility.stringToDate(date), CommonConstant.appDateFormat) : '';
    }
}