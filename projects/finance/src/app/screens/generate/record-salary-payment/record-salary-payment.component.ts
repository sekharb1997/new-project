import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FinanceService } from '@finance-core';
import { BankAccount, EmployeeBasicInfo, PayrollGenerateData } from 'models';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject, Observable, concat, of } from "rxjs";
import { distinctUntilChanged, tap, switchMap, catchError, debounceTime, filter } from "rxjs/operators";
import { NgxSpinnerService } from 'ngx-spinner';
import { SelectionType } from '@swimlane/ngx-datatable';
import { SearchService } from 'projects/security/src/app/core';
import { EmployeeService } from '@hr-core';
import { ToastrService } from 'ngx-toastr';

@Component({
    templateUrl: './record-salary-payment.component.html',
    styleUrls: ['record-salary-payment.component.scss']
})
export class RecordSalaryPaymentComponent implements OnInit {
    recordSalaryPaymentForm: FormGroup;
    isFormSubmitted: boolean;
    financeData: PayrollGenerateData;
    onClose: Subject<boolean> = new Subject();
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true
    };
    minDate: Date;
    error: string;
    selectedEmployee: string;
    bankAccount: any = [];
    listData: any[] = [];
    payrollMonth: any;
    SelectionType = SelectionType;
    selected = [];
    editing = {};
    isEdit: boolean = true;
    employee$: Observable<any>;
    employeeLoading = false;
    employeeInput$ = new Subject<string>();

    constructor(
        private financeService: FinanceService,
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private spinner: NgxSpinnerService,
        private searchService: SearchService,
        private employeeService: EmployeeService,
        private toastr: ToastrService) {
        this.createForm();
        this.getBankAccounts();
        this.loadEmployee();
    }

    ngOnInit() {
        if (this.financeData) {
            this.setFormData();
            this.getOutStandingSalaryPayment();
        }
        this.minDate = new Date();
    }

    private createForm() {
        this.recordSalaryPaymentForm = this.formBuilder.group({
            bankAccount: ['', [Validators.required]],
            paymentDate: [new Date(), [Validators.required]],
            paidBy: [null, [Validators.required]],
            description: ['']
        });
    }

    private setFormData() {
        const payrollGenerateData: any = { ...this.financeData };
        if (payrollGenerateData.payrollMonth) {
            this.payrollMonth = payrollGenerateData.payrollMonth;
        }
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

    getOutStandingSalaryPayment() {
        this.spinner.show();
        this.financeService.getOutStandingSalaryPayment(this.payrollMonth).subscribe(res => {
            this.spinner.hide();
            if (res) {
                this.listData = res;
            }
        },
            error => {
                this.spinner.hide();
            });
    }

    loadEmployee() {
        this.employee$ = concat(
            of([]), // default items
            this.employeeInput$.pipe(
                filter((res) => (res || "").length > 0),
                debounceTime(500),
                distinctUntilChanged(),
                tap(() => (this.employeeLoading = true)),
                switchMap((search) =>
                    this.searchService.employee(search).pipe(
                        catchError(() => of([])),
                        tap(() => (this.employeeLoading = false))
                    )
                )
            )
        );
        this.employeeService.allEmployee({ isActive: "Y", size: 50 }).subscribe(res => {
            this.employee$ = concat(
                of(res['content']), // default items
                this.employeeInput$.pipe(
                    filter((res) => (res || "").length > 0),
                    debounceTime(500),
                    distinctUntilChanged(),
                    tap(() => (this.employeeLoading = true)),
                    switchMap((search) =>
                        this.searchService.employee(search).pipe(
                            catchError(() => of([])),
                            tap(() => (this.employeeLoading = false))
                        )
                    )
                )
            );
        });
    }

    setEmployeeBasicInfo(item) {
        this.selectedEmployee = item.firstName + ' ' + item.lastName;
    }

    employeeTrackByFn(item: EmployeeBasicInfo) {
        return item.firstName + ' ' + item.lastName;
    }

    onSelect({ selected }) {
        if (selected) {
            this.selected.splice(0, this.selected.length);
            this.selected.push(...selected);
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
        if (this.recordSalaryPaymentForm.invalid) {
            return;
        }
        const formValue = this.recordSalaryPaymentForm.value;
        formValue['paidBy'] = this.selectedEmployee;
        if (this.selected && this.selected.length > 0) {
            this.selected.forEach(item => {
                item['paidBy'] = formValue['paidBy'];
                item['payrollMonth'] = this.payrollMonth;
                item['bankAccount'] = formValue['bankAccount'];
                item['paymentDate'] = formValue['paymentDate'];
                item['description'] = formValue['description'];
                if (item['balanceAmount'] > 0) {
                    item['amount'] = item['balanceAmount'];
                }
            });
        } else {
            this.toastr.error('Please select to record payment', 'Error');
        }
        this.spinner.show();
        const recordSalaryPaymentCall = this.financeService.addEmployeeSalaryPayment(this.selected);
        recordSalaryPaymentCall.subscribe(
            () => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                console.log(error);
                this.spinner.hide();
                if (error.status === 400) {
                    this.toastr.error('Payment not recorded. Please try again later', 'Error');
                    this.error = error['error'].message;
                } else if (error.status === 406) {
                    this.toastr.error('Payment not recorded. Please try again later', 'Error');
                    this.error = error['error'].message;
                }
            }
        );
    }

    updateValue(event, cell, rowIndex) {
        this.editing[rowIndex + '-' + cell] = false;
        this.listData[rowIndex][cell] = event.target.value;
        this.listData = [...this.listData];
    }

    cancel(cell, rowIndex) {
        this.isEdit = true;
        this.editing[rowIndex + '-' + cell] = false;
    }
}
