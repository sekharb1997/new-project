import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { PurchasePaymentComponent } from "./purchase-payment.component";
import { AllPurchasePaymentComponent } from "./all-purchases-payments/all-purchase-payment.component";
import { PurchasesComponent } from "./all-purchases-payments/purchases/list/list.component";
import { AddEditPurchasesComponent } from "./all-purchases-payments/purchases/add-edit/add-edit.component";
import { PaymentsComponent } from "./all-purchases-payments/payments/list/list.component";
import { AddEditPaymentsComponent } from "./all-purchases-payments/payments/add-edit/add-edit.component";
import { SupplierProfileComponent } from "./all-purchases-payments/supplier-profile/supplier-profile.component";

const routes: Routes = [
    {
        path: "",
        component: PurchasePaymentComponent,
        children: [
            { path: "", redirectTo: "purchase-payment", pathMatch: "full" },
            {
                path: "purchase-payment",
                component: AllPurchasePaymentComponent
            },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class PurchasePaymentRoutingModule { }

export const PurchasePaymentRoutingComponents = [
    PurchasePaymentComponent,
    AllPurchasePaymentComponent,
    PurchasesComponent,
    PaymentsComponent,
    SupplierProfileComponent
];

export const PurchasePaymentEntryComponents = [AddEditPurchasesComponent, AddEditPaymentsComponent];
