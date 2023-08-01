import { NgModule } from "@angular/core";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import {
    StudentRoutingModule,
    StudentEntryComponents,
    StudentRoutingComponents,
} from "./student-routing.module";
import { SharedModule } from '@student-shared';
import { BsDropdownModule } from "ngx-bootstrap/dropdown";

@NgModule({
    declarations: [
        ...StudentRoutingComponents,
        ...StudentEntryComponents
    ],
    imports: [
        StudentRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
        BsDropdownModule.forRoot()
    ],
    providers: [],
    entryComponents: [
        ...StudentEntryComponents
    ],
})
export class StudentModule { }
