import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { FinanceService } from '@finance-core';
import { LookupCategory } from 'models';
import * as moment from 'moment';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { NgxSpinnerService } from 'ngx-spinner';
import { CommonUtility, ExcelExportService, LookupService } from 'projects/common/src/lib';

@Component({
    selector: 'fee-payment-status-list',
    templateUrl: './fee-payment-status.component.html',
    styleUrls: ['fee-payment-status.component.scss']
})
export class FeePaymentStatusListComponent implements OnInit {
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
    dateRange: any;
    paramEndDate: any;
    paramStartDate: any;
    columnMetaInfo: any;
    paymentlist: any = [];
    isOpen = false;

    constructor(
        private financeService: FinanceService,
        private spinner: NgxSpinnerService,
        private lookupService: LookupService,
        private formBuilder: FormBuilder,
        private activedRoute: ActivatedRoute,
        private exportService: ExcelExportService
    ) { }

    ngOnInit(): void {
        this.createForm();
        this.getQueryData();
        this.getPaymentMethods();
    }

    private createForm() {
        this.unclearedForm = this.formBuilder.group({
            clearanceStatus: ["UNCLEARED", [Validators.required]],
            dateRange: [new Date(), [Validators.required]],
            // toDate: [new Date(), [Validators.required]],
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

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(params => {
            this.paramStartDate = params.dateRange ? new Date(params.dateRange[0]) : null;
            this.paramEndDate = params.dateRange ? new Date(params.dateRange[1]) : null;
            this.dateRange = this.paramStartDate && this.paramEndDate ? [this.paramStartDate, this.paramEndDate] : null;
            this.unclearedForm = this.formBuilder.group({
                dateRange: [this.dateRange, [Validators.required]],
                // toDate: [DateUtility.stringToDate(this.paramEndDate), [Validators.required]],
                clearanceStatus: [params.clearanceStatus, [Validators.required]],
                paymentMethod: [params.paymentMethod, [Validators.required]]
            });
            setTimeout(() => {
                this.getUnclearedFeePayments();
            }, 200);
        });
    }

    private getPaymentMethods() {
        this.lookupService.lookup(LookupCategory.PAYMENT_METHOD).subscribe((x: string[]) => {
            this.paymentMethods = x;
            this.selectAllForDropdownItems(this.paymentMethods);
        });
    }

    onStatusChange() {
        this.unclearedForm.get('paymentMethod').setValue([]);
        this.unclearedForm.get('dateRange').setValue(null);
        this.financeData = [];
    }

    public getUnclearedFeePayments() {
        this.selected = [];
        this.selectedPayments = this.unclearedForm.value['paymentMethod'];
        // if (this.unclearedForm.value['fromDate'] == null) {
        //     this.toastr.error('Please select from date');
        //     return;
        // }
        // if (this.unclearedForm.value['toDate'] == null) {
        //     this.toastr.error('Please select to date');
        //     return;
        // }
        // if (this.unclearedForm.value['fromDate'] != null && this.unclearedForm.value['toDate'] != null) {
        //     if (this.unclearedForm.value['fromDate'] > this.unclearedForm.value['toDate']) {
        //         this.toastr.error('Please select start date less than end date');
        //         return;
        //     }
        // }
        this.selectedDates = this.getDates(this.unclearedForm.value['fromDate'], this.unclearedForm.value['toDate']);
        const inputs = {
            clearanceStatus: this.unclearedForm.value['clearanceStatus'],
            fromDate: this.unclearedForm.value['dateRange'] ? moment(this.unclearedForm.value['dateRange']?.[0]).format('YYYY-MM-DD') : null,
            toDate: this.unclearedForm.value['dateRange'] ? moment(this.unclearedForm.value['dateRange']?.[1]).format('YYYY-MM-DD') : null,
        }
        this.spinner.show();
        this.financeService.getUnclearedFeePayments(inputs, this.selectedPayments).subscribe((res) => {
            this.spinner.hide();
            this.financeData = res;
            this.calculateTotal();
        }, err => {
            console.log(err);
            this.spinner.hide();
            if (err.status == 406) {
                this.financeData = [];
            }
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
        if(event) {
            pay.isOpen = true;
            this.financeData.forEach(ele => {
                ele.paymentMethodList.forEach(item=> {
                    if(ele.paymentDate != fee.paymentDate) {
                        item.isOpen = false;
                    }
                })
            })
        }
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

    export() {
        const excelData = [];
        if (this.financeData && this.financeData?.length) {
            this.financeData.forEach(f => {
                if (f.paymentMethodList && f.paymentMethodList.length) {
                    f.paymentMethodList.forEach(p => {
                        if (p?.paymentList && p?.paymentList.length) {
                            p?.paymentList.forEach(pl => {
                                excelData.push(pl);
                            })
                        }
                    })
                }
            })
        }
        if (excelData && excelData.length > 0) {
            const data = CommonUtility.exportExcelDataGenerator(excelData, this.columnMetaInfo);
            this.exportService.exportAsExcelFile(data, "Fee Payment By Status");
            // const data: any[] = excelData.map((x, index) => {
            //     const temp = {
            //         "S.No": index + 1,
            //         "Student Name": x["student"]['firstName'] + '' + x["student"]['lastName'],
            //         "Class": x['student'].classroom?.courseName,
            //         "Section": x['student']?.classroom?.classroomName,
            //         "Roll Number": x['student']['rollNbr'],
            //         "Admission Number": x['student']['admissionNumber'],
            //         "Fee Head/Term": x['headName'] + '/' + x['termName'],
            //         "Invoice Number": x['invoiceNumber'],
            //         "Amount Paid": x['paymentAmount'],
            //         "Cheque/Reference Number": x['checkNbr'] ? x['checkNbr'] : x['paymentReferenceNbr'],
            //         "Received By": x['receivedBy'],
            //         "Payment Source": x['paymentSource'],
            //         "Payment Date": x['paymentDate'] ? moment(x['paymentDate']).format('YYYY-MM-DD') : '',
            //         "Payment Method": x['paymentMethod'],
            //         "Transaction Status": x['transactionStatus'],
            //         "Clearance Status": x['clearanceStatus'] == 'CLEARED' ? x['clearanceStatus'] + ' ' + moment(x['paymentClearedDate']).format('YYYY-MM-DD') + ' | ' + x['clearedBy'] : x['clearanceStatus']
            //     };
            //     return temp;
            // });
            // this.exportService.exportAsExcelFile(data, "Fee Payment By Status");
        }
    }
    setColumnConfig(column) {
        this.columnMetaInfo = column;
    }
}
