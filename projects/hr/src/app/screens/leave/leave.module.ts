import { NgModule } from "@angular/core";
import { SharedModule } from "@hr-shared";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import {
    LeaveRoutingModule,
    LeaveRoutingComponents,
    LeaveEntryComponents,
} from "./leave-routing.module";
import { DatePipe } from "@angular/common";

@NgModule({
    declarations: [...LeaveRoutingComponents, ...LeaveEntryComponents],
    imports: [
        LeaveRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
    ],
    providers: [DatePipe],
    entryComponents: [...LeaveEntryComponents],
})
export class LeaveModule {}
