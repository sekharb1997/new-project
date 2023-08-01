import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { BsDatepickerConfig, BsDatepickerViewMode } from 'ngx-bootstrap/datepicker';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
    selector: 'view-payroll-filter',
    templateUrl: "./view-payroll-filter.component.html",
    styleUrls: ["view-payroll-filter.component.scss"],
})
export class ViewPayrollReportFilterComponent implements OnInit {

    @Output()reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
    frmPayrollReport: FormGroup;
    minMode: BsDatepickerViewMode = 'month';
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'MMM-YYYY',
        rangeInputFormat: 'MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true,
        minMode: this.minMode
    };

    constructor(private toastr: ToastrService, private formBuilder: FormBuilder) {
        this.createForm();
    }

    ngOnInit() {
      
    }

    private createForm() {
        this.frmPayrollReport = this.formBuilder.group({
            month: [new Date(), [Validators.required]]
        })
    }
    
    viewGeneratePayroll() {
        if (this.frmPayrollReport.invalid) {
            return;
        }
        const formValue = this.frmPayrollReport.value;
        if (formValue.month == null) {
            this.toastr.error('Please select from month');
            return;
        }
        this.reportClick.emit({
            month: moment(formValue.month).format('YYYY-MM')
        });
    }
}
