import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FinanceService } from '@finance-core';
import * as moment from 'moment';
import { BsDatepickerConfig, BsDatepickerViewMode } from 'ngx-bootstrap/datepicker';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DateUtility, ExcelExportService } from 'projects/common/src/lib';
import { SalaryStatementService } from '../../../core/service/salary-statement.service';

@Component({
    templateUrl: './view-payroll.component.html',
    styleUrls: ['view-payroll.component.scss']
})
export class ViewPayrollComponent implements OnInit {
    financeData: any = [];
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
    month: Date;
    paramsDate: string;

    constructor(
        private salaryStatementService: SalaryStatementService,
        private toastr: ToastrService,
        private spinner: NgxSpinnerService,
        private activedRoute: ActivatedRoute,
        private exportService: ExcelExportService) {

    }

    ngOnInit() {
        this.getQueryData();
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(params => {
            this.paramsDate = params.month;
            this.month = DateUtility.stringToDate(this.paramsDate);
            this.getViewPayroll();
        });
    }

    getViewPayroll() {
        this.financeData = [];
        let searchParams = {
            fromMonth: this.paramsDate ? this.paramsDate : this.month ? moment(this.month).format('YYYY-MM') : moment(new Date()).format('YYYY-MM'),
            toMonth: this.paramsDate ? this.paramsDate : this.month ? moment(this.month).format('YYYY-MM') : moment(new Date()).format('YYYY-MM')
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

    viewGeneratePayroll() {
        if (this.month == null) {
            this.toastr.error('Please select from month');
            return;
        }
        let searchParams = {
            fromMonth: moment(this.month).format('YYYY-MM'),
            toMonth: moment(this.month).format('YYYY-MM')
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

    download() {
        const data: any[] = this.financeData.map((x, index) => {
            const temp = {
                "S.No": index + 1,
                "ID": x.employeeProfile?.employeeProfileId,
                "Employee Name": x.employeeProfile?.fullName,
                "Designation": x.employeeProfile?.designation,
                "Department": x.employeeProfile?.department,
                "Total Earnings": x.totalEarnings,
                "Total Deductions": x.totalDeductions,
                "Net Payable": x.netPayable
            };
            return temp;
        })
        this.exportService.exportAsExcelFile(data, "Payrolls");
    }
}
