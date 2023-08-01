import { NgModule } from "@angular/core";
import { RouterModule } from "@angular/router";
import {
    DropStudentBoxComponent, FeeCategoryBoxComponent, HouseNameBoxComponent, SelectCourseComponent, ActivateStudentComponent
} from "./components";

import { NgxDatatableModule } from "@swimlane/ngx-datatable";
import { ModalModule } from "ngx-bootstrap/modal";
import { SweetAlert2Module } from "@sweetalert2/ngx-sweetalert2";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { NgxChartsModule } from "@swimlane/ngx-charts";
import { AppCommonModule } from "projects/common/src/public-api";
import { TreeviewModule } from "ngx-treeview";
import { BsDropdownModule } from "ngx-bootstrap/dropdown";

const sharedModule = [
    RouterModule,
    NgxDatatableModule,
    SweetAlert2Module,
    NgxChartsModule,
    AppCommonModule,
    TreeviewModule.forRoot(),
    BsDropdownModule.forRoot()
];

const sharedDirectives = [];

const entryComponents = [];

const sharedPipes = [];

const sharedComponents = [
    DropStudentBoxComponent,
    FeeCategoryBoxComponent,
    HouseNameBoxComponent,
    SelectCourseComponent,
    ActivateStudentComponent
];

const sharedServices = [];
@NgModule({
    imports: [
        ...sharedModule,
        BsDropdownModule.forRoot(),
        ModalModule.forRoot(),
        BsDatepickerModule.forRoot(),
    ],
    declarations: [
        ...sharedDirectives,
        ...sharedComponents,
        ...sharedPipes,
        ...entryComponents,
    ],
    providers: [...sharedServices],
    exports: [
        ...sharedModule,
        ...sharedDirectives,
        ...sharedComponents,
        ...sharedPipes,
    ],
    entryComponents: [...entryComponents],
})
export class SharedModule { }
