import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { BsDatepickerConfig, BsDatepickerViewMode } from 'ngx-bootstrap/datepicker';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FinanceService } from "../../../core/service";
import { BankAccount } from "models";
import { DateUtility } from "projects/common/src/lib";

@Component({
    selector: 'bank-statement-filter',
    templateUrl: "./bank-statement-filter.component.html",
    styleUrls: ["bank-statement-filter.component.scss"],
})
export class BankStatementReportFilterComponent implements OnInit {

    @Output() reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
    frmPayrollReport: FormGroup;
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true
    };
    minStartDate: Date;
    maxDate = new Date();
    bankaccounts: BankAccount[] = [];

    constructor(private toastr: ToastrService, private formBuilder: FormBuilder, private financeService: FinanceService) {
        this.createForm();
        this.getBankAccounts();
    }

    ngOnInit() {

    }

    getBankAccounts() {
        this.financeService.getSchoolBankAccounts().subscribe((bankAccount: BankAccount[]) => {
            if (bankAccount) {
                this.bankaccounts = bankAccount;
            }
        });
    }

    onBankAccountChange(item) {
        this.minStartDate = DateUtility.stringToDate(item.accountStartDate);
    }

    private createForm() {
        this.frmPayrollReport = this.formBuilder.group({
            dateRange: [null, [Validators.required]],
            bankAccount: [null, [Validators.required]]
        })
    }

    viewBankStatement() {
        if (this.frmPayrollReport.invalid) {
            return;
        }
        if (this.frmPayrollReport.value.dateRange == null) {
            this.toastr.error('Please select date range');
            return;
        }
        this.reportClick.emit({
            dateRange: this.frmPayrollReport.value?.dateRange ? this.frmPayrollReport.value?.dateRange : null,
            // endDate: moment(this.frmPayrollReport.value?.dateRange?.[1]).format('YYYY-MM-DD'),
            bankAccount: this.frmPayrollReport.value.bankAccount,
            accountStartDate: this.minStartDate ? moment(this.minStartDate).format('YYYY-MM-DD') : null
        });
    }
}
