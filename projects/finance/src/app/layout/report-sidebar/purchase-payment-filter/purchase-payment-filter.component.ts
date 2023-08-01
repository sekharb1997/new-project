import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { ToastrService } from 'ngx-toastr';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LookupCategory } from "models";
import { FinanceService } from "../../../core/service";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { DefaultDateOption } from "projects/common/src/lib";
import * as moment from 'moment';

@Component({
    selector: 'purchase-payment-filter',
    templateUrl: "./purchase-payment-filter.component.html",
    styleUrls: ["purchase-payment-filter.component.scss"],
})
export class PurchasePaymentReportFilterComponent implements OnInit {

    @Output() reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
    frmPayrollReport: FormGroup;
    lookupCategory: any = LookupCategory;
    isFormSubmitted: boolean;
    supplierlist: any = [];
    maxDate: Date = new Date();
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption
    };

    constructor(private toastr: ToastrService, private formBuilder: FormBuilder, private financeService: FinanceService) {
        this.createForm();
        this.getSupplierList();
    }

    ngOnInit() {

    }

    private createForm() {
        this.frmPayrollReport = this.formBuilder.group({
            supplier: [null, [Validators.required]],
            dateRange: [new Date(), [Validators.required]],
        })
    }

    getSupplierList() {
        this.financeService.getSupplierList().subscribe((res) => {
            this.supplierlist = res;
        }, err => {
            if (err.status == 406) {
                this.supplierlist = [];
            }
        });
    }

    viewGeneratePurchasePayment() {
        this.isFormSubmitted = true;
        if (this.frmPayrollReport.invalid) {
            return;
        }
        if (this.frmPayrollReport.value.supplier == null) {
            this.toastr.error('Please select supplier');
            return;
        }
        if (this.frmPayrollReport.value.dateRange == null) {
            this.toastr.error('Please select date range');
            return;
        }
        this.reportClick.emit({
            supplier: this.frmPayrollReport.value.supplier,
            startDate: moment(this.frmPayrollReport.value?.dateRange?.[0]).format('YYYY-MM-DD'),
            endDate: moment(this.frmPayrollReport.value?.dateRange?.[1]).format('YYYY-MM-DD'),
        });
    }
}
