import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { BsDatepickerConfig, BsDatepickerViewMode } from 'ngx-bootstrap/datepicker';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
    selector: 'salary-payment-filter',
    templateUrl: "./salary-payment-filter.component.html",
    styleUrls: ["salary-payment-filter.component.scss"],
})
export class SalaryPaymentReportFilterComponent implements OnInit {

    @Output() reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
    frmPayrollReport: FormGroup;
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true
    };

    constructor(private toastr: ToastrService, private formBuilder: FormBuilder) {
        this.createForm();
    }

    ngOnInit() {

    }

    private createForm() {
        this.frmPayrollReport = this.formBuilder.group({
            dateRange: [null, [Validators.required]],
        })
    }

    viewGeneratePayroll() {
        if (this.frmPayrollReport.invalid) {
            return;
        }
        // const formValue = this.frmPayrollReport.value;
        // if (formValue.startDate == null) {
        //     this.toastr.error('Please select start date');
        //     return;
        // }
        // if (formValue.endDate == null) {
        //     this.toastr.error('Please select end date');
        //     return;
        // }
        // if (formValue.startDate != null && formValue.endDate != null) {
        //     if (formValue.startDate > formValue.endDate) {
        //         this.toastr.error('Please select start date higher than end date');
        //         return;
        //     }
        // }
        if (this.frmPayrollReport.value.dateRange == null) {
            this.toastr.error('Please select date range');
            return;
        }
        this.reportClick.emit({
            dateRange: this.frmPayrollReport.value?.dateRange ? this.frmPayrollReport.value?.dateRange : null,
            // endDate: moment(this.frmPayrollReport.value?.dateRange?.[1]).format('YYYY-MM-DD')
        });

        // this.reportClick.emit({
        //     startDate: moment(formValue.startDate).format('YYYY-MM-DD'),
        //     endDate: moment(formValue.endDate).format('YYYY-MM-DD')
        // });
    }
}
