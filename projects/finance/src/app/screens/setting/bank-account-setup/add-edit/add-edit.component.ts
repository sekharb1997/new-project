import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { BankAccounts } from "models";
import { NgxSpinnerService } from 'ngx-spinner';
import { BankAccountService } from "projects/finance/src/app/core/service/bank-account.service";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { DateUtility } from "projects/common/src/lib";
import * as moment from 'moment';
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit.component.html",
    styleUrls: ["add-edit.component.scss"],
})
export class AddEditBankAccountComponent implements OnInit {
    bankAccountList: BankAccounts[];
    financeData: BankAccounts;
    onClose: Subject<boolean> = new Subject();
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true
    };
    bankAccountForm: FormGroup;
    isFormSubmitted: boolean;
    isEdit: boolean;
    error: string;

    constructor(
        private bankAccountService: BankAccountService,
        private bsModalRef: BsModalRef, private formBuilder: FormBuilder, private spinner: NgxSpinnerService,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.isEdit = this.financeData && this.financeData.bankAccountId ? true : false;
        if (this.isEdit) {
            this.setFormData();
        }
    }

    private createForm() {
        this.bankAccountForm = this.formBuilder.group({
            bankAccountId: [0],
            accountNickName: [''],
            bankName: ['', [Validators.required]],
            accountNumber: ['', [Validators.required]],
            accountStartDate: [new Date(), [Validators.required]],
            initialBalance: ['', [Validators.required]],
            ifscCode: ['', [Validators.required]],
            isActive: [true]
        });
    }

    get isActive() {
        return this.bankAccountForm.get("isActive").value;
    }

    private setFormData() {
        const bankAccountData: any = { ...this.financeData };
        const data = {
            bankAccountId: bankAccountData.bankAccountId,
            accountNickName: bankAccountData.accountNickName,
            bankName: bankAccountData.bankName,
            accountNumber: bankAccountData.accountNumber,
            accountStartDate: bankAccountData.accountStartDate ? DateUtility.stringToDate(bankAccountData.accountStartDate) : '',
            initialBalance: bankAccountData.initialBalance,
            ifscCode: bankAccountData.ifscCode,
            isActive: bankAccountData.isActive == 'Y' ? true : false
        };
        this.bankAccountForm.patchValue(data);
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
        if (this.bankAccountForm.invalid) {
            return;
        }
        const formValue = this.bankAccountForm.value;
        formValue['isActive'] = formValue['isActive'] ? 'Y' : 'N';
        formValue['accountStartDate'] = moment(formValue.accountStartDate).format('YYYY-MM-DD');
        this.spinner.show();
        const bankRequestCall = this.isEdit
            ? this.bankAccountService.update(null, formValue)
            : this.bankAccountService.add(formValue);
        bankRequestCall.subscribe(
            () => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                this.spinner.hide();
                if (error.status === 400) {
                    this.error = error['error'].message;
                } else if (error.status === 406) {
                    this.error = error['error'].message;
                }
            }
        );
    }
}
