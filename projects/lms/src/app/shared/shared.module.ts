import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";

import { NgxDatatableModule } from "@swimlane/ngx-datatable";
import { NgSelectModule } from "@ng-select/ng-select";
import { ModalModule } from "ngx-bootstrap/modal";
import { SweetAlert2Module } from "@sweetalert2/ngx-sweetalert2";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { NgxChartsModule } from "@swimlane/ngx-charts";
import { AppCommonModule } from "projects/common/src/public-api";
import { AssignmentFilterBoxComponent } from "../screens/assignment/assignment-filter/assignment-filter.component"
import {AddEditAssignmentComponent} from "../screens/assignment/add-edit-assignment/add-edit-assignment.component"
import {PreviewTemplateComponent} from "../screens/assignment/preview-template/preview-template.component";

const sharedModule = [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    NgxDatatableModule,
    NgSelectModule,
    SweetAlert2Module,
    NgxChartsModule,
    AppCommonModule,
];

const sharedDirectives = [];

const entryComponents = [];

const sharedPipes = [];

const sharedComponents = [
    AssignmentFilterBoxComponent, AddEditAssignmentComponent, PreviewTemplateComponent
];

const sharedServices = [];
@NgModule({
    imports: [
        ...sharedModule,
        ModalModule.forRoot(),
        BsDatepickerModule.forRoot(),
    ],    declarations: [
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
