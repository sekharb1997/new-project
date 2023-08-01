import { Component, OnInit } from '@angular/core';
import { AttendanceService } from '@attendance-core';
import { AttendanceReport, AttendanceReportRequest } from 'models';
import * as moment from 'moment';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService, ExcelExportService } from 'projects/common/src/public-api';
import { ProfileType } from 'projects/model/enum/ProfileType';

@Component({
  selector: 'app-student-attendance-report',
  templateUrl: './student-attendance-report.component.html',
  styleUrls: ['./student-attendance-report.component.scss']
})
export class StudentAttendanceReportComponent implements OnInit {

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
      profileType: ProfileType.Student,
      fromDate: moment(filterValues?.dateRange?.[0]).format('YYYY-MM-DD'),
      toDate: moment(filterValues?.dateRange?.[1]).format('YYYY-MM-DD'),
      classroomId: filterValues.classroomId
    };
    this.getStudentsAttendance(request);
  }

  download = () => this.exportService.exportAsExcelFileUsingTableDOM('studentAttendanceTable', "Student Attendance Report", true);

  private getStudentsAttendance(request: AttendanceReportRequest) {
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
