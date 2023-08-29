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
import { SchoolSearchBoxComponent, AddEditClassComponent } from "./components";
import { AddEditSectionComponent } from "./components/add-edit-section/add-edit-section.component";
import { AddEditDegreeComponent } from "./components/add-edit-degree/add-edit-degree.component";
import { AddEditDepartmentComponent } from "./components/add-edit-department/add-edit-department.component";
import { AddEditYearComponent } from "./components/add-edit-year/add-edit-year.component";
import { BranchPopupComponent } from './components/branch-popup/branch-popup.component';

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
    SchoolSearchBoxComponent,
    AddEditClassComponent,
    AddEditSectionComponent,
    AddEditDegreeComponent,
    AddEditDepartmentComponent,
    AddEditYearComponent
];

const sharedServices = [];
@NgModule({
    imports: [...sharedModule, ModalModule.forRoot(), BsDatepickerModule.forRoot()],
    declarations: [...sharedDirectives, ...sharedComponents, ...sharedPipes, ...entryComponents, BranchPopupComponent],
    providers: [...sharedServices],
    exports: [...sharedModule, ...sharedDirectives, ...sharedComponents, ...sharedPipes],
    entryComponents: [...entryComponents],
})
export class SharedModule {}
