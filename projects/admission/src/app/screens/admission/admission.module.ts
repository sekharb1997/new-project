import { NgModule } from "@angular/core";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import {
    AdmissionRoutingModule,
    AdmissionEntryComponents,
    AdmissionRoutingComponents,
} from "./admission-routing.module";
import { SharedModule } from '@admission-shared';

@NgModule({
    declarations: [
        ...AdmissionRoutingComponents,
        ...AdmissionEntryComponents
    ],
    imports: [
        AdmissionRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
    ],
    providers: [],
    entryComponents: [
        ...AdmissionEntryComponents
    ],
})
export class AdmissionModule { }
