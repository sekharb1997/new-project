import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportsComponents, ReportsRoutingModule } from './reports-routing.module';
import { SharedModule } from '@admission-shared';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { TripwiseStudentReportComponent } from './tripwise-student/tripwise-student.component';
import { StopwiseStudentReportComponent } from './stopwise-student/stopwise-student.component';
import { StudentFeeDueReportComponent } from './student-fee-due/student-fee-due.component';
import { StopwiseStudentCountReportComponent } from './stopwise-student-count/stopwise-student-count.component';
import { TripwiseScheduleReportComponent } from './tripwise-schedule/tripwise-schedule.component';

@NgModule({
  declarations: [
    ...ReportsComponents,
    TripwiseStudentReportComponent,
    StopwiseStudentReportComponent,
    StudentFeeDueReportComponent,
    StopwiseStudentCountReportComponent,
    TripwiseScheduleReportComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReportsRoutingModule,
    BsDatepickerModule.forRoot(),
  ]
})
export class ReportsModule { }
