import { NgModule } from '@angular/core';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { ModalModule } from 'ngx-bootstrap/modal';
import { StudentFeeRoutingComponents, StudentFeeRoutingModule, StudentFeeEntryComponents } from './student-fee-routing.module';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { SharedModule } from '@student-shared';
import { FeeDetailsComponent } from './fee-details/fee-details.component';
import { PaymentHistoryComponent } from './payment-history/payment-history.component';
import { AddEditFeeComponent } from './add-edit-fee/add-edit-fee.component';
import { MakePaymentComponent } from './make-payment/make-payment.component';
import { ImportStudentFeePopupComponent } from './import-student-fee-popup/import-student-fee-popup.component';
import { PayAllComponent } from './pay-all/pay-all.component';

@NgModule({
    declarations: [
        ...StudentFeeRoutingComponents,
        ...StudentFeeEntryComponents,
        FeeDetailsComponent,
        PaymentHistoryComponent,
        AddEditFeeComponent,
        MakePaymentComponent,
        ImportStudentFeePopupComponent,
        PayAllComponent
    ],
    imports: [
        StudentFeeRoutingModule,
        SharedModule,
        TabsModule.forRoot(),
        BsDatepickerModule.forRoot(),
        ModalModule.forRoot()
    ],
    providers: [
    ],
    entryComponents: [
        StudentFeeEntryComponents
    ]

})
export class StudentFeeModule { }
