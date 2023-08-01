import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CommonConstant } from '@finance-core';
import { BankAccount } from 'models';
import * as moment from 'moment';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DateUtility, ExcelExportService } from 'projects/common/src/lib';
import { BankStatementService, FinanceService } from '../../../core/service';

@Component({
    templateUrl: './bank-statement.component.html',
    styleUrls: ['bank-statement.component.scss']
})
export class BankStatementReportComponent implements OnInit {
    bankStatementForm: FormGroup;
    financeData: any = [];
    bankaccounts: BankAccount[] = [];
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
    minStartDate: Date;
    maxDate = new Date();
    balance: number = 0;

    totalBalance: number = 0;
    currentPage: number;
    total: number;
    limit: number = 10;
    size: number;
    search: { [key: string]: any } = {
        direction: "desc",
        size: CommonConstant.defaultPageSize,
        page: 0
      };
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    @ViewChild('aksharTable') table: any;

    constructor(
        private bankStatementService: BankStatementService,
        private financeService: FinanceService,
        private formBuilder: FormBuilder,
        private toastr: ToastrService,
        private spinner: NgxSpinnerService,
        private activedRoute: ActivatedRoute,
        private exportService: ExcelExportService) {

    }

    ngOnInit() {
        this.createForm();
        this.getQueryData();
        this.currentPage = 1;
    }

    selectedPageChange = () => {
        this.financeData = [];
        this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
        this.get();
    }

    private createForm() {
        this.bankStatementForm = this.formBuilder.group({
            dateRange: [new Date(), [Validators.required]],
            bankAccount: [null, [Validators.required]]
        });
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(params => {
            this.paramStartDate = params.dateRange ? new Date(params.dateRange[0]) : null;
            this.paramEndDate = params.dateRange ? new Date(params.dateRange[1]) : null;
            this.dateRange = this.paramStartDate && this.paramEndDate ? [this.paramStartDate, this.paramEndDate] : null;
            
            this.bankStatementForm.patchValue({
                bankAccount: parseInt(params.bankAccount),
                dateRange: this.dateRange,
                // endDate: new Date(params.endDate)
            });
            // this.bankStatementForm = this.formBuilder.group({
            //     startDate: [DateUtility.stringToDate(this.paramStartDate), [Validators.required]],
            //     endDate: [DateUtility.stringToDate(this.paramEndDate), [Validators.required]],
            //     bankAccount: [parseInt(params.bankAccount), [Validators.required]]
            // });
            this.getBankAccounts();
            setTimeout(() => {
                this.minStartDate = DateUtility.stringToDate(params.accountStartDate);
                this.get();
            }, 500);
        });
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
        this.bankStatementForm.get('dateRange').setValue(null);
        // this.bankStatementForm.get('endDate').setValue(null);
    }

    onStartDateChange() {
        if (this.bankStatementForm.value['bankAccount'] != null && this.bankStatementForm.value['dateRange'] != null) {
            this.getBalance();
        }
    }

    getBalance() {
        this.bankStatementService.getBalance(moment(this.bankStatementForm.value['dateRange']?.[0]).format('YYYY-MM-DD'), this.bankStatementForm.value['bankAccount']).subscribe(res => {
            if (res) {
                this.balance = res['balance'];
            }
        });
    }

    get() {
        this.financeData = [];
        let searchParams = {
            bankAccountId: this.bankStatementForm.value['bankAccount'],
            startDate: this.bankStatementForm.value['dateRange']?.[0] ? moment(this.bankStatementForm.value['dateRange']?.[0]).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
            endDate: this.bankStatementForm.value['dateRange']?.[1] ? moment(this.bankStatementForm.value['dateRange']?.[1]).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
            ...this.search
        };

        if (this.bankStatementForm.value['bankAccount'] == null) {
            this.toastr.error('Please select bank account');
            return;
        }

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
        this.bankStatementService.bankStatements(searchParams).subscribe((res: any) => {
            this.spinner.hide();
            this.financeData = res;
            this.total = res?.length;
            if (this.financeData && this.financeData.length > 0) {
                this.financeData.forEach(item => {
                    let balance = 0;
                    if (item.creditAmount) {
                        balance = (this.balance + item.creditAmount);
                    } else if (item.debitAmount) {
                        balance = (this.balance - item.debitAmount);
                    }
                    this.totalBalance += balance;
                });
            }
            const responseLength = res  && res.length > 0 ? res.length : 0;
            if (responseLength <= (this.selectedPageSize ?? 10)) {
                this.pageSizes = [10, 20, 50, 100];
                this.selectedPageSize = responseLength;
            } else {
                this.pageSizes = [10, 20, 50, 100, responseLength];
                this.selectedPageSize = responseLength;
            }
        }, err => {
            this.spinner.hide();
            if (err.status == 406) {
                this.financeData = [];
                this.total = 0;
            }
        });
    }

