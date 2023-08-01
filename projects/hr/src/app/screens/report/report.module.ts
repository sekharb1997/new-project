import { NgModule } from "@angular/core";
import { SharedModule } from "@hr-shared";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { ReportRoutingModule, ReportEntryComponents, ReportRoutingComponents } from "./report-routing.module";

@NgModule({
    declarations: [...ReportRoutingComponents, ...ReportEntryComponents],
    imports: [ReportRoutingModule, SharedModule, TabsModule.forRoot(), BsDatepickerModule.forRoot(), ModalModule.forRoot()],
    providers: [],
    entryComponents: [...ReportEntryComponents],
})
export class ReportModule {}
