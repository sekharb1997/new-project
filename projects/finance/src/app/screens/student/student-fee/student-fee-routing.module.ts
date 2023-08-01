import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { StudentFeeComponent } from "./student-fee.component";
import { FeeDetailsComponent } from './fee-details/fee-details.component';
import { PaymentHistoryComponent } from './payment-history/payment-history.component';
import { OnlineTransactionsComponent } from "./online-tranactions/online-transactions.component";
const routes: Routes = [
    {
        path: "",
        component: StudentFeeComponent,
        children: [
            { path: "", redirectTo: "fee-details", pathMatch: "full" },
            { path: "fee-details", component: FeeDetailsComponent },
            { path: "payment-history", component: PaymentHistoryComponent },
            { path: "online-transactions", component: OnlineTransactionsComponent}
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class StudentFeeRoutingModule { }

export const StudentFeeRoutingComponents = [
    StudentFeeComponent,
    FeeDetailsComponent,
    PaymentHistoryComponent,
    OnlineTransactionsComponent,
];


export const StudentFeeEntryComponents = []