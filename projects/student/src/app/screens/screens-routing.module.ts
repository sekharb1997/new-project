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
            { path: "", redirectTo: "student", pathMatch: "full" },
            {
                path: "student",
                loadChildren: () => import("./student/student.module").then(m => m.StudentModule),
            },
            {
                path: "reports",
                loadChildren: () => import("./report/report.module").then(m => m.ReportModule),
            },
            {
                path: "import",
                loadChildren: () => import("./import/import.module").then(m => m.ImportModule),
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
