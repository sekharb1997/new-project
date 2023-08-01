import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ImportComponent } from "./import.component";
import { BulkUpdateComponent } from './bulkupdate/bulk-update.component';
import { ImportStudentComponent } from './student/student.component';

const routes: Routes = [
    {
        path: "",
        component: ImportComponent,
        children: [
            { path: "", redirectTo: "bulkupdate", pathMatch: "full" },
            { path: "bulkupdate", component: BulkUpdateComponent },
            { path: "student", component: ImportStudentComponent },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ImportRoutingModule { }

export const ImportRoutingComponents = [ImportComponent, BulkUpdateComponent, ImportStudentComponent];

export const ImportEntryComponents = [];
