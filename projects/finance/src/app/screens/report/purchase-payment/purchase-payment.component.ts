import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { DatatableComponent } from '@swimlane/ngx-datatable';
import { LookupCategory } from 'models';
import * as moment from 'moment';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { CommonConstant, DateUtility, DefaultDateOption, ExcelExportService, LookupService } from 'projects/common/src/lib';
import { FinanceService } from '../../../core/service';

@Component({
    templateUrl: './purchase-payment.component.html',
    styleUrls: ['purchase-payment.component.scss']
})
export class PurchasePaymentReportComponent implements OnInit {
    financeData: any = [];
    loading: boolean;
    purchasePaymentForm: FormGroup;
    lookupCategory: any = LookupCategory;
    supplierlist: any = [];
    maxDate: Date = new Date();
    offset: number;
    total: number;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };
    search: { [key: string]: any } = {
        size: CommonConstant.defaultPageSize,
        page: 0
    };
    paramStartDate: string;
    paramEndDate: string;
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    @ViewChild('aksharTable') table: any;
    @ViewChild(DatatableComponent) datatable: DatatableComponent;

    constructor(
        private financeService: FinanceService,
        private formBuilder: FormBuilder,
        private toastr: ToastrService,
        private spinner: NgxSpinnerService,
        private activedRoute: ActivatedRoute,
        private exportService: ExcelExportService) {
    }

    ngOnInit() {
        this.createForm();
        this.getSupplierList();
        this.getQueryData();
    }

    selectedPageChange = () => {
        this.financeData = [];
        this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
        this.viewGeneratePurchasePayment();
    }

    private createForm() {
        this.purchasePaymentForm = this.formBuilder.group({
            supplierId: [null, [Validators.required]],
            fromDate: [null, [Validators.required]],
            toDate: [null, [Validators.required]]
        })
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(params => {
            this.paramStartDate = params.startDate;
            this.paramEndDate = params.endDate;
            this.purchasePaymentForm.patchValue({
                supplierId: parseInt(params.supplier),
                fromDate: new Date(params.startDate),
                toDate: new Date(params.endDate)
            });
            setTimeout(() => {
                this.viewGeneratePurchasePayment();
            }, 600);
        });
    }

    viewGeneratePurchasePayment() {
        if (this.purchasePaymentForm.value['supplierId'] == null) {
            this.toastr.error('Please select supplier');
            return;
        }
        if (this.purchasePaymentForm.value['fromDate'] == null) {
            this.toastr.error('Please select start date');
            return;
          }
      
          if (this.purchasePaymentForm.value['toDate'] == null) {
            this.toastr.error('Please select end date');
            return;
          }
      
          if (this.purchasePaymentForm.value['fromDate'] != null && this.purchasePaymentForm.value['toDate'] != null) {
            if (this.purchasePaymentForm.value['fromDate'] > this.purchasePaymentForm.value['toDate']) {
              this.toastr.error('Please select start date higher than end date');
              return;
            }
          }
        let params = {
            supplierId: this.purchasePaymentForm.value['supplierId'],
            fromDate: this.paramStartDate ? this.paramStartDate : this.purchasePaymentForm.value['fromDate'] ? moment(this.purchasePaymentForm.value['fromDate']).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
            toDate: this.paramEndDate ? this.paramEndDate : this.purchasePaymentForm.value['toDate'] ? moment(this.purchasePaymentForm.value['toDate']).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD')
        };
        const searchParams = Object.assign(this.search, params);
        this.spinner.show();
        this.financeService.purchasePayementHistory(searchParams).subscribe((res: any) => {
            this.spinner.hide();
            this.financeData = res['content'];
            this.total = res['totalElements'];
            this.paramStartDate = '';
            const responseLength = res.content.length;
            if (responseLength <= (this.selectedPageSize ?? 10)) {
                this.pageSizes = [10, 20, 50, 100];
                this.selectedPageSize = responseLength;
            } else {
                this.pageSizes = [10, 20, 50, 100, responseLength];
                this.selectedPageSize = responseLength;
            }
            this.paramEndDate = '';
        }, err => {
            this.spinner.hide();
            if (err.status == 406) {
                this.financeData = [];
                this.total = 0;
            }
        });
    }

    getSupplierList() {
        this.financeService.getSupplierList().subscribe((res) => {
            this.spinner.hide();
            this.supplierlist = res;
        }, err => {
            this.spinner.hide();
            if (err.status == 406) {
                this.supplierlist = [];
            }
        });
    }

    export() {
        let params = {
            supplierId: this.purchasePaymentForm.value['supplierId'],
            fromDate: this.paramStartDate ? this.paramStartDate : this.purchasePaymentForm.value['fromDate'] ? moment(this.purchasePaymentForm.value['fromDate']).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
            toDate: this.paramEndDate ? this.paramEndDate : this.purchasePaymentForm.value['toDate'] ? moment(this.purchasePaymentForm.value['toDate']).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD')
        };
        this.search.size = this.total;
        this.search.page = 0;
        const searchParams = Object.assign(this.search, params);
        this.spinner.show();
        this.financeService.purchasePayementHistory(searchParams).subscribe((res: any) => {
            this.spinner.hide();
            this.financeData = res['content'];
            this.total = res['totalElements'];
            this.paramStartDate = '';
            this.paramEndDate = '';
        const data: any[] = this.financeData.map((x, index) => {
            const temp = {
                "S.No": index + 1,
                "Item Name": x['purchase'].itemType,
                "Description": x["purchase"].description,
                "Amount": x["purchase"].amount,
                "Payment Date": moment(x["paymentDate"]).format('YYYY-MM-DD'),
                "Payment Description": x["paymentDescription"],
                "Payment Amount": x["amount"],
                "Payment Method": x["paymentMethod"]
            };
            return temp;
        });
        this.exportService.exportAsExcelFile(data, "Purchase Payments");
        this.search.size = 10;
        }, err => {
            this.spinner.hide();
            if (err.status == 406) {
                this.financeData = [];
                this.total = 0;
            }
        });
    }

    filterData() {
        if(this.datatable) {
            this.datatable.offset = 0;
        }
        this.search.page = 0;
        this.offset = 0;
        this.viewGeneratePurchasePayment();
    }


    private filter() {
        this.setPage({ offset: 0 });
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.viewGeneratePurchasePayment();
    }

    onSort(event) {
        const sort = event.sorts[0];
        this.search.orderBy = sort.prop;
        this.search.direction = sort.dir;
        this.setPage({ offset: 0 });
    }
}
