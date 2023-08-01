import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FinanceService } from '@finance-core';
import { SelectionType } from '@swimlane/ngx-datatable';
import { LookupCategory } from 'models';
import * as moment from 'moment';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { LookupService, RoleService } from 'projects/common/src/lib';
import { ClearPaymentComponent } from '../clear-payment/clear-payment.component';

@Component({
    selector: 'uncleard-fee-payment-list',
    templateUrl: './list.component.html',
    styleUrls: ['list.component.scss']
})
export class UnclearedFeePaymentListComponent implements OnInit {
    oneAtATime = true;
    customClass = 'customClass';
    financeData: any[] = [];
    selectedDates: any[] = [];
    selectedPayments: String[] = [];
    selected = [];
    clearanceStatus: String[] = ["UNCLEARED", "CLEARED"];
    paymentMethods: string[] = [];
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true
    };
    unclearedForm: FormGroup;
    unclearedFeePaymentModalRef: BsModalRef;
    SelectionType = SelectionType;
    status: string = "UNCLEARED";
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    @ViewChild('aksharTable') table: any;
    paymentlist: any = [];
    isOpen = false;
    columnMetaInfo: any;

    constructor(
        private financeService: FinanceService,
        private spinner: NgxSpinnerService,
        private lookupService: LookupService,
        private formBuilder: FormBuilder,
        private toastr: ToastrService,
        private modalService: BsModalService,
        private roleService: RoleService
    ) { }

    ngOnInit(): void {
        this.createForm();
        this.getPaymentMethods();
    }

    selectedPageChange = (): void => {
        this.financeData = [];
        this.getUnclearedFeePayments();
    }

    private createForm() {
        this.unclearedForm = this.formBuilder.group({
            clearanceStatus: ["UNCLEARED", [Validators.required]],
            fromDate: [moment(new Date()).subtract(1, 'months').format('DD-MMM-YYYY'), [Validators.required]],
            toDate: [new Date(), [Validators.required]],
            paymentMethod: []
        });
    }

    selectAllForDropdownItems(items: any[]) {
        let allSelect = items => {
            items.forEach(element => {
                element['selectedAllGroup'] = 'selectedAllGroup';
            });
        };

        allSelect(items);
    }

    private getPaymentMethods() {
        this.lookupService.lookup(LookupCategory.PAYMENT_METHOD).subscribe((x: string[]) => {
            this.paymentMethods = x;
            this.selectAllForDropdownItems(this.paymentMethods);
        });
    }

    public getUnclearedFeePayments() {
        this.selected = [];
        this.selectedPayments = this.unclearedForm.value['paymentMethod'];
        if (this.unclearedForm.value['fromDate'] == null) {
            this.toastr.error('Please select from date');
            return;
        }
        if (this.unclearedForm.value['toDate'] == null) {
            this.toastr.error('Please select to date');
            return;
        }
        if (this.unclearedForm.value['fromDate'] != null && this.unclearedForm.value['toDate'] != null) {
            if (this.unclearedForm.value['fromDate'] > this.unclearedForm.value['toDate']) {
                this.toastr.error('Please select start date less than end date');
                return;
            }
        }
        this.selectedDates = this.getDates(this.unclearedForm.value['fromDate'], this.unclearedForm.value['toDate']);
        const inputs = {
            clearanceStatus: this.unclearedForm.value['clearanceStatus'],
            fromDate: this.unclearedForm.value['fromDate'] ? moment(this.unclearedForm.value['fromDate']).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
            toDate: this.unclearedForm.value['toDate'] ? moment(this.unclearedForm.value['toDate']).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
            size: this.selectedPageSize ?? 10,
            page: 0
        }
        this.spinner.show();
        this.financeService.getUnclearedFeePayments(inputs, this.selectedPayments).subscribe((res) => {
            this.spinner.hide();
            this.financeData = res;
            this.calculateTotal();
            const responseLength = res ? res.length : 0;
            if (responseLength === (this.selectedPageSize ?? 10)) {
                this.pageSizes = [10, 20, 50, 100];
                this.selectedPageSize = responseLength;
            } else {
                this.pageSizes = [10, 20, 50, 100, responseLength];
                this.selectedPageSize = responseLength;
            }
        }, err => {
            console.log(err);
            this.spinner.hide();
            this.financeData = [];
        });
    }

    getFeeReportSummary(fee, payment) {
        // if (!payment.isOpen) {
        // payment.isOpen = !payment.isOpen;
        const inputs = {
            clearanceStatus: this.unclearedForm.value['clearanceStatus'],
            paymentMethod: payment.paymentMethod,
            paymentDate: fee.paymentDate,
        }
        this.spinner.show();
        this.financeService.feeStatusSummaryReport(inputs).subscribe(res => {
            this.spinner.hide();
            if (res && res.length > 0) {
                this.paymentlist = res;
            } else {
                this.paymentlist = [];
            }
        }, err => {
            this.spinner.hide();
            this.paymentlist = [];
        });
        // }
    }

    onAccordianClick(fee) {
        fee.isOpen = !fee.isOpen;
    }

    onInnerAccordian(event: boolean, pay, fee) {
        if (event) {
            this.getFeeReportSummary(fee, pay);
            pay.isOpen = true;
            this.financeData.forEach(ele => {
                ele.paymentMethodList.forEach(item => {
                    if (ele.paymentDate != fee.paymentDate) {
                        item.isOpen = false;
                    }
                })
            })
        }
    }

    getDates(startDate, endDate) {
        var dateArray = [];
        var currentDate = moment(startDate);
        var stopDate = moment(endDate);
        while (currentDate <= stopDate) {
            dateArray.push(moment(currentDate).format('YYYY-MM-DD'))
            currentDate = moment(currentDate).add(1, 'days');
        }
        return dateArray;
    }

    onSelect({ selected }) {
        this.selected.splice(0, this.selected.length);
        this.selected.push(...selected);
    }

    onStatusChange(event) {
        this.status = event;
    }

    clearFeePayment() {
        let initialState;
        const paymentData = { selected: this.selected };
        initialState = {
            listData: { ...paymentData },
        };

        this.unclearedFeePaymentModalRef = this.modalService.show(ClearPaymentComponent, { initialState, class: "modal-md" });
        this.unclearedFeePaymentModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getUnclearedFeePayments();
            }
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    calculateTotal() {
        if (this.financeData && this.financeData?.length) {
            this.financeData.forEach(f => {
                f.totalAmount = 0;
                if (f.paymentMethodList && f.paymentMethodList.length) {
                    f.paymentMethodList.forEach(p => {
                        p.totalAmount = 0;
                        if (p?.paymentList && p?.paymentList.length) {
                            p?.paymentList.forEach(pl => {
                                p.totalAmount += pl?.paymentAmount ? pl?.paymentAmount : 0;
                            })
                        }
                        f.totalAmount += p.totalAmount ? p.totalAmount : 0;
                    })
                }
            })
        }
    }

    setColumnConfig(column) {
        this.columnMetaInfo = column;
    }
}
