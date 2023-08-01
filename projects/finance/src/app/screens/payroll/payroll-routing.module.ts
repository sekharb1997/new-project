import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { PayrollComponent } from './payroll.component';
import { SalarySearchBoxComponent } from "./search-box/search-box.component";
import { EmployeeSalaryListComponent } from "./list/list.component";
import { PayrollDetailsResolver } from "./payroll-details.resolver";
import { EmployeeSalaryFilterBoxComponent } from "./filter-box-employee-salary-list/filter-box-employee-salary-list.component";

const routes: Routes = [
    {
        path: "",
        component: PayrollComponent,
        children: [
            { path: "", redirectTo: "list", pathMatch: "full" },
            {
                path: "list",
                component: EmployeeSalaryListComponent
            },
            {
                path: "salary/:id",
                loadChildren: () => import("./salary/salary.module").then((m) => m.SalaryDashboardModule),
                resolve: {
                    employeeData: PayrollDetailsResolver,
                },
            },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class PayrollRoutingModule { }

export const PayrollRoutingComponents = [
    PayrollComponent,
    EmployeeSalaryListComponent,
    SalarySearchBoxComponent
];

export const PayrollEntryComponents = [SalarySearchBoxComponent, EmployeeSalaryFilterBoxComponent];
