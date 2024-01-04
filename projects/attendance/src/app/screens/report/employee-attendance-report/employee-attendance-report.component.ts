import { Component, OnInit } from '@angular/core';
import { AttendanceService } from '@attendance-core';
import { AttendanceReport, AttendanceReportRequest } from 'models';
import * as moment from 'moment';
import { NgxSpinnerService } from 'ngx-spinner';
import { ExcelExportService } from 'projects/common/src/lib';
import { MessageService } from 'projects/common/src/lib/service/message.service';
import { ProfileType } from 'projects/model/enum/ProfileType';
import _ from 'lodash';

@Component({
  selector: 'app-employee-attendance-report',
  templateUrl: './employee-attendance-report.component.html',
  styleUrls: ['./employee-attendance-report.component.scss']
})
export class EmployeeAttendanceReportComponent implements OnInit {

  attendanceReport: AttendanceReport[] = [];
  updatedAttendanceReport = [];
  dayList: Array<string> = [];
  shiftList: Array<string> = [];
  showNote = true;

  constructor(
    private attendanceService: AttendanceService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private exportService: ExcelExportService
  ) { }

  ngOnInit(): void {
  }

  filter(filterValues: any) {
    const request: AttendanceReportRequest = {
      profileType: ProfileType.Employee,
      fromDate: moment(filterValues?.dateRange?.[0]).format('YYYY-MM-DD'),
      toDate: moment(filterValues?.dateRange?.[1]).format('YYYY-MM-DD'),
      department: filterValues.department
    };
    this.getEmployeesAttendance(request);
  }

  download = () => this.exportService.exportAsExcelFileUsingTableDOM('employeeAttendanceTable', "Employee Attendance Report", true);

  private getEmployeesAttendance(request: AttendanceReportRequest) {
    this.reset();
    this.spinner.show();
    this.attendanceService.getAttendanceReportByDateRange(request).subscribe(
      (result: AttendanceReport[]) => {
        this.attendanceReport = result;
        const dayList = [];
        const shiftList = [];
        if (this.attendanceReport?.length) {
          for (let index = 0; index < this.attendanceReport?.length; index++) {
            const employee: any = this.attendanceReport[index];
            employee.dayAttendanceObj = {};
            for (let innerIndex = 0; innerIndex < this.attendanceReport[index]?.dayAttendanceList?.length; innerIndex++) {
              dayList.push(this.attendanceReport[index]?.dayAttendanceList[innerIndex]?.date);
              employee.dayAttendanceObj[this.attendanceReport[index]?.dayAttendanceList[innerIndex]?.date] = this.attendanceReport[index]?.dayAttendanceList[innerIndex];
              if (employee.dayAttendanceObj[this.attendanceReport[index]?.dayAttendanceList[innerIndex]?.date]) {
                employee.dayAttendanceObj[this.attendanceReport[index]?.dayAttendanceList[innerIndex]?.date].shiftwiseList = {};
                for (let shiftIndex = 0; shiftIndex < this.attendanceReport[index]?.dayAttendanceList[innerIndex]?.shiftwiseAttendanceList?.length; shiftIndex++) {
                  shiftList.push(this.attendanceReport[index]?.dayAttendanceList[innerIndex]?.shiftwiseAttendanceList[shiftIndex]?.shiftName);
                  employee.dayAttendanceObj[this.attendanceReport[index]?.dayAttendanceList[innerIndex]?.date].shiftwiseList[this.attendanceReport[index]?.dayAttendanceList[innerIndex]?.shiftwiseAttendanceList[shiftIndex]?.shiftName] = this.attendanceReport[index]?.dayAttendanceList[innerIndex]?.shiftwiseAttendanceList[shiftIndex];
                }
              }
            }
            this.updatedAttendanceReport.push(employee);
          }
        }
        const uniqueDates = _.uniq(dayList);
        this.dayList = _.sortBy(uniqueDates);
        this.shiftList = _.uniq(shiftList);
        this.spinner.hide();
      },
      (error) => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      }
    );
  }

  private reset() {
    this.attendanceReport = [];
    this.updatedAttendanceReport = [];
    this.dayList = [];
    this.shiftList = [];
  }

}
