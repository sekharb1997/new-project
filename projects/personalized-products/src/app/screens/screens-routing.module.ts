import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ScreensComponent } from "./screens.component";
import { AuthGuard } from "projects/common/src/public-api";
import { StudentVerificationComponent } from "./student-verification/student-verification.component";
import { EditStudentDetails } from "./student-verification/edit-student-details/edit-student-details.component";
import { EditEmployeeDetails } from "./student-verification/edit-employee-details/edit-employee-details.component";


const routes: Routes = [
    {
        path: "",
        canActivate: [AuthGuard],
        component: ScreensComponent,
        children: [
            { path: '', redirectTo: "student-verification", pathMatch: 'full' },
            { path: "student-verification", component: StudentVerificationComponent },            
            {
                path: "order-management",
                loadChildren: () => import("./order-management/order-management.module").then(m => m.OrderManagementModule),
            },
            {
                path: "report",
                loadChildren: () => import("./report/report.module").then((m) => m.ReportModule),
            },
            {
                path: "setting",
                loadChildren: () => import("./setting/setting.module").then((m) => m.SettingModule),
            },
            {
                path: "stationary-orders",
                loadChildren: () => import("./stationary-orders/stationary-orders.module").then(m => m.StationaryOrdersModule),
            },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ScreensRoutingModule { }

export const ScreensComponents = [
    ScreensComponent,
    StudentVerificationComponent,
    EditStudentDetails,
    EditEmployeeDetails
];

export const ScreensEntryComponents = [];
