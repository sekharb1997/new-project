import { NgModule } from "@angular/core";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import {
    PurchasePaymentRoutingModule,
    PurchasePaymentEntryComponents,
    PurchasePaymentRoutingComponents,
} from "./purchase-payment-routing.module";
import { SharedModule } from '@finance-shared';
import { PurchasePaymentComponent } from './purchase-payment.component';
import { AccordionModule } from "ngx-bootstrap/accordion";

@NgModule({
    declarations: [
        PurchasePaymentComponent,
        ...PurchasePaymentRoutingComponents,
        ...PurchasePaymentEntryComponents
    ],
    imports: [
        PurchasePaymentRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        AccordionModule.forRoot()
    ],
    providers: [],
    entryComponents: [
        ...PurchasePaymentEntryComponents
    ],
})
export class PurchasePaymentModule { }
