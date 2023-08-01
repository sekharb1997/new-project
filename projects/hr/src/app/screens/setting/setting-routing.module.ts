import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { SettingComponent } from "./setting.component";
import { LeavePolicySetupComponent } from "./leave-policy-setup/leave-policy-setup.component";
import { AddEditLeavePolicyComponent } from "./add-edit-leave-policy/add-edit-leave-policy.component";

const routes: Routes = [
    {
        path: "",
        component: SettingComponent,
        children: [
            { path: "", redirectTo: "leave-policy-setup", pathMatch: "full" },
            { path: "leave-policy-setup", component: LeavePolicySetupComponent },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class SettingRoutingModule {}

export const SettingRoutingComponents = [SettingComponent, LeavePolicySetupComponent];

export const SettingEntryComponents = [AddEditLeavePolicyComponent];
