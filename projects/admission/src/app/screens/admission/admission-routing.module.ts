import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { AdmissionComponent } from './admission.component';
import { AdmissionListComponent } from './list/list.component';
import { AdmissionSearchBoxComponent } from './search-box/search-box.component';
import { AdmissionDetailsResolver } from './admission-details.resolver';

const routes: Routes = [
    {
        path: "",
        component: AdmissionComponent,
        children: [
            { path: "", redirectTo: "list", pathMatch: "full" },
            { path: "list", component: AdmissionListComponent },
            {
                path: "dashboard",
                loadChildren: () => import("./dashboard/dashboard.module").then((m) => m.AdmissionDashboardModule),
                resolve: {
                    admissionData: AdmissionDetailsResolver,
                },
            },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class AdmissionRoutingModule { }

export const AdmissionRoutingComponents = [
    AdmissionComponent,
    AdmissionListComponent,
    AdmissionSearchBoxComponent
];

export const AdmissionEntryComponents = [AdmissionSearchBoxComponent];
