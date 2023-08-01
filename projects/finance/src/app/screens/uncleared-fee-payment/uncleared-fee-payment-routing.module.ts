import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { UnclearedFeePaymentComponent } from "./uncleared-fee-payment.component";
import { UnclearedFeePaymentListComponent } from "./uncleared-payment/list/list.component";
import { ClearPaymentComponent } from "./uncleared-payment/clear-payment/clear-payment.component";

const routes: Routes = [
    {
        path: "",
        component: UnclearedFeePaymentComponent,
        children: [
            { path: "", redirectTo: "list", pathMatch: "full" },
            { path: "list", component: UnclearedFeePaymentListComponent }
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class UnclearedFeePaymentRoutingModule { }

export const UnclearedFeePaymentRoutingComponents = [
    UnclearedFeePaymentComponent,
    UnclearedFeePaymentListComponent
];

export const UnclearedFeePaymentEntryComponents = [ClearPaymentComponent];
