import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { EmployeeDashboardComponent } from "./dashboard.component";
import { EmployeeDashboardAssignedClassesSubjectsComponent } from "./components/assigned-classes-subjects/assigned-classes-subjects.component";
import { EmployeeDashboardAttendanceComponent } from "./components/attendance/attendance.component";
import { EmployeeDashboardLeaveRequestComponent } from "./components/leave-requests/leave-requests.component";
import { AddEditEmployeeDashboardLeaveTransactionComponent } from "./components/leave-transaction/add-edit/add-edit.component";
import { EmployeeDashboardLeaveTransactionComponent } from "./components/leave-transaction/list/leave-transaction.component";
import { EmployeeDashboardOverviewComponent } from "./components/overview/overview.component";
import { EmployeeDashboardTimetableComponent } from "./components/timetable/timetable.component";
import { EmployeeAddEditComponent } from "../../shared/components/add-edit/add-edit.component";
import { PayrollDetailsResolver } from "./resolvers/payroll-details.resolver";
import { SalarySetupListComponent } from "./components/salary/salary-setup/list/list.component";
import { EmployeeSalaryListComponent } from "./components/salary/list/list.component";
import { EmployeeSalaryFilterBoxComponent } from "./components/salary/filter-box-employee-salary-list/filter-box-employee-salary-list.component";
import { SalarySearchBoxComponent } from "./components/salary/search-box/search-box.component";

const routes: Routes = [{
    path: '',
    component: EmployeeDashboardComponent,
    children: [{
        path: "edit",
        component: EmployeeAddEditComponent
    }, {
        path: "overview",
        component: EmployeeDashboardOverviewComponent
    },
    {
        path: "leaverequest",
        component: EmployeeDashboardLeaveRequestComponent
    },
    {
        path: "assignedclassessubjects",
        component: EmployeeDashboardAssignedClassesSubjectsComponent
    },
    {
        path: "attendance",
        component: EmployeeDashboardAttendanceComponent
    },
    {
        path: "timetable",
        component: EmployeeDashboardTimetableComponent
    },
    {
        path: "leavetransaction",
        component: EmployeeDashboardLeaveTransactionComponent
    },
    // {
    //     path: "finance/list",
    //     component: EmployeeSalaryListComponent
    // },
    {
        path: "finance/salary/:id",
        loadChildren: () => import("./components/salary/salary.module").then((m) => m.SalaryDashboardModule),
        resolve: {
            employeeData: PayrollDetailsResolver,
        },
    },
    {
        path: "",
        redirectTo: "overview",
        pathMatch: "full"
    }],
}, {
    path: '',
    redirectTo: 'profile/overview',
    pathMatch: 'full'
}];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class EmployeeDashboardRoutingModule { }

export const EmployeeDashboardRoutingComponents = [
    EmployeeDashboardComponent,
    EmployeeDashboardOverviewComponent,
    EmployeeDashboardLeaveRequestComponent,
    EmployeeDashboardAssignedClassesSubjectsComponent,
    EmployeeDashboardAttendanceComponent,
    EmployeeDashboardTimetableComponent,
    EmployeeDashboardLeaveTransactionComponent,
    EmployeeSalaryListComponent,
    SalarySearchBoxComponent
];

export const EmployeeDashboardEntryComponents = [
    AddEditEmployeeDashboardLeaveTransactionComponent,
    EmployeeSalaryFilterBoxComponent,
    SalarySearchBoxComponent
]
