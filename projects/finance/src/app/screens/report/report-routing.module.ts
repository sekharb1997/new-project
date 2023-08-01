import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ReportComponent } from "./report.component";
import { ViewPayrollComponent } from './view-payroll/view-payroll.component';
import { StudentFeeSummaryComponent } from './student-fee-summary/student-fee-summary.component';
import { SalaryPaymentReportComponent } from './salary-payment/salary-payment.component';
import { StudentFeeDueComponent } from "./student-fee-due/student-fee-due.component";
import { BankStatementReportComponent } from "./bank-statement/bank-statement.component";
import { PurchasePaymentReportComponent } from "./purchase-payment/purchase-payment.component";
import { FeePaymentStatusListComponent } from "./fee-payment-status/fee-payment-status.component";
import { FeeCollectionsByCashierComponent } from "./fee-collections-by-cashier/fee-collections-by-cashier.component";
import { ConcessionReportComponent } from "./concession-report/concession-report.component";
import { FeeheadwisecollectionComponent } from "./feeheadwisecollection/feeheadwisecollection.component";
import { FeeCollectionSummaryReportComponent } from "./fee-collection-summary/fee-collection-summary.component";

const routes: Routes = [
    {
        path: "",
        component: ReportComponent,
        children: [
            { path: "", redirectTo: "view-payroll", pathMatch: "full" },
            { path: "view-payroll", component: ViewPayrollComponent },
            { path: "student-fee-summary", component: StudentFeeSummaryComponent },
            { path: "salary-payment", component: SalaryPaymentReportComponent },
            { path: "student-fee-due", component: StudentFeeDueComponent },
            { path: "bank-statement", component: BankStatementReportComponent },
            { path: "purchase-payment", component: PurchasePaymentReportComponent },
            { path: "fee-payment-status", component: FeePaymentStatusListComponent },
            { path: "fee-collections-by-casier", component: FeeCollectionsByCashierComponent },
            { path: "concession-report", component: ConcessionReportComponent },
            { path: "feeheadwisecollection", component: FeeheadwisecollectionComponent },
            { path: "fee-collection-summary", component: FeeCollectionSummaryReportComponent }
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ReportRoutingModule { }

export const ReportRoutingComponents = [
    ReportComponent, ViewPayrollComponent, StudentFeeSummaryComponent,
    SalaryPaymentReportComponent, StudentFeeDueComponent, BankStatementReportComponent,
    PurchasePaymentReportComponent, FeePaymentStatusListComponent, FeeCollectionsByCashierComponent,
    ConcessionReportComponent, FeeheadwisecollectionComponent, FeeCollectionSummaryReportComponent
];

export const ReportEntryComponents = [];
