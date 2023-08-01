import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { EmployeeListComponent } from "./list/list.component";
import { EmployeeComponent } from "./employee.component";
import { EmployeeSearchBoxComponent } from "./search-box/search-box.component";
import { EmployeeAddEditComponent } from "./add-edit/add-edit.component";
import { EmployeeDetailsResolver } from "./employee-details.resolver";
import { EmployeeFilterBoxComponent } from "./filter-box-employee-list/filter-box-employee-list.component";

const routes: Routes = [{
    path: "",
    component: EmployeeComponent,
    children: [{
            path: "",
            redirectTo: "list",
            pathMatch: "full"
        },
        {
            path: "list",
            component: EmployeeListComponent
        },
        {
            path: "dashboard/:id",
            loadChildren: () => import("./dashboard/dashboard.module").then((m) => m.EmployeeDashboardModule),
            resolve: {
                employeeData: EmployeeDetailsResolver,
            },
        },
        {
            path: "add",
            component: EmployeeAddEditComponent
        },
        {
            path: "edit/:id",
            component: EmployeeAddEditComponent
        },
        {
            path: "profile/:id",
            component: EmployeeAddEditComponent
        },
    ],
}, ];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class EmployeeRoutingModule { }

export const EmployeeRoutingComponents = [
    EmployeeComponent,
    EmployeeListComponent,
    EmployeeAddEditComponent,
    EmployeeSearchBoxComponent,
    EmployeeFilterBoxComponent,
];

export const EmployeeEntryComponents = [EmployeeSearchBoxComponent];
