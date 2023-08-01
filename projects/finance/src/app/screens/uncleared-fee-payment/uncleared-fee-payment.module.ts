import { NgModule } from "@angular/core";
import { SharedModule } from "@finance-shared";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { AccordionModule } from "ngx-bootstrap/accordion";
import { UnclearedFeePaymentComponent } from "./uncleared-fee-payment.component";
import { UnclearedFeePaymentEntryComponents, UnclearedFeePaymentRoutingComponents, UnclearedFeePaymentRoutingModule } from "./uncleared-fee-payment-routing.module";

@NgModule({
    declarations: [
        UnclearedFeePaymentComponent,
        ...UnclearedFeePaymentRoutingComponents,
        ...UnclearedFeePaymentEntryComponents],
    imports: [
        UnclearedFeePaymentRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        AccordionModule.forRoot()
    ],
    providers: [],
    entryComponents: [...UnclearedFeePaymentEntryComponents],
})
export class UnclearedFeePaymentModule { }
