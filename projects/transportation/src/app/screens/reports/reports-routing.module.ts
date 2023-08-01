import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ReportsComponent } from './reports.component';
import { StopwiseStudentCountReportComponent } from './stopwise-student-count/stopwise-student-count.component';
import { StopwiseStudentReportComponent } from './stopwise-student/stopwise-student.component';
import { StudentFeeDueReportComponent } from './student-fee-due/student-fee-due.component';
import { TripwiseStudentReportComponent } from './tripwise-student/tripwise-student.component';
import { TripwiseScheduleReportComponent } from './tripwise-schedule/tripwise-schedule.component';

const routes: Routes = [{
    path: '',
    component: ReportsComponent,
    children: [{
            path: "",
            redirectTo: "tripwise-student",
            pathMatch: "full"
        },
        {
            path: "tripwise-student",
            component: TripwiseStudentReportComponent
        },
        {
          path: "stopwise-student",
          component: StopwiseStudentReportComponent
        },
        {
          path: "fee-due",
          component: StudentFeeDueReportComponent
        },
        {
          path: "student-count",
          component: StopwiseStudentCountReportComponent
        },
        {
          path: "tripwise-schedule",
          component: TripwiseScheduleReportComponent
        },
        {
            path: "**",
            redirectTo: "tripwise-student",
        }
    ],
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportsRoutingModule { }

export const ReportsComponents = [
  TripwiseStudentReportComponent,
  StopwiseStudentReportComponent,
  StudentFeeDueReportComponent,
  TripwiseScheduleReportComponent,
  ReportsComponent,
]