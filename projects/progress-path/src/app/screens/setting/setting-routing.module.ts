import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { SettingComponent } from "./setting.component";
import { DepartmentWiseStatusSetupComponent } from "./departmentwise-status-setup/departmentwise-status-setup.component";
import { AddEditDepartmentWiseStatusComponent } from "./departmentwise-status-setup/departmentwise-status-setup-creation/departmentwise-status-setup-creation.component";
const routes: Routes = [
    {
        path: "",
        component: SettingComponent,
        children: [
            { path: "", redirectTo: "departmentwise-status-setup", pathMatch: "full" },
            { path: "departmentwise-status-setup", component: DepartmentWiseStatusSetupComponent },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class SettingRoutingModule { }

export const SettingRoutingComponents = [
    SettingComponent,
    DepartmentWiseStatusSetupComponent
];

export const SettingEntryComponents = [AddEditDepartmentWiseStatusComponent];
