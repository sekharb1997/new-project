import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { EmployeeDashboardComponent } from "./dashboard.component";
import { EmployeeDashboardOverviewComponent } from "./overview/overview.component";
import { EmployeeDashboardLeaveRequestComponent } from "./leave-requests/leave-requests.component";
import { EmployeeDashboardAssignedClassesSubjectsComponent } from "./assigned-classes-subjects/assigned-classes-subjects.component";
import { EmployeeDashboardAttendanceComponent } from "./attendance/attendance.component";
import { EmployeeDashboardTimetableComponent } from "./timetable/timetable.component";
import { EmployeeDashboardLeaveTransactionComponent } from './leave-transaction/list/leave-transaction.component';
import { AddEditEmployeeDashboardLeaveTransactionComponent } from "./leave-transaction/add-edit/add-edit.component";

const routes: Routes = [
    {
        path: "",
        component: EmployeeDashboardComponent,
        children: [
            { path: "", redirectTo: "overview", pathMatch: "full" },
            { path: "overview", component: EmployeeDashboardOverviewComponent },
            { path: "leave-request", component: EmployeeDashboardLeaveRequestComponent },
            { path: "assigned-classes-subjects", component: EmployeeDashboardAssignedClassesSubjectsComponent },
            { path: "attendance", component: EmployeeDashboardAttendanceComponent },
            { path: "timetable", component: EmployeeDashboardTimetableComponent },
            { path: "leave-transaction", component: EmployeeDashboardLeaveTransactionComponent },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class EmployeeDashboardRoutingModule {}

export const EmployeeDashboardRoutingComponents = [
    EmployeeDashboardComponent,
    EmployeeDashboardOverviewComponent,
    EmployeeDashboardLeaveRequestComponent,
    EmployeeDashboardAssignedClassesSubjectsComponent,
    EmployeeDashboardAttendanceComponent,
    EmployeeDashboardTimetableComponent,
    EmployeeDashboardLeaveTransactionComponent
];

export const EmployeeDashboardEntryComponents = [AddEditEmployeeDashboardLeaveTransactionComponent]
