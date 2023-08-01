import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { StudentDashboardComponent } from "./dashboard.component";
import { StudentDashboardOverviewComponent } from "./overview/overview.component";
import { ContactDetailsComponent } from "./contact-details/contact-details.component";
import { StudentFeedbackComponent } from "./feedback/feedback.component";
import { StudentMarksComponent } from "./marks/marks.component";
import { StudentAttendanceComponent } from './attendance/attendance.component';
import { AddEditFeedbackPopupComponent } from './feedback/add-edit-popup/add-edit-popup.component';
import {AssignmentComponent} from "./assignment/assignment.component";

const routes: Routes = [
    {
        path: "",
        component: StudentDashboardComponent,
        children: [
            { path: "", redirectTo: "overview", pathMatch: "full" },
            { path: "attendance", component: StudentAttendanceComponent },
            { path: "overview", component: StudentDashboardOverviewComponent },
            { path: "attendance", component: StudentDashboardOverviewComponent },
            { path: "contact-details", component: ContactDetailsComponent },
            { path: "feedback", component: StudentFeedbackComponent },
            { path: "marks", component: StudentMarksComponent },
            { path: "assignments", component: AssignmentComponent }
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class StudentDashboardRoutingModule { }

export const StudentDashboardRoutingComponents = [
    StudentDashboardComponent,
    StudentDashboardOverviewComponent,
    StudentAttendanceComponent,
    ContactDetailsComponent,
    StudentFeedbackComponent,
    StudentMarksComponent,
];


export const StudentDashboardEntryComponents = [
    AddEditFeedbackPopupComponent
]
