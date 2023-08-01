import { Pipe, PipeTransform } from '@angular/core';
import { DateUtility } from '../utilities';
import { CommonConstant } from '../constants';

@Pipe({ name: 'displayTime' })
export class DisplayTimePipe implements PipeTransform {
    transform(time: string) {
        return time ? DateUtility.dateToString(DateUtility.stringToDate(time, CommonConstant.serverTimeFormat), CommonConstant.appTimeFormat) : '';
    }
}