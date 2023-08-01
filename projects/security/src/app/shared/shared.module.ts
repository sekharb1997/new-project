import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TagInputModule } from 'ngx-chips';
import {
} from './components';

import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { NgSelectModule } from '@ng-select/ng-select';
import { ModalModule } from 'ngx-bootstrap/modal';
import { SweetAlert2Module } from '@sweetalert2/ngx-sweetalert2';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { AppCommonModule } from 'projects/common/src/public-api';
import { AddEditUserComponent } from './components/add-edit-user/add-edit-user.component';
import { AddEditSmartParentComponent } from './components/add-edit-user/add-edit-smart-parent.component';
import { AddEditRoleComponent } from './components/add-edit-role/add-edit-role.component';
import { FilterBoxComponent } from './components/filter-box/filter-box.component';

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

const entryComponents = [AddEditUserComponent, AddEditRoleComponent, AddEditSmartParentComponent];

const sharedPipes = [];

const sharedComponents = [
    FilterBoxComponent,
];

const sharedServices = [];
@NgModule({
    imports: [
        TagInputModule,
        ...sharedModule,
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
