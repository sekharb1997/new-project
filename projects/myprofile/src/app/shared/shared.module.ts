import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
    AddEditLeaveRequestPopupComponent,
    EmployeeAddEditComponent
} from './components';

import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { NgSelectModule } from '@ng-select/ng-select';
import { ModalModule } from 'ngx-bootstrap/modal';
import { SweetAlert2Module } from '@sweetalert2/ngx-sweetalert2';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { AppCommonModule } from 'projects/common/src/public-api';
import { CalendarModule } from 'angular-calendar';

const sharedModules = [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    NgxDatatableModule,
    NgSelectModule,
    SweetAlert2Module,
    NgxChartsModule,
    AppCommonModule,
    CalendarModule,
];

const entryComponents = [
    AddEditLeaveRequestPopupComponent
];

const sharedComponents = [
    EmployeeAddEditComponent
];

@NgModule({
    imports: [
        ModalModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ...sharedModules,
    ],
    declarations: [
        ...entryComponents,
        ...sharedComponents
    ],
    providers: [],
    exports: [
        ...sharedComponents,
        ...sharedModules,
    ],
    entryComponents: [
        ...entryComponents
    ]
})
export class SharedModule { }
