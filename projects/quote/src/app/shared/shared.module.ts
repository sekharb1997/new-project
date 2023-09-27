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
import { AddEditMilestoneComponent } from './components/add-edit-milestone/add-edit-milestone.component';
import { AddEditNotificationComponent } from './components/add-edit-notification/add-edit-notification.component';
import { AddEditTasksComponent } from './components/add-edit-tasks/add-edit-tasks.component';
import { AngularEditorModule } from "@kolkov/angular-editor";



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
    AngularEditorModule
];

const sharedDirectives = [];

const entryComponents = [];

const sharedPipes = [];

const sharedComponents = [
    AddEditMilestoneComponent,
    AddEditNotificationComponent,
    AddEditTasksComponent,
];

const sharedServices = [];
@NgModule({
    imports: [...sharedModule, ModalModule.forRoot(), BsDatepickerModule.forRoot()],
    declarations: [...sharedDirectives, ...sharedComponents, ...sharedPipes, ...entryComponents, AddEditMilestoneComponent, AddEditNotificationComponent, AddEditTasksComponent],
    providers: [...sharedServices],
    exports: [...sharedModule, ...sharedDirectives, ...sharedComponents, ...sharedPipes],
    entryComponents: [...entryComponents],
})
export class SharedModule {}
