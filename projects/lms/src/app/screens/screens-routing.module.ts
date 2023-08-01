import { Routes, RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { ScreensComponent } from './screens.component';
import {AuthGuard, CommonConstant} from 'projects/common/src/public-api';
import {ChapterTopicsComponent} from "./setting/chapter-topics/chapter-topics.component";


const routes: Routes = [
    {
        path: "",
        canActivate: [AuthGuard],
        component: ScreensComponent,
        children: [
            { path: "", redirectTo: getDynamicRoute(), pathMatch: "full" },
            {
                path: "assignment",
                loadChildren: () => import("./assignment/assignment.module").then(m => m.AssignmentModule),
            },
            {
                path: "student-assignment",
                loadChildren: () => import("./student-assignment/student-assignment.module").then(m => m.StudentAssignmentModule),
            },

            { path: "chapter-topic", component: ChapterTopicsComponent },
            {
                path: "reports",
                loadChildren: () => import("./reports/reports.module").then(m => m.ReportsModule),
            },
            {
                path: "setting",
                loadChildren: () => import("./setting/setting.module").then((m) => m.SettingModule),
            },
        ],
    },
];

function getDynamicRoute() {
    if (window.sessionStorage.getItem(CommonConstant.appName) === 'SmartParent') {
        return 'student-assignment';
    }  else {
        return 'assignment';
    }
}


@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ScreensRoutingModule { }

export const ScreensComponents = [ScreensComponent];

export const ScreensEntryComponents = [];
