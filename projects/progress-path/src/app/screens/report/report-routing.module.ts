import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ReportComponent } from "./report.component";
import { EmpSummeryComponent } from "./emp-summery/emp-summery.component";
import { CompletedSprintSummeryComponent } from "./completed-sprint-summery/completed-sprint-summery.component";
import { OrverdueSummeryComponent } from "./orverdue-summery/orverdue-summery.component";
import { DueOverdueSummeryComponent } from "./due-overdue-summery/due-overdue-summery.component";
import { CompleatedTaskReportComponent } from "./compleated-task-report/compleated-task-report.component";
import { AllocationReportComponent } from "./allocation-report/allocation-report.component";

const routes: Routes = [
    {
        path: "",
        component: ReportComponent,
        children: [
            { path: "", redirectTo: "emp-summery", pathMatch: "full" },
            { path: "emp-summery", component: EmpSummeryComponent },
            {path:'compleated-sprint-summery',component:CompletedSprintSummeryComponent},
            {path:'overdue-summery',component:OrverdueSummeryComponent},
            {path:'due-overdue-summery',component: DueOverdueSummeryComponent},
            {path:'compleated-task-report',component: CompleatedTaskReportComponent},
            {path:'allocation-report',component: AllocationReportComponent},
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ReportRoutingModule {}

export const ReportsRoutingComponents = [
    ReportComponent,
    EmpSummeryComponent,
    CompletedSprintSummeryComponent,
    OrverdueSummeryComponent,
    DueOverdueSummeryComponent,
    CompleatedTaskReportComponent,
    AllocationReportComponent
];

export const ReportEntryComponents = [];
