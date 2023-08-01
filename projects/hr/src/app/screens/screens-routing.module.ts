import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ScreensComponent } from "./screens.component";
import { AuthGuard } from "projects/common/src/public-api";

const routes: Routes = [
    {
        path: "",
        canActivate: [AuthGuard],
        component: ScreensComponent,
        children: [
            { path: "", redirectTo: "employee", pathMatch: "full" },
            {
                path: "employee",
                loadChildren: () => import("./employee/employee.module").then((m) => m.EmployeeModule),
            },
            {
                path: "leave",
                loadChildren: () => import("./leave/leave.module").then((m) => m.LeaveModule),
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
                path: "import",
                loadChildren: () => import("./import/import.module").then((m) => m.ImportModule),
            },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ScreensRoutingModule { }

export const ScreensComponents = [ScreensComponent];

export const ScreensEntryComponents = [];