    viewGenerateBankStatement() {
        if (this.bankStatementForm.value['bankAccount'] == null) {
            this.toastr.error('Please select bank account');
            return;
        }

        if (this.bankStatementForm.value['dateRange'] == null) {
            this.toastr.error('Please select date range');
            return;
        }

        // if (this.bankStatementForm.value['endDate'] == null) {
        //     this.toastr.error('Please select end date');
        //     return;
        // }

        // if (this.bankStatementForm.value['startDate'] != null && this.bankStatementForm.value['endDate'] != null) {
        //     if (this.bankStatementForm.value['startDate'] > this.bankStatementForm.value['endDate']) {
        //         this.toastr.error('Please select start date higher than end date');
        //         return;
        //     }
        // }

        let searchParams = {
            bankAccountId: this.bankStatementForm.value['bankAccount'],
            startDate: this.bankStatementForm.value['dateRange'] && this.bankStatementForm.value['dateRange']?.[0] ? moment(this.bankStatementForm.value['dateRange']?.[0]).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
            endDate: this.bankStatementForm.value['dateRange'] && this.bankStatementForm.value['dateRange']?.[1] ? moment(this.bankStatementForm.value['dateRange']?.[1]).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD')
        };
        this.spinner.show();
        this.bankStatementService.bankStatements(searchParams).subscribe((res) => {
            this.spinner.hide();
            this.financeData = res;
            this.total = this.financeData && this.financeData.length > 0 ? this.financeData.length : 0;
            if (this.financeData && this.financeData.length > 0) {
                this.financeData.forEach(item => {
                    let balance = 0;
                    if (item.creditAmount) {
                        balance = (this.balance + item.creditAmount);
                    } else if (item.debitAmount) {
                        balance = (this.balance - item.debitAmount);
                    }
                    this.totalBalance += balance;
                });
            }
            const responseLength = res  && res.length > 0 ? res.length : 0;
            if (responseLength <= (this.selectedPageSize ?? 10)) {
                this.pageSizes = [10, 20, 50, 100];
                this.selectedPageSize = responseLength;
            } else {
                this.pageSizes = [10, 20, 50, 100, responseLength];
                this.selectedPageSize = responseLength;
            }
        }, err => {
            this.spinner.hide();
            if (err.status == 406) {
                this.financeData = [];
                this.total = 0;
            }
        });
    }

    export() {
        this.search.size = this.total;
        let searchParams = {
            bankAccountId: this.bankStatementForm.value['bankAccount'],
            startDate: this.bankStatementForm.value['dateRange']?.[0] ? moment(this.bankStatementForm.value['dateRange']?.[0]).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
            endDate: this.bankStatementForm.value['dateRange']?.[1] ? moment(this.bankStatementForm.value['dateRange']?.[1]).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
            ...this.search
        };

        if (this.bankStatementForm.value['bankAccount'] == null) {
            this.toastr.error('Please select bank account');
            return;
        }

        if (searchParams.startDate == null || searchParams.endDate == null) {
            this.toastr.error('Please select date range');
            return;
        }
        this.bankStatementService.bankStatements(searchParams).subscribe((res: any) => {
            this.spinner.hide();
            this.financeData = res;
            this.total = res?.length;
            const data: any[] = this.financeData.map((x, index) => {
                // let balance;
                // if (x.creditAmount) {
                //     balance = (this.balance + x.creditAmount);
                // } else if (x.debitAmount) {
                //     balance = (this.balance - x.debitAmount);
                // }
                const temp = {
                    "S.No": index + 1,
                    "Description": x["description"],
                    "Transaction Date": moment(x["transactionDate"]).format('YYYY-MM-DD'),
                    "Credit": x["creditAmount"],
                    "Debit": x["debitAmount"],
                    "Balance": x['balance']
                };
                return temp;
            });
            this.exportService.exportAsExcelFile(data, "Bank Statements");
            this.search.size = 10;
        }, err => {
            this.spinner.hide();
            if (err.status == 406) {
                this.financeData = [];
                this.total = 0;
            }
        });

        
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        // this.get();
    }

    onSort(event) {
        const sort = event.sorts[0];
        this.search.orderBy = sort.prop;
        this.search.direction = sort.dir;
        this.setPage({ offset: 0 });
    }

    onFooterPage(pageNum) {
        pageNum = pageNum['page'];
        this.currentPage = pageNum;
        this.table.offset = pageNum - 1;
        this.table.pageSize = 10;
    }
}
