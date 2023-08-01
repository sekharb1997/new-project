import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { GeneratePayrollComponent } from './generate-payroll/generate-payroll.component';
import { PayrollMonthComponent } from './payroll-month/payroll-month.component';
import { GenerateComponent } from './generate.component';
import { RecordSalaryPaymentComponent } from "./record-salary-payment/record-salary-payment.component";

const routes: Routes = [
    {
        path: "",
        component: GenerateComponent,
        children: [
            { path: "", redirectTo: "generate-payroll", pathMatch: "full" },
            { path: "generate-payroll", component: GeneratePayrollComponent },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class GenerateRoutingModule {}

export const GenerateRoutingComponents = [GenerateComponent, GeneratePayrollComponent];

export const GenerateEntryComponents = [PayrollMonthComponent, RecordSalaryPaymentComponent];
