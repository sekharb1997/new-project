import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router'
import { ReportsComponent } from './reports.component';
import { TeacherReportComponent } from "./teacher-report/teacher-report.component";
import {ClassReportComponent} from "./class-report/class-report.component";
import {AssignmentWiseReportComponent} from "./assignment-wise-report/assignment-wise-report.component"

const routes: Routes = [{
  path: '', component: ReportsComponent,
  children: [
    { path: "", redirectTo: "assignments-wise-reports", pathMatch: "full" },
    { path: "teacher-assignments-reports", component: TeacherReportComponent },
    { path: "class-assignments-reports", component: ClassReportComponent },
    { path: "assignments-wise-reports", component: AssignmentWiseReportComponent }
  ],
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportsRoutingModule { }

export const ReportsComponents = [
  TeacherReportComponent, ClassReportComponent, AssignmentWiseReportComponent,
  ReportsComponent
]
