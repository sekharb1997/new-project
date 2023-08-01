import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { TransactionsService, } from '@library-core';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { DateUtility, DefaultDateOption } from 'projects/common/src/public-api';
import { Transaction } from 'models';

@Component({
    templateUrl: './return-book-popup.component.html',
    styleUrls: ['return-book-popup.component.scss']
})

export class ReturnBookPopupComponent implements OnInit {

    transactions: Transaction;
    onClose: Subject<boolean> = new Subject();
    frmReturnBook: FormGroup;
    isFormSubmitted: boolean;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption
    };

    constructor(private formBuilder: FormBuilder, private bsModalRef: BsModalRef,
        private transactionsService: TransactionsService) {
        this.createForm();
    }

    private createForm() {
        this.frmReturnBook = this.formBuilder.group({
            actualReturnDate: [new Date(), [Validators.required]],
            remarks: ''
        })
    }

    ngOnInit() {
        this.setFormValue();
    }

    private setFormValue() {
        const data = {
            remarks: this.transactions.remarks
        }

        this.frmReturnBook.patchValue(data);
    }

    close() {
        this.bsModalRef.hide();
    }

    save() {
        this.isFormSubmitted = true;
        if (this.frmReturnBook.invalid) {
            return;
        }
        const formValue = this.frmReturnBook.value;
        const transactions = Object.assign(this.transactions, formValue, {
            actualReturnDate: DateUtility.dateToString(formValue.actualReturnDate)
        })

        this.transactionsService.returnBook(transactions).subscribe(() => {
            this.onClose.next(true);
            this.close();
        })
    }

}
