import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Transaction } from 'models';
import { Subject } from 'rxjs';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { TransactionsService, TransactionStatus, } from '@library-core';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { DateUtility, DefaultDateOption } from 'projects/common/src/public-api';

@Component({
    templateUrl: './edit-transactions-popup.component.html',
    styleUrls: ['edit-transactions-popup.component.scss']
})

export class EditTransactionsPopupComponent implements OnInit {

    transactions: Transaction;
    onClose: Subject<boolean> = new Subject();
    frmTransaction: FormGroup;
    isFormSubmitted: boolean;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption
    };

    constructor(private formBuilder: FormBuilder, private bsModalRef: BsModalRef,
        private transactionsService: TransactionsService) {
        this.createForm();
    }

    ngOnInit() {
        this.setFormData();
    }

    private createForm() {
        this.frmTransaction = this.formBuilder.group({
            actualReturnDate: [new Date(), [Validators.required]],
            expectedReturnDate: [new Date(), [Validators.required]],
            issueDate: [new Date(), [Validators.required]],
            remarks: ''
        })
    }

    private setFormData() {
        const transactions: any = { ...this.transactions };
        if (transactions.actualReturnDate) {
            transactions.actualReturnDate = DateUtility.stringToDate(transactions.actualReturnDate);
        }
        if (transactions.issueDate) {
            transactions.issueDate = DateUtility.stringToDate(transactions.issueDate);
        }
        if (transactions.expectedReturnDate) {
            transactions.expectedReturnDate = DateUtility.stringToDate(transactions.expectedReturnDate);
        }
        if (this.transactions.txnStatus === TransactionStatus.Issued) {
            this.frmTransaction.controls['actualReturnDate'].setValidators([]);
        }

        this.frmTransaction.patchValue(transactions);
    }

    close() {
        this.bsModalRef.hide();
    }

    save() {
        this.isFormSubmitted = true;
        if (this.frmTransaction.invalid) {
            return;
        }
        const formValue = this.frmTransaction.value;
        const transactions = Object.assign(this.transactions, formValue, {
            issueDate: DateUtility.dateToString(formValue.issueDate),
            actualReturnDate: formValue.actualReturnDate ? DateUtility.dateToString(formValue.actualReturnDate) : null,
            expectedReturnDate: DateUtility.dateToString(formValue.expectedReturnDate)

        })
        this.transactionsService.update(this.transactions.id, transactions).subscribe(() => {
            this.onClose.next(true);
            this.close();
        })
    }

}
