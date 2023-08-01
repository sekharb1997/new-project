import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { StudentDashboardComponent } from "./dashboard.component";

const routes: Routes = [
    {
        path: "",
        component: StudentDashboardComponent
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class StudentDashboardRoutingModule { }

export const StudentDashboardRoutingComponents = [
    StudentDashboardComponent
];


export const StudentDashboardEntryComponents = []