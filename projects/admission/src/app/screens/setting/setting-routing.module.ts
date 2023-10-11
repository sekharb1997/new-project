import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { SettingComponent } from "./setting.component";
import { EnquiryFormSettingComponent } from "./enquiry-form-setting/enquiry-form-setting.component";
import { GenerateQRCodeComponent } from "./generate-qr-code/generate-qr-code.component";
import { AdmissionFeeComponent } from "./admission-fee/admission-fee.component";


const routes: Routes = [
    {
        path: "",
        component: SettingComponent,
        children: [
            { path: "", redirectTo: "enquiry-form-setting", pathMatch: "full" },
            { path: "enquiry-form-setting", component: EnquiryFormSettingComponent },
            { path: "generate-qr-code", component: GenerateQRCodeComponent},
            { path: "admission-fee", component: AdmissionFeeComponent}
          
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
    GenerateQRCodeComponent,
    AdmissionFeeComponent
];

export const SettingEntryComponents = [];
