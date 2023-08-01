import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { SettingComponent } from "./setting.component";
import { EnquiryFormSettingComponent } from "./enquiry-form-setting/enquiry-form-setting.component";
import { GenerateQRCodeComponent } from "./generate-qr-code/generate-qr-code.component";

const routes: Routes = [
    {
        path: "",
        component: SettingComponent,
        children: [
            { path: "", redirectTo: "enquiry-form-setting", pathMatch: "full" },
            { path: "enquiry-form-setting", component: EnquiryFormSettingComponent },
            { path: "generate-qr-code", component: GenerateQRCodeComponent}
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
    EnquiryFormSettingComponent,
    GenerateQRCodeComponent
];

export const SettingEntryComponents = [];
