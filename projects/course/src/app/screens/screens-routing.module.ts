import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ScreensComponent } from "./screens.component";
import { AuthGuard } from "projects/common/src/public-api";
import { CourseComponent } from "./course/course.component";
import { CourseCreationComponent } from "./course/course-creation/course-creation.component";
import { AddCourseDetailComponent } from "./course/configure-course/add-course-detail.component";

const routes: Routes = [
    {
        path: "",
        canActivate: [AuthGuard],
        component: ScreensComponent,
        children: [
            { path: "course", component: CourseComponent },
            {
                path: "setting",
                loadChildren: () => import("./setting/setting.module").then((m) => m.SettingModule),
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
    CourseComponent
];

export const ScreensEntryComponents = [CourseCreationComponent, AddCourseDetailComponent];
