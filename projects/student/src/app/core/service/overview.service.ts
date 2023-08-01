import { Injectable } from '@angular/core';
import { APIConstant } from '@student-core';
import { BaseService, CommonUtility, DateUtility } from 'projects/common/src/lib';
import { AttendanceStat, FeesStats } from 'projects/model/student-overview';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OverviewService {

  constructor(protected baseService: BaseService) { }

  getStudentAttendanceReports(studentProfileId: number, fromDate: any, toDate: any): Observable<AttendanceStat[]> {
    const params = CommonUtility.convertObjectToParams({
      studentProfileId: studentProfileId,
      fromDate: DateUtility.dateToString(fromDate),
      toDate: DateUtility.dateToString(toDate),
    });
    return this.baseService.get<AttendanceStat[]>(`${APIConstant.stats}?${params}`);
  }

  getFeeStates(studentProfileId: number): Observable<FeesStats> {
    const params = CommonUtility.convertObjectToParams({
      studentProfileId: studentProfileId
    });
    return this.baseService.get<FeesStats>(`${APIConstant.feesStat}?${params}`);
  }

  getAttendanceByDateRange(studentProfileId: number, fromDate: any, toDate: any): Observable<any> {
    const query = CommonUtility.convertObjectToParams({
      studentProfileId: studentProfileId,
      fromDate: DateUtility.dateToString(fromDate),
      toDate: DateUtility.dateToString(toDate),
    });
    return this.baseService.get(`${APIConstant.attendance}?${query}`);
  }
}
