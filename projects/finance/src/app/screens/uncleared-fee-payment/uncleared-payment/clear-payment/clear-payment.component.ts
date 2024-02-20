import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FinanceService, OtherExpenseIncomeService } from '@finance-core';
import { BankAccount, OtherExpenseIncomeData, SalaryComponent, SalaryStatementData } from 'models';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { DateUtility, DefaultDateOption } from "projects/common/src/public-api";
import { Subject } from 'rxjs';
import * as moment from 'moment';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';

@Component({
    templateUrl: './clear-payment.component.html',
    styleUrls: ['clear-payment.component.scss']
})
export class ClearPaymentComponent implements OnInit {
    clearanceForm: FormGroup;
    isFormSubmitted: boolean;
    listData: any;
    selected: number[] =[];
    onClose: Subject<boolean> = new Subject();
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true
    };
    error: string;

    constructor(private financeService: FinanceService,
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        this.listData['selected'].forEach(item=> {
            this.selected.push(item.paymentId);
        });
     }

    private createForm() {
        this.clearanceForm = this.formBuilder.group({
            clearedDate: [new Date(), [Validators.required]]
        });
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        this.isFormSubmitted = true;
        if (this.clearanceForm.invalid) {
            return;
        }
        if (this.selected == null && this.selected.length > 0) {
            this.toastr.error('Please select record');
            return;
        }
        const clearedDate = moment(this.clearanceForm.value['clearedDate']).format('YYYY-MM-DD');
        this.spinner.show();
        this.financeService.clearPayments(clearedDate, this.selected).subscribe(
            () => {
                this.spinner.hide();
                this.selected = [];
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                this.spinner.hide();
                this.toastr.error('Error while clearing payment');
                this.toastr.success('Request has been submitted successfully.','Success');
            }
        );
    }
}
