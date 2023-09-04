import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ReportComponent } from "./report.component";
import { EmpSummeryComponent } from "./emp-summery/emp-summery.component";

const routes: Routes = [
    {
        path: "",
        component: ReportComponent,
        children: [
            { path: "", redirectTo: "emp-summery", pathMatch: "full" },
            { path: "emp-summery", component: EmpSummeryComponent },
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
];

export const ReportEntryComponents = [];
