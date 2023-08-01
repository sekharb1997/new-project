import { Component, Output, EventEmitter } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { NgxSpinnerService } from "ngx-spinner";
import { Finance, SalaryStatementData } from "models";
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { BsDatepickerConfig, BsDatepickerViewMode } from 'ngx-bootstrap/datepicker';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { PayrollMonthComponent } from '../payroll-month/payroll-month.component';
import { GeneratePayrollService } from '../../../core/service/generate-payroll.service';
import { SalaryStatementService } from '../../../core/service/salary-statement.service';
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { RecordSalaryPaymentComponent } from "../record-salary-payment/record-salary-payment.component";
import { RoleService } from "projects/common/src/lib";

@Component({
    templateUrl: "./generate-payroll.component.html",
    styleUrls: ["generate-payroll.component.scss"],
})
export class GeneratePayrollComponent {
    financeData: SalaryStatementData[] = [];
    loading: boolean;
    minMode: BsDatepickerViewMode = 'month';
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'MMM-YYYY',
        rangeInputFormat: 'MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true,
        minMode: this.minMode
    };
    total: number;
    payrollMonth: Date;
    payrollModalRef: BsModalRef;
    recordSalaryPaymentModalRef: BsModalRef;
    generatePayrollForm: FormGroup;

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private spinner: NgxSpinnerService,
        private salaryStatementService: SalaryStatementService,
        private modalService: BsModalService,
        private toastr: ToastrService,
        private formBuilder: FormBuilder,
        private roleService: RoleService
    ) {
    }

    ngOnInit() {
        this.createForm();
        this.get();
    }

    private createForm() {
        this.generatePayrollForm = this.formBuilder.group({
            month: [new Date(), [Validators.required]]
        });
        this.payrollMonth = this.generatePayrollForm.value['month'];
    }

    private get() {
        this.financeData = [];
        let searchParams = {
            fromMonth: this.generatePayrollForm.value['month'] ? moment(this.generatePayrollForm.value['month']).format('YYYY-MM') : moment(new Date()).format('YYYY-MM'),
            toMonth: this.generatePayrollForm.value['month'] ? moment(this.generatePayrollForm.value['month']).format('YYYY-MM') : moment(new Date()).format('YYYY-MM')
        };
        this.spinner.show();
        this.salaryStatementService.get(searchParams).subscribe((res) => {
            this.spinner.hide();
            this.financeData = res;
        }, err => {
            this.spinner.hide();
            if (err.status == 406) {
                this.financeData = [];
            }
        });
    }

    onStartDateChange(){
        if (this.generatePayrollForm.value['month'] != null) {
            this.payrollMonth = this.generatePayrollForm.value['month'];
        }
    }

    viewGeneratePayroll() {
        if (this.generatePayrollForm.value['month'] == null) {
            this.toastr.error('Please select from month');
            return;
        }
        let searchParams = {
            fromMonth: moment(this.generatePayrollForm.value['month']).format('YYYY-MM'),
            toMonth: moment(this.generatePayrollForm.value['month']).format('YYYY-MM')
        };
        this.spinner.show();
        this.salaryStatementService.get(searchParams).subscribe((res) => {
            this.spinner.hide();
            this.financeData = res;
        }, err => {
            this.spinner.hide();
            if (err.status == 406) {
                this.financeData = [];
            }
        });
    }

    generatePayroll() {
        let initialState;
        const salaryData = this.financeData;
        salaryData['payrollMonth'] = this.generatePayrollForm.value['month'];
        if(this.financeData && this.financeData.length > 0){
            salaryData['isRegenerate'] = true;
        } else {
            salaryData['isRegenerate'] = false;
        }
        initialState = {
            financeData: { ...salaryData },
        };
        this.payrollModalRef = this.modalService.show(PayrollMonthComponent, { initialState, class: "modal-lg" });
        this.payrollModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.get();
            }
        });
    }

    recordSalaryPayments() {
        let initialState;
        const salaryData = { payrollMonth: moment(this.generatePayrollForm.value['month']).format('YYYY-MM') };
        initialState = {
            financeData: { ...salaryData },
        };
        this.recordSalaryPaymentModalRef = this.modalService.show(RecordSalaryPaymentComponent, { initialState, class: "modal-xl" });
        this.recordSalaryPaymentModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.get();
            }
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
