import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ScreensComponent } from "./screens.component";
import { AuthGuard } from "projects/common/src/public-api";
import { ProBoardComponent } from "../components/pro-board.component";

const routes: Routes = [
    {
        path: "",
        canActivate: [AuthGuard],
        component: ScreensComponent,
        children: [

         
            { path: '', redirectTo: "dashboard", pathMatch: 'full' },
            { path: "scrum-board", component: ProBoardComponent },
            {
                path: "dashboard",
                loadChildren: () => import("./dashboard/dashboard.module").then(m => m.DashboardModule),
            },
            {
                path: "sprints",
                loadChildren: () => import("./sprints/sprints.module").then(m => m.SprintsModule),
            },
            {
                path: "sprint-planning",
                loadChildren: () => import("./sprints-planning/sprints-planning.module").then(m => m.SprintsPlanningModule),
            },
            {
                path: "setting",
                loadChildren: () => import("./setting/setting.module").then((m) => m.SettingModule),
            },
            {
                path: "report",
                loadChildren: () => import("./report/report.module").then((m) => m.ReportModule),
            },
            {
                path: "task",
                loadChildren: () => import("./task/task.module").then((m) => m.TaskModule),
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
];

export const ScreensEntryComponents = [];
