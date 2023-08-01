import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { StudentDocumentComponent } from './student-document.component';
import { StudentDocumentListComponent } from './list/list.component';
import { StudentDocumentSearchBoxComponent } from './search-box/search-box.component';
import { StudentDocumentDetailsResolver } from './student-document-details.resolver';
import { TemplateVariableComponent } from "./dashboard/template-variable/template-variable.component";

const routes: Routes = [
    {
        path: "",
        component: StudentDocumentComponent,
        children: [
            { path: "", redirectTo: "list", pathMatch: "full" },
            { path: "list", component: StudentDocumentListComponent },
            {
                path: "dashboard/:id",
                loadChildren: () => import("./dashboard/dashboard.module").then((m) => m.StudentDashboardModule),
                resolve: {
                    studentData: StudentDocumentDetailsResolver,
                },
            },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class StudentDocumentRoutingModule { }

export const StudentDocumentRoutingComponents = [
    StudentDocumentComponent,
    StudentDocumentListComponent,
    StudentDocumentSearchBoxComponent
];

export const StudentDocumentEntryComponents = [StudentDocumentSearchBoxComponent, TemplateVariableComponent];
