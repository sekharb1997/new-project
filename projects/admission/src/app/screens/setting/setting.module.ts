import { NgModule } from "@angular/core";
import { SharedModule } from "@finance-shared";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { SettingRoutingComponents, SettingRoutingModule, SettingEntryComponents } from "./setting-routing.module";
import { AccordionModule } from "ngx-bootstrap/accordion";
import { DragDropModule } from "@angular/cdk/drag-drop";
import { QRCodeModule } from "angularx-qrcode";
import { AdmissionFeeComponent } from './admission-fee/admission-fee.component';

@NgModule({
    declarations: [...SettingRoutingComponents, ...SettingEntryComponents, AdmissionFeeComponent],
    imports: [
        SettingRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        AccordionModule.forRoot(),
        DragDropModule,
        QRCodeModule
    ],
    providers: [],
    entryComponents: [...SettingEntryComponents],
})
export class SettingModule {}
