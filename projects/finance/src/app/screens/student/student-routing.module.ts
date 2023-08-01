import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { StudentComponent } from './student.component';
import { StudentListComponent } from './list/list.component';
import { StudentSearchBoxComponent } from './search-box/search-box.component';
import { StudentDetailsResolver } from './student-details.resolver';

const routes: Routes = [
    {
        path: "",
        component: StudentComponent,
        children: [
            { path: "", redirectTo: "list", pathMatch: "full" },
            { path: "list", component: StudentListComponent },
            {
                path: "student-fee/:id",
                loadChildren: () => import("./student-fee/student-fee.module").then((m) => m.StudentFeeModule),
                resolve: {
                    studentData: StudentDetailsResolver,
                },
            }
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
    StudentSearchBoxComponent
];

export const StudentEntryComponents = [StudentSearchBoxComponent];
