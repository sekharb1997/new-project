import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { StudentComponent } from './student.component';
import { StudentListComponent } from './list/list.component';
import { StudentSearchBoxComponent } from './search-box/search-box.component';
import { StudentDetailsResolver } from './student-details.resolver';
import { StudentProfileComponent } from './add-edit/add-edit.component';
import {StudentFeeComponent} from './fee/fee.component';

const routes: Routes = [
    {
        path: "",
        component: StudentComponent,
        children: [
            { path: "", redirectTo: "dashboard" + '/' + `${ window.sessionStorage.getItem('studentProfileId')}`, pathMatch: "full" },
            { path: "list", component: StudentListComponent },
            { path: "fee", component: StudentFeeComponent },
            {
                path: "dashboard/:id",
                loadChildren: () => import("./dashboard/dashboard.module").then((m) => m.StudentDashboardModule),
                resolve: {
                    studentData: StudentDetailsResolver,
                },
            },
            { path: "add", component: StudentProfileComponent },
            { path: "edit/:id", component: StudentProfileComponent },
            { path: "profile/:id", component: StudentProfileComponent },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class StudentRoutingModule { }

export const StudentRoutingComponents = [
    StudentComponent,
    StudentListComponent,
    StudentSearchBoxComponent,
    StudentProfileComponent
];

export const StudentEntryComponents = [StudentSearchBoxComponent];
