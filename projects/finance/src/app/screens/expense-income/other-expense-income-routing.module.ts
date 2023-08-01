import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { OtherExpenseIncomeComponent } from "./other-expense-income.component";
import { OtherExpenseIncomeListComponent } from "./other-expense-income/list/list.component";
import { AddEditOtherExpenseIncomeComponent } from "./other-expense-income/add-edit/add-edit.component";

const routes: Routes = [
    {
        path: "",
        component: OtherExpenseIncomeComponent,
        children: [
            { path: "", redirectTo: "list", pathMatch: "full" },
            { path: "list", component: OtherExpenseIncomeListComponent }
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class OtherExpenseIncomeRoutingModule { }

export const OtherExpenseIncomeRoutingComponents = [
    OtherExpenseIncomeComponent,
    OtherExpenseIncomeListComponent
];

export const OtherExpenseIncomeEntryComponents = [AddEditOtherExpenseIncomeComponent];
