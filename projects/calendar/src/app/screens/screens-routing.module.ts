import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ScreensComponent } from "./screens.component";
import { AuthGuard } from "projects/common/src/public-api";
import { ListComponent } from './list/list.component';
import { AddEditCalendarEventComponent } from "./add-edit/add-edit.component";
import { ExamScheduleComponent } from "./exam-schedule/exam-schedule.component";
import { AddEditWeekOffComponent } from "./add-edit-week-off/add-edit-week-off.component";
import { ImportHolidayComponent } from "./import-holiday/import-holiday.component";
import { TeacherPopupComponent } from "projects/attendance/src/app/screens/dashboard/employee-mapping/teacher-popup/teacher-popup.component";

const routes: Routes = [
    {
        path: "",
        canActivate: [AuthGuard],
        component: ScreensComponent,
        children: [
            { path: "dashboard", component: ListComponent },
            { path: "", redirectTo: "dashboard", pathMatch: "full" }
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ScreensRoutingModule { }

export const ScreensComponents = [ScreensComponent, ListComponent];

export const ScreensEntryComponents = [AddEditCalendarEventComponent, ExamScheduleComponent, AddEditWeekOffComponent, ImportHolidayComponent, TeacherPopupComponent];
