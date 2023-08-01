import { NgModule } from "@angular/core";
import { SharedModule } from "@hr-shared";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import {
    EmployeeRoutingModule,
    EmployeeEntryComponents,
    EmployeeRoutingComponents,
} from "./employee-routing.module";

@NgModule({
    declarations: [...EmployeeRoutingComponents, ...EmployeeEntryComponents],
    imports: [
        EmployeeRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
    ],
    providers: [],
    entryComponents: [...EmployeeEntryComponents],
})
export class EmployeeModule { }
