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
import {
    AddEditCategoryComponent,
    AddEditRemarkComponent,
    AddEditResultComponent,
    AddEditSkillComponent,
    AddEditSubCategoryComponent,
    SchoolSearchBoxComponent,
    StudentPromoteDemoteClassroomComponent
} from "./components";
import { TreeviewModule } from 'ngx-treeview';
import { BsDropdownModule } from "ngx-bootstrap/dropdown";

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
    TreeviewModule.forRoot(),
    BsDropdownModule.forRoot()
];

const sharedDirectives = [];

const entryComponents = [];

const sharedPipes = [];

const sharedComponents = [
    SchoolSearchBoxComponent,
    AddEditSkillComponent,
    AddEditSubCategoryComponent,
    AddEditCategoryComponent,
    AddEditRemarkComponent,
    AddEditResultComponent,
    StudentPromoteDemoteClassroomComponent
];

const sharedServices = [];
@NgModule({
    imports: [...sharedModule, ModalModule.forRoot(), BsDatepickerModule.forRoot()],
    declarations: [...sharedDirectives, ...sharedComponents, ...sharedPipes, ...entryComponents],
    providers: [...sharedServices],
    exports: [...sharedModule, ...sharedDirectives, ...sharedComponents, ...sharedPipes],
    entryComponents: [...entryComponents],
})
export class SharedModule {}
