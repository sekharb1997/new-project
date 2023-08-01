import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { ScreensComponent } from "./screens.component";
import { AuthGuard } from "projects/common/src/public-api";
import { AdmissionComponent } from './admission/admission.component';
import { EnquiriesAssignedToMeComponent } from './enquiries-assigned-to-me/enquiries-assigned-to-me.component';
import { BulkAssignmentComponent } from './bulk-assignment/bulk-assignment.component';
import { EmployeeSearchBoxComponent } from './search-box/search-box.component';
import { EnquiryDetailsComponent } from './enquiries-assigned-to-me/enquiry-details/enquiry-details.component';

const routes: Routes = [
    {
        path: "",
        canActivate: [AuthGuard],
        component: ScreensComponent,
        children: [
            { path: "", redirectTo: "admission", pathMatch: "full" },
            { path: "enquiry-assigned-to-me", component: EnquiriesAssignedToMeComponent },
            { path: "bulk-assignment", component: BulkAssignmentComponent },
            {
                path: "reports",
                loadChildren: () => import("./reports/reports.module").then(m => m.ReportsModule),
            },
            {
                path: "settings",
                loadChildren: () => import("./setting/setting.module").then(m => m.SettingModule),
            },
            {
                path: "admission",
                loadChildren: () => import("./admission/admission.module").then((m) => m.AdmissionModule),
            },

        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ScreensRoutingModule { }

export const ScreensComponents = [
    ScreensComponent, EmployeeSearchBoxComponent, EnquiriesAssignedToMeComponent,
    BulkAssignmentComponent

];

export const ScreensEntryComponents = [
    EnquiryDetailsComponent
];
