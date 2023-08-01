import { NgModule } from "@angular/core";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import {
    StudentDocumentRoutingModule,
    StudentDocumentEntryComponents,
    StudentDocumentRoutingComponents,
} from "./student-document-routing.module";
import { SharedModule } from '../../shared/shared.module';

@NgModule({
    declarations: [
        ...StudentDocumentRoutingComponents,
        ...StudentDocumentEntryComponents
    ],
    imports: [
        StudentDocumentRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot(),
    ],
    providers: [],
    entryComponents: [
        ...StudentDocumentEntryComponents
    ],
})
export class StudentDocumentModule { }
