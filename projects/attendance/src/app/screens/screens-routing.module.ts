import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ScreensComponent } from "./screens.component";
import { DashboardComponent } from "./dashboard/dashboard.component";
import { AuthGuard } from "projects/common/src/public-api";
import { ListComponent } from './list/list.component';
import { AddEditShiftComponent } from './dashboard/add-edit-shift/add-edit-shift.component';
import { TeacherPopupComponent } from './dashboard/employee-mapping/teacher-popup/teacher-popup.component';
import { StudentPopupComponent } from './dashboard/student-mapping/student-popup/student-popup.component';
import { EmployeeMappingComponent } from './dashboard/employee-mapping/employee-mapping.component';
import { StudentMappingComponent } from './dashboard/student-mapping/student-mapping.component';
import { ShiftDetailComponent } from './dashboard/shift-detail/shift-detail.component';
import { BiometricComponent } from './biometric/biometric.component';
import {BiometricConfigComponent, BiometricUserMappingComponent} from "../layout/setting-sidebar";
import { StudentAttendanceSummaryComponent } from "./student-attendance-summary/student-attendance-summary.component";
import { AutoCalculateAttendanceComponent } from "./auto-calculate-attendance/auto-calculate-attendance.component";

const routes: Routes = [
    {
        path: "",
        canActivate: [AuthGuard],
        component: ScreensComponent,
        children: [
            { path: "", redirectTo: "dashboard", pathMatch: "full" },
            { path: "shift", component: DashboardComponent },
            { path: "dashboard", component: ListComponent },
            { path: "student-attendance-summary", component: StudentAttendanceSummaryComponent },
            { path: "device", component: BiometricComponent },
            { path: "biometric-config", component: BiometricConfigComponent },
            { path: "biometric-user-mapping", component: BiometricUserMappingComponent },
            { path: "reports", loadChildren: () =>
                    import("./report/report.module").then(m => m.ReportModule),
            },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ScreensRoutingModule { }

export const ScreensComponents = [ScreensComponent, DashboardComponent, ListComponent, AddEditShiftComponent, TeacherPopupComponent, StudentPopupComponent, EmployeeMappingComponent, StudentMappingComponent, ShiftDetailComponent, StudentAttendanceSummaryComponent, AutoCalculateAttendanceComponent];

export const ScreensEntryComponents = [];
