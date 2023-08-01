import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ReportComponent } from "./report.component";
import { ProductOrderComponent } from "./product-order/product-order.component";
const routes: Routes = [
    {
        path: "",
        component: ReportComponent,
        children: [
            { path: "", redirectTo: "product-order", pathMatch: "full" },
            { path: "product-order", component: ProductOrderComponent },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ReportRoutingModule { }

export const ReportRoutingComponents = [
    ReportComponent, ProductOrderComponent,
];

export const ReportEntryComponents = [];
