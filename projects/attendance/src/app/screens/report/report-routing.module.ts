import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { BiometricPunchReportComponent } from './biometric-punch-report/biometric-punch-report.component';
import { EmployeeAttendanceReportComponent } from './employee-attendance-report/employee-attendance-report.component';

import { ReportComponent } from './report.component';
import { StudentAttendanceReportComponent } from './student-attendance-report/student-attendance-report.component';

const routes: Routes = [
{
  path: '', component: ReportComponent,
  children: [
    { path: "", redirectTo: "student", pathMatch: "full" },
    { path: "student", component: StudentAttendanceReportComponent },
    { path: "employee", component: EmployeeAttendanceReportComponent },
    { path: "biometric-punch", component: BiometricPunchReportComponent },
  ],
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportRoutingModule { }

export const ReportRoutingComponents = [
  ReportComponent
];

export const ReportEntryComponents = [];
