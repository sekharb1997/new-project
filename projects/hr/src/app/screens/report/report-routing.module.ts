import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ReportComponent } from "./report.component";
import { EmployeeReportComponent } from "./employee/employee.component";
import { ContactReportComponent } from "./contact/contact.component";
import { BirthdayReportComponent } from "./birthday/birthday.component";
import { MissingInfoReportComponent } from "./missing-info/missing-info.component";

const routes: Routes = [
    {
        path: "",
        component: ReportComponent,
        children: [
            { path: "", redirectTo: "contact", pathMatch: "full" },
            { path: "contact", component: ContactReportComponent },
            { path: "employee", component: EmployeeReportComponent },
            { path: "birthday", component: BirthdayReportComponent },
            { path: "missing-info", component: MissingInfoReportComponent },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ReportRoutingModule {}

export const ReportRoutingComponents = [
    ReportComponent,
    ContactReportComponent,
    EmployeeReportComponent,
    BirthdayReportComponent,
    MissingInfoReportComponent,
];

export const ReportEntryComponents = [];
