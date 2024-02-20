import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonConstant } from '@finance-core';
import * as moment from 'moment';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DateUtility, ExcelExportService, RoleService } from 'projects/common/src/lib';
import { OtherExpenseIncomeService } from 'projects/finance/src/app/core/service/other-expense-income.service';
import { AddEditOtherExpenseIncomeComponent } from '../add-edit/add-edit.component';

@Component({
    selector: 'other-expense-income',
    templateUrl: './list.component.html',
    styleUrls: ['list.component.scss']
})
export class OtherExpenseIncomeListComponent implements OnInit {
    @Input() employeeProfileId: number;
    listData: any = [];
    otherIncomeExpenseForm: FormGroup;
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true
    };
    search: { [key: string]: any } = {
        direction: "desc",
        size: CommonConstant.defaultPageSize,
        page: 0,
    };
    otherExpenseIncomeModalRef: BsModalRef;
    categorylist: number[] = [];
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    total: number;
    isCategory = false;

    @ViewChild('aksharTable') table: any;
    // fromDate: any;
    // toDate: any;

    constructor(
        private otherExpenseIncomeService: OtherExpenseIncomeService,
        private exportService: ExcelExportService,
        private toastr: ToastrService,
        private modalService: BsModalService,
        private spinner: NgxSpinnerService,
        private formBuilder: FormBuilder,
        private roleService: RoleService
    ) {

    }

    ngOnInit() {
        this.createForm();
    }

    selectedPageChange = (): void => {
        this.listData = [];
        this.filterExpenseIncome();
    }

    private createForm() {
        // this.fromDate = moment(new Date()).subtract(1, 'months').format('YYYY-MM-DD');
        // this.toDate = moment(new Date()).format('YYYY-MM-DD');
        this.otherIncomeExpenseForm = this.formBuilder.group({
            startDate: [moment(new Date()).subtract(1, 'months').format('DD-MMM-YYYY'), [Validators.required]],
            endDate: [new Date(), [Validators.required]]
        });
    }

    // onStartValueChange(event) {
    //     console.log(event)
    //     this.fromDate = moment(event).format('YYYY-MM-DD');
    //     this.toDate = this.toDate;
    // }

    // onEndValueChange(event) {
    //     console.log(event);
    //     this.fromDate = this.fromDate;
    //     this.toDate = moment(event).format('YYYY-MM-DD');

    // }

    categoryChangedMultiple(item: number[]) {
        this.categorylist = item;
    }

    onCategoryNoData(event) {
        this.isCategory = event;
    }

    filterExpenseIncome() {
        if (this.categorylist == null || this.categorylist.length == 0) {
            this.toastr.error('Please select category');
            return;
        }
        if (this.otherIncomeExpenseForm.value['startDate'] == null) {
            this.toastr.error('Please select start date');
            return;
        }
        if (this.otherIncomeExpenseForm.value['endDate'] == null) {
            this.toastr.error('Please select end date');
            return;
        }
        if (this.otherIncomeExpenseForm.value['startDate'] != null && this.otherIncomeExpenseForm.value['endDate'] != null) {
            if (this.otherIncomeExpenseForm.value['startDate'] > this.otherIncomeExpenseForm.value['endDate']) {
                this.toastr.error('Please select start date less than end date');
                return;
            }
        }
        const searchParams = {
            subCategoryIdList: this.categorylist,
            startDate: this.otherIncomeExpenseForm.value['startDate'] ? moment(this.otherIncomeExpenseForm.value['startDate']).format('YYYY-MM-DD') : moment(new Date()).subtract(1, 'months').format('YYYY-MM-DD'),
            endDate: this.otherIncomeExpenseForm.value['endDate'] ? moment(this.otherIncomeExpenseForm.value['endDate']).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
        };

        this.spinner.show();
        this.otherExpenseIncomeService.getOtherExpenseIncome(searchParams, this.search).subscribe((res) => {
            this.spinner.hide();
            this.listData = res['content'];
            this.total = res['totalElements'];
            const responseLength = res['content'].length;
            if (responseLength === (this.selectedPageSize ?? 10)) {
                this.pageSizes = [10, 20, 50, 100];
                this.selectedPageSize = responseLength;
            } else {
                this.pageSizes = [10, 20, 50, 100, responseLength];
                this.selectedPageSize = responseLength;
            }
        }, err => {
            this.spinner.hide();
            if (err.status == 406) {
                this.listData = [];
            }
        });
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.filterExpenseIncome();
    }

    deleteOtherExpenseIncome(rowIndex: number, otherIncomeExpenseId: number) {
        this.otherExpenseIncomeService.removeByParams({ otherIncomeExpenseId: otherIncomeExpenseId }).subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.listData.splice(rowIndex, 1);
        });
    }

    addEditOtherExpenseIncome(rowIndex?: number, otherIncomeExpenseId?: number) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {
            const incomeExpenseData = this.listData[rowIndex];
            initialState = {
                listData: { ...incomeExpenseData },
            };
        } else {
            const incomeExpenseData = { otherIncomeExpenseId: otherIncomeExpenseId };
            initialState = {
                listData: { ...incomeExpenseData },
            };
        }

        this.otherExpenseIncomeModalRef = this.modalService.show(AddEditOtherExpenseIncomeComponent, { initialState, class: "modal-lg" });
        this.otherExpenseIncomeModalRef.content.onClose.subscribe((result) => {
            if (result) {
                // this.filterExpenseIncome();
                if (this.categorylist != null && this.categorylist.length != 0) {
                    const searchParams = {
                        subCategoryIdList: this.categorylist,
                        startDate: this.otherIncomeExpenseForm.value['startDate'] ? moment(this.otherIncomeExpenseForm.value['startDate']).format('YYYY-MM-DD') : moment(new Date()).subtract(1, 'months').format('YYYY-MM-DD'),
                        endDate: this.otherIncomeExpenseForm.value['endDate'] ? moment(this.otherIncomeExpenseForm.value['endDate']).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
                    };

                    this.spinner.show();
                    this.otherExpenseIncomeService.getOtherExpenseIncome(searchParams, this.search).subscribe((res) => {
                        this.spinner.hide();
                        this.listData = res['content'];
                        const responseLength = res['content'].length;
                        if (responseLength === (this.selectedPageSize ?? 10)) {
                            this.pageSizes = [10, 20, 50, 100];
                            this.selectedPageSize = responseLength;
                        } else {
                            this.pageSizes = [10, 20, 50, 100, responseLength];
                            this.selectedPageSize = responseLength;
                        }
                    }, err => {
                        this.spinner.hide();
                        if (err.status == 406) {
                            this.listData = [];
                        }
                    });
                }
            }
        });
    }

    export() {
        if (this.categorylist == null || this.categorylist.length == 0) {
            this.toastr.error('Please select category');
            return;
        }
        if (this.otherIncomeExpenseForm.value['startDate'] == null) {
            this.toastr.error('Please select start date');
            return;
        }
        if (this.otherIncomeExpenseForm.value['endDate'] == null) {
            this.toastr.error('Please select end date');
            return;
        }
        if (this.otherIncomeExpenseForm.value['startDate'] != null && this.otherIncomeExpenseForm.value['endDate'] != null) {
            if (this.otherIncomeExpenseForm.value['startDate'] > this.otherIncomeExpenseForm.value['endDate']) {
                this.toastr.error('Please select start date less than end date');
                return;
            }
        }

        const searchParams = {
            subCategoryIdList: this.categorylist,
            startDate: this.otherIncomeExpenseForm.value['startDate'] ? moment(this.otherIncomeExpenseForm.value['startDate']).format('YYYY-MM-DD') : moment(new Date()).subtract(1, 'months').format('YYYY-MM-DD'),
            endDate: this.otherIncomeExpenseForm.value['endDate'] ? moment(this.otherIncomeExpenseForm.value['endDate']).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
        };
        this.search.size = this.total;
        this.search.page = 0;

        this.spinner.show();
        this.otherExpenseIncomeService.getOtherExpenseIncome(searchParams, this.search).subscribe((res) => {
            this.spinner.hide();
            const data: any[] = res['content'].map((x, index) => {
                const temp = {
                    "S.No": index + 1,
                    "Transaction Date": moment(x["transactionDate"]).format('YYYY-MM-DD'),
                    "Category": x["category"].categoryName,
                    "Sub Category": x["subCategory"].subCategoryName,
                    "Type": x["itemType"],
                    "Description": x["description"],
                    "Amount": x["amount"],
                    "Payment Method": x["paymentMethod"],
                    "Cheque Number": x["chequeNumber"],
                    "Reference Number": x["paymentRefNumber"]
                };
                return temp;
            });
            this.exportService.exportAsExcelFile(data, "Other Income / Expense");
            this.search.size = 10;
            this.search.page = 1;
            this.selectedPageSize = 10;
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
