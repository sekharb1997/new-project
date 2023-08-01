import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ReportComponent } from "./report.component";
import { ContactReportComponent } from "./contact/contact.component";
import { MissingInformationComponent } from './missinginformation/missing-information.component';
import { ViewAllStudentComponent } from './viewallstudent/view-all-student.component';
import { BirthdayReportComponent } from './birthday/birthday.component';
import { DropOutReportComponent } from './dropout/dropout.component';
import { StrengthReportComponent } from './strength/strength.component';

const routes: Routes = [
    {
        path: "",
        component: ReportComponent,
        children: [
            { path: "", redirectTo: "contact", pathMatch: "full" },
            { path: "contact", component: ContactReportComponent },
            { path: "missing", component: MissingInformationComponent },
            { path: "viewall", component: ViewAllStudentComponent },
            { path: "birthday", component: BirthdayReportComponent },
            { path: "dropout", component: DropOutReportComponent },
            { path: "strength", component: StrengthReportComponent },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ReportRoutingModule { }

export const ReportRoutingComponents = [
    ReportComponent, ContactReportComponent, MissingInformationComponent, ViewAllStudentComponent,
    BirthdayReportComponent, DropOutReportComponent, StrengthReportComponent
];

export const ReportEntryComponents = [];
