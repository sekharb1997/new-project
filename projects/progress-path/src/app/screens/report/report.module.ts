import { NgModule } from "@angular/core";
import { SharedModule } from "@hr-shared";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { ReportRoutingModule, ReportEntryComponents, ReportsRoutingComponents } from "./report-routing.module";
import { CompletedSprintSummeryComponent } from './completed-sprint-summery/completed-sprint-summery.component';
import { OrverdueSummeryComponent } from './orverdue-summery/orverdue-summery.component';
import { DueOverdueSummeryComponent } from './due-overdue-summery/due-overdue-summery.component';
import { CompleatedTaskReportComponent } from './compleated-task-report/compleated-task-report.component';



@NgModule({
    declarations: [...ReportsRoutingComponents, ...ReportEntryComponents, CompletedSprintSummeryComponent, OrverdueSummeryComponent, DueOverdueSummeryComponent, CompleatedTaskReportComponent],
    imports: [ReportRoutingModule, SharedModule, TabsModule.forRoot(), ModalModule.forRoot(),BsDatepickerModule.forRoot()],
    providers: [],
    entryComponents: [...ReportEntryComponents],
})
export class ReportModule {}
