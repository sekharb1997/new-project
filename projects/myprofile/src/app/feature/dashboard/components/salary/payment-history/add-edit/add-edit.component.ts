import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FinanceService, PaymentHisotryService } from '@finance-core';
import { BankAccount, PaymentHisotry } from 'models';
import { BsDatepickerConfig, BsDatepickerViewMode } from 'ngx-bootstrap/datepicker';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { DateUtility } from "projects/common/src/public-api";
import { Subject } from 'rxjs';
import * as moment from 'moment';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { UserAuthService } from 'projects/common/src/lib';
import { PaymentHistoryMyProfileService } from 'projects/finance/src/app/core/service/payment-myprofile-history.service';
@Component({
    templateUrl: './add-edit.component.html',
    styleUrls: ['add-edit.component.scss']
})
export class AddEditPaymentHistoryComponent implements OnInit {
    paymentForm: FormGroup;
    isFormSubmitted: boolean;
    employeeName: string;
    paymentHistoryData: PaymentHisotry;
    onClose: Subject<boolean> = new Subject();
    minMode: BsDatepickerViewMode = 'month';
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true
    };
    bsMonthConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'MMM-YYYY',
        rangeInputFormat: 'MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true,
        minMode: this.minMode
    };
    isEdit: boolean;
    minDate: Date;
    error: string;
    employees: any = [];
    bankAccount: any = [];
    isAmount = false;

    constructor(private paymentHisotryService: PaymentHistoryMyProfileService,
        private formBuilder: FormBuilder,
        private financeService: FinanceService,
        private bsModalRef: BsModalRef,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService,
        private userService: UserAuthService) {
        this.loadEmployee();
        this.getBankAccounts();
    }

    ngOnInit() {
        this.isEdit = this.paymentHistoryData.empSalaryPaymentId ? true : false;
        this.createForm();
        this.setEmployeeProfile();
        if (this.isEdit) {
            this.setFormData();
        }
        this.minDate = new Date();
    }

    private createForm() {
        this.paymentForm = this.formBuilder.group({
            payrollMonth: ['', [Validators.required]],
            amount: [{ value: '', disabled: this.isEdit ? true : false }, Validators.required],
            description: [''],
            paymentDate: [new Date(), [Validators.required]],
            bankAccount: ['', [Validators.required]],
            paidBy: [this.userService.getEmployeeName(), [Validators.required]],
            employee: this.formBuilder.group({
                employeeProfileId: [null, [Validators.required]]
            }),
            empSalaryPaymentId: [null]
        });
    }

    private setFormData() {
        const paymentHistoryData: any = { ...this.paymentHistoryData };
        if (paymentHistoryData.payrollMonth) {
            paymentHistoryData.payrollMonth = DateUtility.stringToDate(paymentHistoryData.payrollMonth);
        }
        if (paymentHistoryData.paymentDate) {
            paymentHistoryData.paymentDate = new Date(paymentHistoryData.paymentDate);
        }
        if (paymentHistoryData.employeeProfileId) {
            paymentHistoryData.employee = {
                employeeProfileId: paymentHistoryData.employeeProfileId
            }
        }
        this.paymentForm.patchValue(paymentHistoryData);
    }

    setEmployeeProfile() {
        const paymentHistoryData: any = { ...this.paymentHistoryData };
        if (paymentHistoryData.employeeProfileId) {
            paymentHistoryData.employee = {
                employeeProfileId: paymentHistoryData.employeeProfileId
            }
        }
        this.paymentForm.patchValue(paymentHistoryData);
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

    loadEmployee() {
        this.spinner.show();
        this.financeService.getAllEmployees().subscribe(res => {
            if (res) {
                this.employees = res;
            }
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
        if (this.paymentForm.invalid) {
            return;
        }
        const formValue = this.paymentForm.value;
        if (!this.isEdit) {
            if (formValue['amount'] == null || formValue['amount'] == '') {
                this.isAmount = true;
                return;
            } else {
                this.isAmount = false;
            }
        } else {
            this.paymentForm.value['amount'] = this.paymentForm.controls['amount'].value;
        }
        const paymentData: PaymentHisotry = Object.assign(formValue, {
            paymentDate: moment(formValue.paymentDate).format('YYYY-MM-DD'),
            bankAccount: this.paymentForm.value['bankAccount'],
            payrollMonth: moment(formValue.payrollMonth).format('YYYY-MM'),
            amount: this.isEdit ? this.paymentForm.controls['amount'].value : formValue['amount'],
            paidBy: this.paymentForm.value['paidBy']
        });
        this.spinner.show();
        const paymentHistoryCall = this.isEdit
            ? this.paymentHisotryService.update(null, paymentData)
            : this.paymentHisotryService.add(paymentData);
        paymentHistoryCall.subscribe(
            () => {
                this.toastr.success('Request has been submitted successfully.','Success');
                this.spinner.hide();
            },
            (error) => {
                this.spinner.hide();
                if (error.status === 400) {
                    this.error = error.message;
                } else if (error.status === 406) {
                    this.error = error['error'].message;
                }
            }
        );
    }
}
