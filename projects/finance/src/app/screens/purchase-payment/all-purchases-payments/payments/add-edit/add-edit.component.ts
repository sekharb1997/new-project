import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FinanceService } from '@finance-core';
import { BankAccount, PaymentData } from 'models';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { DateUtility } from "projects/common/src/public-api";
import { Subject } from 'rxjs';
import * as moment from 'moment';
import { NgxSpinnerService } from 'ngx-spinner';
import { PurchasePaymentService } from 'projects/finance/src/app/core/service/purchase-payment.service';
import { ToastrService } from 'ngx-toastr';

@Component({
    templateUrl: './add-edit.component.html',
    styleUrls: ['add-edit.component.scss']
})
export class AddEditPaymentsComponent implements OnInit {
    paymentForm: FormGroup;
    isFormSubmitted: boolean;
    paymentData: PaymentData;
    onClose: Subject<boolean> = new Subject();
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true
    };
    isEdit: boolean;
    error: string;
    paymentMethods: string[] = ['Cash', 'Cheque', 'Online'];
    bankAccount: any = [];
    dueAmount: any = 0;
    isError = false;
    isChequeNumber = false;

    constructor(private purchasePaymentService: PurchasePaymentService, private financeService: FinanceService,
        private formBuilder: FormBuilder, private bsModalRef: BsModalRef, private spinner: NgxSpinnerService,
        private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        this.getBankAccounts();
        console.log(this.paymentData)
        this.isEdit = this.paymentData.paymentId ? true : false;
        if(this.isEdit)
        {
            if (this.paymentData?.purchase?.itemType) {
            this.paymentForm.get('itemType').setValue(this.paymentData?.purchase.itemType);
            }
            this.paymentForm.get('amount').disable();
        }
        else
        {
            if (this.paymentData?.itemType) {
                this.paymentForm.get('itemType').setValue(this.paymentData?.itemType);
                }
        }
        if (this.paymentData?.dueAmount) {
            this.paymentForm.get('amount').setValue(this.paymentData?.dueAmount);
        }
        if (this.paymentData?.dueAmount) {
            this.dueAmount = this.paymentData?.dueAmount;
        }
        if (this.isEdit) {
            this.setFormData();
        }
    }

    private getBankAccounts() {
        this.spinner.show();
        this.financeService.getSchoolBankAccounts().subscribe((bankAccount: BankAccount[]) => {
            this.bankAccount = bankAccount;
            this.spinner.hide();
        }, error => {
            this.spinner.hide();
        });
    }

    private createForm() {
        this.paymentForm = this.formBuilder.group({
            paymentMethod: ['', [Validators.required]],
            amount: ['', [Validators.required]],
            paymentDescription: [''],
            paymentDate: [new Date(), [Validators.required]],
            bankAccount: ['', [Validators.required]],
            chequeNumber: [''],
            paymentReferenceNumber: [''],
            paymentId: [null],
            itemType: [{ value: '', disabled: true }]
        });
    }

    private setFormData() {
        const listData: any = { ...this.paymentData };
        if (listData.paymentDate) {
            listData.paymentDate = DateUtility.stringToDate(listData.paymentDate);
        }
        this.paymentForm.patchValue(listData);
    }

    checkDueAmount(amount) {
        if (amount && amount != null) {
            if (parseInt(amount) > this.dueAmount) {
                this.isError = true;
            } else {
                this.isError = false;
            }
        }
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
        if (this.paymentForm.invalid) {
            return;
        }
        if (this.paymentForm.value['amount'] && this.paymentForm.value['amount'] != null) {
            if (parseInt(this.paymentForm.value['amount']) > this.dueAmount) {
                this.isError = true;
                return false;
            }
        }
        if (this.paymentForm.value['paymentMethod'] && this.paymentForm.value['paymentMethod'] == 'Cheque') {
            if (this.paymentForm.value['chequeNumber'] == null || this.paymentForm.value['chequeNumber'] == '') {
                this.isChequeNumber = true;
                return;
            } else {
                this.isChequeNumber = false;
            }
        }
        const formValue = this.paymentForm.value;
        const paymentData: PaymentData = Object.assign(formValue, {
            paymentDate: moment(formValue.paymentDate).format('YYYY-MM-DD'),
            purchase: {
                purchaseId: this.paymentData.purchaseId
            },
            bankAccount: this.paymentForm.value['bankAccount']
        });
        const paymentsCall = this.isEdit
            ? this.purchasePaymentService.updatePayment(null, paymentData)
            : this.purchasePaymentService.addPayment(paymentData);
        this.spinner.show();
        paymentsCall.subscribe(
            () => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                this.spinner.hide();
                console.log(error);
                if (error.status === 400) {
                    this.error = error.message;
                } else if (error.status === 406) {
                    this.error = error['error'].message;
                }
            }
        );
    }
}
