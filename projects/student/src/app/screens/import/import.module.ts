import { NgModule } from "@angular/core";
import { SharedModule } from "@student-shared";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { ImportRoutingModule, ImportEntryComponents, ImportRoutingComponents } from "./import-routing.module";
import { FormWizardModule } from 'angular-wizard-form';
import { DndDirective } from '../import/student/dnd.directives';

@NgModule({
    declarations: [
        ...ImportRoutingComponents,
        ...ImportEntryComponents,
        DndDirective
    ],
    imports: [
        ImportRoutingModule,
        SharedModule, TabsModule.forRoot(),
        BsDatepickerModule.forRoot(), ModalModule.forRoot(),
        FormWizardModule
    ],
    providers: [],
    entryComponents: [
        ...ImportEntryComponents
    ],
})
export class ImportModule { }
