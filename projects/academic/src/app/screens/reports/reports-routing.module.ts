import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ReportsComponent } from './reports.component';
import { TeacherOccupancyComponent } from './teacher-occupancy/teacher-occupancy.component';
import { ProgressreportsComponent } from "./progressreports/progressreports.component";
import { StudentsMarksSummaryComponent } from './students-marks-summary/students-marks-summary.component';

const routes: Routes = [{
    path: '',
    component: ReportsComponent,
    children: [{
            path: "",
            redirectTo: "teacher-occupancy",
            pathMatch: "full"
        },
        {
            path: "teacher-occupancy",
            component: TeacherOccupancyComponent
        },
        {
          path: "progressreport",
          component: ProgressreportsComponent
        },
        {
          path: "studentsmarks",
          component: StudentsMarksSummaryComponent
        },
        {
            path: "**",
            redirectTo: "teacher-occupancy",
        }
    ],
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportsRoutingModule { }

export const ReportsComponents = [
  TeacherOccupancyComponent,
  ReportsComponent,
  StudentsMarksSummaryComponent
]