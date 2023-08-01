import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReportEntryComponents, ReportRoutingModule } from './report-routing.module';
import { ReportComponent } from './report.component';
import { SharedModule } from '@attendance-shared';
import { StudentAttendanceReportComponent } from './student-attendance-report/student-attendance-report.component';
import { EmployeeAttendanceReportComponent } from './employee-attendance-report/employee-attendance-report.component';
import { ReportFilterComponent } from './report-filter/report-filter.component';
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { BiometricPunchReportComponent } from './biometric-punch-report/biometric-punch-report.component';
import { TreeviewModule } from 'ngx-treeview';


@NgModule({
  declarations: [ReportComponent, StudentAttendanceReportComponent, EmployeeAttendanceReportComponent, ReportFilterComponent, BiometricPunchReportComponent],
  imports: [
    CommonModule,
    SharedModule,
    TreeviewModule.forRoot(),
    ReportRoutingModule,
    BsDatepickerModule.forRoot()
  ],
  entryComponents: [...ReportEntryComponents],
})
export class ReportModule { }
