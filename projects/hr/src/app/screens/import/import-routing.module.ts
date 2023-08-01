import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ImportComponent } from "./import.component";
import { BulkUpdateComponent } from './bulkupdate/bulk-update.component';
import { EmployeeComponent } from './employee/employee.component';

const routes: Routes = [
    {
        path: "",
        component: ImportComponent,
        children: [
            { path: "", redirectTo: "bulkupdate", pathMatch: "full" },
            { path: "bulkupdate", component: BulkUpdateComponent },
            { path: "employee", component: EmployeeComponent },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ImportRoutingModule { }

export const ImportRoutingComponents = [ImportComponent, BulkUpdateComponent, EmployeeComponent];

export const ImportEntryComponents = [];
