import { NgModule } from '@angular/core';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { SharedModule } from '../shared/shared.module';
import {
    SettingSideBarComponent,
    StudentFeeCategoryReportFilterComponent,
    ClasswiseFeeSetupReportFilterComponent,
    FeeHeadsSettingFilterComponent
} from './setting-sidebar';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import {
    BankStatementReportFilterComponent,
    FeeCollectionSummaryFilterComponent,
    FeePaymentStatusReportFilterComponent,
    PurchasePaymentReportFilterComponent, ReportSideBarComponent,
    SalaryPaymentReportFilterComponent,
    StudentFeeDueFilterComponent,
    ViewPayrollReportFilterComponent
} from './report-sidebar';
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { StudentFeeSummaryFilterComponent } from './report-sidebar/student-fee-summary-filter/student-fee-summary-filter.component';
import { FeeCollectionByCasierFilterComponent } from './report-sidebar/fee-collection-by-casier-filter/fee-collection-by-casier-filter.component';
import { ConcessionReportFilterComponent } from './report-sidebar/concession-report-filter/concession-report-filter.component';
import { FeeheadwisefilterComponent } from './report-sidebar/feeheadwisefilter/feeheadwisefilter.component';

const shared = [
    HeaderBarComponent,
    SettingSideBarComponent,
    ReportSideBarComponent,
    ViewPayrollReportFilterComponent,
    StudentFeeCategoryReportFilterComponent,
    ClasswiseFeeSetupReportFilterComponent,
    FeeHeadsSettingFilterComponent,
    SalaryPaymentReportFilterComponent,
    StudentFeeDueFilterComponent,
    BankStatementReportFilterComponent,
    PurchasePaymentReportFilterComponent,
    FeePaymentStatusReportFilterComponent,
    ConcessionReportFilterComponent,
    FeeCollectionSummaryFilterComponent
];

@NgModule({
    declarations: [
        ...shared,
        StudentFeeSummaryFilterComponent,
        FeeCollectionByCasierFilterComponent,
        FeeheadwisefilterComponent
    ],
    imports: [
        SharedModule,
        AccordionModule.forRoot(),
        BsDatepickerModule.forRoot()
    ],
    exports: [
        ...shared
    ]
})
export class LayoutModule { }
