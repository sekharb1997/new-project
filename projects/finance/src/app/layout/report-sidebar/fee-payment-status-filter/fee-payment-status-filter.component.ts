import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { ToastrService } from 'ngx-toastr';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LookupCategory } from "models";
import * as moment from 'moment';
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { LookupService } from "projects/common/src/lib";

@Component({
    selector: 'fee-payment-status-filter',
    templateUrl: "./fee-payment-status-filter.component.html",
    styleUrls: ["fee-payment-status-filter.component.scss"],
})
export class FeePaymentStatusReportFilterComponent implements OnInit {

    @Output() reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
    unclearedReportForm: FormGroup;
    lookupCategory: any = LookupCategory;
    isFormSubmitted: boolean;
    clearanceStatus: String[] = ["UNCLEARED", "CLEARED"];
    paymentMethods: string[] = [];
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true
    };

    constructor(private toastr: ToastrService, private formBuilder: FormBuilder, private lookupService: LookupService) {
        this.createForm();
    }

    ngOnInit() {
        this.getPaymentMethods();
    }

    private getPaymentMethods() {
        this.lookupService.lookup(LookupCategory.PAYMENT_METHOD).subscribe((x: string[]) => {
            this.paymentMethods = x;
            this.selectAllForDropdownItems(this.paymentMethods);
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

    private createForm() {
        this.unclearedReportForm = this.formBuilder.group({
            clearanceStatus: ["UNCLEARED", [Validators.required]],
            dateRange: [null],
            paymentMethod: []
        });
    }

    getUnclearedFeePayments() {
        this.isFormSubmitted = true;
        if (this.unclearedReportForm.invalid) {
            return;
        }
        // if (this.unclearedReportForm.value['dateRange'] == null) {
        //     this.toastr.error('Please select date range');
        //     return;
        // }
        if (this.unclearedReportForm.value['paymentMethod'] == null) {
            this.toastr.error('Please select payment method');
            return;
        }
        this.reportClick.emit({
            clearanceStatus: this.unclearedReportForm.value['clearanceStatus'],
            dateRange: this.unclearedReportForm.value?.dateRange ? this.unclearedReportForm.value?.dateRange : null,
            // toDate: this.unclearedReportForm.value?.dateRange ? moment(this.unclearedReportForm.value?.dateRange?.[1]).format('YYYY-MM-DD') : null,
            paymentMethod: this.unclearedReportForm.value['paymentMethod']
        });
    }
}
