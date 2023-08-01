import { NgModule } from "@angular/core";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { ReportRoutingModule, ReportEntryComponents, ReportRoutingComponents } from "./report-routing.module";
import { SharedModule } from '@student-shared';
import { BsDropdownModule } from "ngx-bootstrap/dropdown";

@NgModule({
    declarations: [...ReportRoutingComponents, ...ReportEntryComponents],
    imports: [
        ReportRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        BsDropdownModule.forRoot(),
    ],
    providers: [],
    entryComponents: [...ReportEntryComponents],
})
export class ReportModule { }
