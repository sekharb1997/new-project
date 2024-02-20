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
    templateUrl: './add-edit.component.html',
    styleUrls: ['add-edit.component.scss']
})
export class AddEditOtherExpenseIncomeComponent implements OnInit {
    otherExpenseIncomeForm: FormGroup;
    isFormSubmitted: boolean;
    listData: OtherExpenseIncomeData;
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
    bankAccount: any = [];
    paymentMethods: string[] = ['Cash', 'Cheque', 'Online'];
    categorylist: number;
    typeData: string[] = ['Income', 'Expense'];
    category: any = {};
    subCategory: any = {};
    isCategory = false;
    isChequeNumber = false;

    constructor(private otherExpenseIncomeService: OtherExpenseIncomeService,
        private formBuilder: FormBuilder, private bsModalRef: BsModalRef,
        private financeService: FinanceService, private spinner: NgxSpinnerService,
        private toastr: ToastrService) {
        this.createForm();
        this.getBankAccounts();
    }

    ngOnInit() {
        this.isEdit = this.listData.otherIncomeExpenseId ? true : false;
        if (this.isEdit) {
            this.setFormData();
        }
    }

    private createForm() {
        this.otherExpenseIncomeForm = this.formBuilder.group({
            itemType: ['Income', [Validators.required]],
            paymentMethod: ['', [Validators.required]],
            amount: ['', [Validators.required]],
            description: [''],
            transactionDate: [new Date(), [Validators.required]],
            bankAccount: ['', Validators.required],
            chequeNumber: [''],
            paymentRefNumber: [''],
            otherIncomeExpenseId: [null]
        });
    }

    // categoryChanged(item: number) {
    //     this.categorylist = item;
    // }

    onCategoryNoData(event) {
        this.isCategory = event;
    }

    categoryChanged(event: any) {
        if (event?.subCategoryList && event?.subCategoryList.length > 0) {
            event = event?.subCategoryList[0];
            if (event?.categoryId) {
                this.category = {
                    id: event?.categoryId,
                    subCategoryList: null,
                    isActive: event?.isActive
                };
                this.isCategory = false;
            } else {
                this.category = {};
            }
            if (event?.id) {
                this.subCategory = {
                    "id": event?.id,
                    "schoolCd": event?.schoolCd,
                    "categoryId": event?.categoryId,
                    "subCategoryName": event?.subCategoryName,
                    "isActive": event?.isActive
                };
            } else {
                this.subCategory = {};
            }
        } else {
            console.log(event?.subCategoryList?.length)
            if(event?.subCategoryList?.length == 0) {
                this.isCategory = true;
            } else {
                if (event?.categoryId) {
                    this.category = {
                        id: event?.categoryId,
                        subCategoryList: null,
                        isActive: event?.isActive
                    };
                    this.isCategory = false;
                } else {
                    this.category = {};
                }
                if (event?.id) {
                    this.subCategory = {
                        "id": event?.id,
                        "schoolCd": event?.schoolCd,
                        "categoryId": event?.categoryId,
                        "subCategoryName": event?.subCategoryName,
                        "isActive": event?.isActive
                    };
                } else {
                    this.subCategory = {};
                }
            }
            
        }
    }

    private setFormData() {
        const listData: any = { ...this.listData };
        if (listData.transactionDate) {
            listData.transactionDate = DateUtility.stringToDate(listData.transactionDate);
        }
        if (listData.category) {
            this.categorylist = parseInt(listData.category.id);
        }
        this.otherExpenseIncomeForm.patchValue(listData);
    }

    private getBankAccounts() {
        this.spinner.show();
        this.financeService.getSchoolBankAccounts().subscribe((bankAccount: BankAccount[]) => {
            this.bankAccount = bankAccount;
            this.spinner.hide();
        },
            error => {
                this.spinner.hide();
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
        if (this.categorylist == null) {
            this.isCategory = true;
            return;
        }
        if (this.otherExpenseIncomeForm.invalid) {
            return;
        }
        if(this.otherExpenseIncomeForm.value['paymentMethod'] && this.otherExpenseIncomeForm.value['paymentMethod'] == 'Cheque') {
            if(this.otherExpenseIncomeForm.value['chequeNumber'] == null || this.otherExpenseIncomeForm.value['chequeNumber'] == '') {
                this.isChequeNumber = true;
                return;
            } else {
                this.isChequeNumber = false;
            }
        }

        const formValue = this.otherExpenseIncomeForm.value;
        formValue['category'] = this.category;
        formValue['subCategory'] = this.subCategory;

        const otherExpenseIncomeData: OtherExpenseIncomeData = Object.assign(formValue, {
            transactionDate: moment(formValue.transactionDate).format('YYYY-MM-DD'),
            bankAccount: formValue.bankAccount
        });
        const otherExpenseIncomeCall = this.isEdit
            ? this.otherExpenseIncomeService.update(null, otherExpenseIncomeData)
            : this.otherExpenseIncomeService.add(otherExpenseIncomeData);
        otherExpenseIncomeCall.subscribe(
            () => {
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                if (error.status === 400) {
                    this.error = error['error'].message;
                } else if (error.status === 406) {
                    this.error = error['error'].message;
                }
            }
        );
    }
}
