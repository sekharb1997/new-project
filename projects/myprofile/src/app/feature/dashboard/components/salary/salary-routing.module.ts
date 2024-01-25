import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { SalaryComponent } from "./salary.component";
import { SalarySetupListComponent } from "./salary-setup/list/list.component";
import { SalaryStatementComponent } from "./salary-statement/list/list.component";
import { AddEditSalarySetupComponent } from "./salary-setup/add-edit/add-edit.component";
import { AddEditSalaryStatementComponent } from "./salary-statement/add-edit/add-edit.component";
import { BankAccountComponent } from "./bank-account/bank-account.component";
import { PaymentHisotryComponent } from "./payment-history/list/list.component";
import { AddEditPaymentHistoryComponent } from "./payment-history/add-edit/add-edit.component";

const routes: Routes = [
    {
        path: "",
        component: SalaryComponent,
        children: [
            { path: "", redirectTo: "setup", pathMatch: "full" },
            { path: "setup", component: SalarySetupListComponent },
            { path: "statement", component: SalaryStatementComponent },
            { path: "bank-account", component: BankAccountComponent },
            { path: "payment-history", component: PaymentHisotryComponent }
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class SalaryDashboardRoutingModule { }

export const SalaryDashboardRoutingComponents = [
    SalaryComponent,
    SalarySetupListComponent,
    SalaryStatementComponent,
    BankAccountComponent,
    PaymentHisotryComponent
];

export const SalaryDashboardEntryComponents = [
    AddEditSalarySetupComponent, AddEditSalaryStatementComponent, AddEditPaymentHistoryComponent
];
