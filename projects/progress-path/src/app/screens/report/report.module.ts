import { NgModule } from "@angular/core";
import { SharedModule } from "@hr-shared";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { ReportRoutingModule, ReportEntryComponents, ReportsRoutingComponents } from "./report-routing.module";

@NgModule({
    declarations: [...ReportsRoutingComponents, ...ReportEntryComponents],
    imports: [ReportRoutingModule, SharedModule, TabsModule.forRoot(), ModalModule.forRoot()],
    providers: [],
    entryComponents: [...ReportEntryComponents],
})
export class ReportModule {}
