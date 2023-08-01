import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
    EditTransactionsPopupComponent,
    ReturnBookPopupComponent,
    MemberFilterBoxComponent,
    BookFilterBoxComponent
} from './components';

import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { NgSelectModule } from '@ng-select/ng-select';
import { ModalModule } from 'ngx-bootstrap/modal';
import { SweetAlert2Module } from '@sweetalert2/ngx-sweetalert2';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { AppCommonModule } from 'projects/common/src/public-api';

const sharedModule = [
    CommonModule, FormsModule, ReactiveFormsModule, RouterModule, NgxDatatableModule,
    NgSelectModule, SweetAlert2Module, NgxChartsModule, AppCommonModule
];

const sharedDirectives = [
];

const entryComponents = [
    EditTransactionsPopupComponent, ReturnBookPopupComponent
]

const sharedPipes = [
];

const sharedComponents = [
    MemberFilterBoxComponent, BookFilterBoxComponent
];

const sharedServices = []
@NgModule({
    imports: [
        ...sharedModule,
        ModalModule.forRoot(),
        BsDatepickerModule.forRoot(),

    ],
    declarations: [
        ...sharedDirectives,
        ...sharedComponents,
        ...sharedPipes,
        ...entryComponents
    ],
    providers: [
        ...sharedServices,
    ],
    exports: [
        ...sharedModule,
        ...sharedDirectives,
        ...sharedComponents,
        ...sharedPipes
    ],
    entryComponents: [
        ...entryComponents
    ]
})
export class SharedModule { }
