import { NgModule } from "@angular/core";
import { SharedModule } from "@finance-shared";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { 
    ReportRoutingComponents, 
    ReportRoutingModule, 
    ReportEntryComponents } from "./report-routing.module";
import { AccordionModule } from "ngx-bootstrap/accordion";
import { ReportComponent } from './report.component';

@NgModule({
    declarations: [
        ReportComponent, 
        ...ReportRoutingComponents, 
        ...ReportEntryComponents],
    imports: [
        ReportRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        AccordionModule.forRoot()
    ],
    providers: [],
    entryComponents: [...ReportEntryComponents],
})
export class ReportModule { }
