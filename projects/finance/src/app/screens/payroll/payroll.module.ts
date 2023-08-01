import { NgModule } from "@angular/core";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import {
    PayrollRoutingModule,
    PayrollEntryComponents,
    PayrollRoutingComponents,
} from "./payroll-routing.module";
import { SharedModule } from '@finance-shared';
import { PayrollComponent } from './payroll.component';
import { AccordionModule } from "ngx-bootstrap/accordion";

@NgModule({
    declarations: [
        PayrollComponent,
        ...PayrollRoutingComponents,
        ...PayrollEntryComponents
    ],
    imports: [
        PayrollRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        AccordionModule.forRoot()
    ],
    providers: [],
    entryComponents: [
        ...PayrollEntryComponents
    ],
})
export class PayrollModule { }
