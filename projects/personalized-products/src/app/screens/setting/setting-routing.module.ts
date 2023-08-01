import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { SettingComponent } from "./setting.component";
import { DesignSetupComponent } from "./design-setup/design-setup.component";
import { ChangeTemplateComponent } from "./change-template/change-template.component";
import { DefaultDesignSetupComponent } from "./default-design-setup/default-design-setup.component";
import { DefaultTemplateSetupComponent } from "./default-template-setup/default-template-setup.component";
import { AddEditDefaultTemplateSetupComponent } from "./default-template-setup/add-edit/add-edit.component";
import { UploadTemplateComponent } from "./default-template-setup/upload-template/upload-template.component";
import { AddEditDefaultDesignSetupComponent } from "./default-design-setup/add-edit/add-edit.component";
import { UploadDesignComponent } from "./default-design-setup/upload-template/upload-template.component";
import { AddEditSignatureComponent } from "./add-edit-signature/add-edit-signature.component";

const routes: Routes = [
    {
        path: "",
        component: SettingComponent,
        children: [
            { path: "", redirectTo: "design-setup", pathMatch: "full" },
            { path: "design-setup", component: DesignSetupComponent },
            { path: "default-design-setup", component: DefaultDesignSetupComponent },
            { path: "default-template-setup", component: DefaultTemplateSetupComponent },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class SettingRoutingModule {}

export const SettingRoutingComponents = [SettingComponent, DesignSetupComponent, DefaultDesignSetupComponent, DefaultTemplateSetupComponent, AddEditDefaultTemplateSetupComponent, UploadTemplateComponent, AddEditDefaultDesignSetupComponent, UploadDesignComponent];

export const SettingEntryComponents = [ChangeTemplateComponent,AddEditSignatureComponent];
