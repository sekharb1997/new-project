import { Component, OnInit } from '@angular/core';
import { AttendanceService } from '@attendance-core';
import { AttendanceReport, AttendanceReportRequest } from 'models';
import * as moment from 'moment';
import { NgxSpinnerService } from 'ngx-spinner';
import { ExcelExportService } from 'projects/common/src/lib';
import { MessageService } from 'projects/common/src/lib/service/message.service';
import { ProfileType } from 'projects/model/enum/ProfileType';

@Component({
  selector: 'app-employee-attendance-report',
  templateUrl: './employee-attendance-report.component.html',
  styleUrls: ['./employee-attendance-report.component.scss']
})
export class EmployeeAttendanceReportComponent implements OnInit {

  attendanceReport: AttendanceReport[] = [];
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
    this.spinner.show();
    this.attendanceService.getAttendanceReportByDateRange(request).subscribe(
      (result: AttendanceReport[]) => {
        this.attendanceReport = result;
        this.spinner.hide();
      },
      (error) => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      }
    );
  }

}
