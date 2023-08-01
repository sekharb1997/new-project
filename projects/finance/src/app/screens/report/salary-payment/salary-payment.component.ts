import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import * as moment from 'moment';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DateUtility, ExcelExportService } from 'projects/common/src/lib';
import { SalaryPaymentReportService } from '../../../core/service/salary-payment-report.service';

@Component({
    templateUrl: './salary-payment.component.html',
    styleUrls: ['salary-payment.component.scss']
})
export class SalaryPaymentReportComponent implements OnInit {
    financeData: any = [];
    salaryPaymentForm: FormGroup;
    loading: boolean;
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true
    };
    paramStartDate: any;
    paramEndDate: any;
    dateRange: any;
    search = {
        direction: "desc",
        size: 10,
        page: 0,
    };
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    @ViewChild('aksharTable') table: any;
    total: number;

    constructor(
        private salaryPaymentReportService: SalaryPaymentReportService,
        private toastr: ToastrService,
        private spinner: NgxSpinnerService,
        private activedRoute: ActivatedRoute,
        private exportService: ExcelExportService,
        private formBuilder: FormBuilder) {

    }

    ngOnInit() {
        this.createForm();
        this.getQueryData();
    }

    selectedPageChange = (): void => {
        this.financeData = [];
        this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
        this.viewGenerateSalaryPayment();
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.viewGenerateSalaryPayment();
    }

    private createForm() {
        this.salaryPaymentForm = this.formBuilder.group({
            // dateRange: [moment(new Date()).startOf('month').format('DD-MMM-YYYY'), [Validators.required]],
            dateRange: [new Date(), [Validators.required]]
        });
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(params => {
            this.paramStartDate = params.dateRange ? new Date(params.dateRange[0]) : null;
            this.paramEndDate = params.dateRange ? new Date(params.dateRange[1]) : null;
            this.dateRange = this.paramStartDate && this.paramEndDate ? [this.paramStartDate, this.paramEndDate] : null;

            this.salaryPaymentForm = this.formBuilder.group({
                dateRange: [this.dateRange, [Validators.required]],
                // endDate: [DateUtility.stringToDate(this.paramEndDate), [Validators.required]]
            });
            this.get();
        });
    }

    get() {
        this.financeData = [];
        let searchParams = {
            startDate: this.salaryPaymentForm.value['dateRange']?.[0] ? moment(this.salaryPaymentForm.value['dateRange']?.[0]).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
            endDate: this.salaryPaymentForm.value['dateRange']?.[1] ? moment(this.salaryPaymentForm.value['dateRange']?.[1]).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
            
            // startDate: this.paramStartDate ? this.paramStartDate : this.salaryPaymentForm.value['dateRange']?.[0] ? moment(this.salaryPaymentForm.value['dateRange']?.[0]).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
            // endDate: this.paramEndDate ? this.paramEndDate : this.salaryPaymentForm.value['dateRange']?.[1] ? moment(this.salaryPaymentForm.value['dateRange']?.[1]).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD')
        };

        if (searchParams.startDate == null || searchParams.endDate == null) {
            this.toastr.error('Please select date range');
            return;
        }

        // if (searchParams.endDate == null) {
        //     this.toastr.error('Please select end date');
        //     return;
        // }

        // if (searchParams.startDate != null && searchParams.endDate != null) {
        //     if (searchParams.startDate > searchParams.endDate) {
        //         this.toastr.error('Please select start date higher than end date');
        //         return;
        //     }
        // }

        this.spinner.show();
        searchParams = { ...searchParams, ...this.search };
        this.salaryPaymentReportService.salaryPayementHistory(searchParams).subscribe((res) => {
            this.spinner.hide();
            this.total = res.totalElements;
            this.financeData = res.content;
            const responseLength = res?.content?.length;
            if (responseLength) {
                if (responseLength === (this.selectedPageSize ?? 10)) {
                    this.pageSizes = [10, 20, 50, 100];
                    this.selectedPageSize = responseLength;
                } else {
                    if (res.totalElements) {
                        this.pageSizes = [10, 20, 50, 100, responseLength];
                        this.selectedPageSize = responseLength;
                    }
                }
            }
        }, err => {
            this.spinner.hide();
            if (err.status == 406) {
                this.financeData = [];
            }
        });
    }

    viewGenerateSalaryPayment() {
        if (this.salaryPaymentForm.value['dateRange'] == null) {
            this.toastr.error('Please select date range');
            return;
        }

        // if (this.salaryPaymentForm.value['endDate'] == null) {
        //     this.toastr.error('Please select end date');
        //     return;
        // }

        // if (this.salaryPaymentForm.value['startDate'] != null && this.salaryPaymentForm.value['endDate'] != null) {
        //     if (this.salaryPaymentForm.value['startDate'] > this.salaryPaymentForm.value['endDate']) {
        //         this.toastr.error('Please select start date higher than end date');
        //         return;
        //     }
        // }

        let searchParams = {
            startDate: this.salaryPaymentForm.value['dateRange'] && this.salaryPaymentForm.value['dateRange']?.[0] ? moment(this.salaryPaymentForm.value['dateRange']?.[0]).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
            endDate: this.salaryPaymentForm.value['dateRange'] && this.salaryPaymentForm.value['dateRange']?.[1] ? moment(this.salaryPaymentForm.value['dateRange']?.[1]).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD')
        };
        searchParams = { ...searchParams, ...this.search };
        this.spinner.show();
        this.salaryPaymentReportService.salaryPayementHistory(searchParams).subscribe((res) => {
            this.total = res.totalElements;
            this.spinner.hide();
            this.financeData = res.content;
            const responseLength = res?.content?.length ?? this.financeData.length;
            if (responseLength) {
                if (responseLength === (this.selectedPageSize ?? 10)) {
                    this.pageSizes = [10, 20, 50, 100];
                    this.selectedPageSize = responseLength;
                } else {
                    if (res.totalElements) {
                        this.pageSizes = [10, 20, 50, 100, responseLength];
                        this.selectedPageSize = responseLength;
                    }
                }
            }
        }, err => {
            this.spinner.hide();
            if (err.status == 406) {
                this.financeData = [];
            }
        });
    }

    export() {
        if (this.salaryPaymentForm.value['dateRange'] == null) {
            this.toastr.error('Please select date range');
            return;
        }

        let searchParams = {
            startDate: this.salaryPaymentForm.value['dateRange'] && this.salaryPaymentForm.value['dateRange']?.[0] ? moment(this.salaryPaymentForm.value['dateRange']?.[0]).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
            endDate: this.salaryPaymentForm.value['dateRange'] && this.salaryPaymentForm.value['dateRange']?.[1] ? moment(this.salaryPaymentForm.value['dateRange']?.[1]).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD')
        };
        this.search.size = this.total;
        this.search.page = 0;
        searchParams = { ...searchParams, ...this.search };
        this.spinner.show();
        this.salaryPaymentReportService.salaryPayementHistory(searchParams).subscribe((res) => {
            this.spinner.hide();
            const data: any[] = res.content.map((x, index) => {
                const temp = {
                    "S.No": index + 1,
                    "Employee Name": x?.employee?.fullName,
                    "Description": x["description"],
                    "Amount": x["amount"],
                    "Payment Date": moment(x["paymentDate"]).format('DD-MMM-YYYY'),
                    "Paid By": x["paidBy"]
                };
                return temp;
            });
            this.exportService.exportAsExcelFile(data, "Salary Payments");
            this.search.size = 10;
        }, err => {
            this.spinner.hide();
            if (err.status == 406) {
                this.financeData = [];
            }
        });
    }
}
