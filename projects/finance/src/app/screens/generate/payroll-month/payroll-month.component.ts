import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FinanceService } from '@finance-core';
import { PayrollGenerateData } from 'models';
import { BsDatepickerConfig, BsDatepickerViewMode } from 'ngx-bootstrap/datepicker';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { DateUtility, DefaultDateOption } from "projects/common/src/public-api";
import { Subject } from 'rxjs';
import * as moment from 'moment';
import { NgxSpinnerService } from 'ngx-spinner';
import { GeneratePayrollService } from '../../../core/service/generate-payroll.service';
import { ToastrService } from 'ngx-toastr';

@Component({
    templateUrl: './payroll-month.component.html',
    styleUrls: ['payroll-month.component.scss']
})
export class PayrollMonthComponent implements OnInit {
    payrollMonthForm: FormGroup;
    isFormSubmitted: boolean;
    isDisplay: boolean = false;
    financeData: PayrollGenerateData;
    onClose: Subject<boolean> = new Subject();
    minMode: BsDatepickerViewMode = 'month';
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'MMM-YYYY',
        rangeInputFormat: 'MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true,
        minMode: this.minMode
    };
    isEdit: boolean;
    minDate: Date;
    error: string;
    componentData: String[];

    constructor(private generatePayrollService: GeneratePayrollService, private formBuilder: FormBuilder, private bsModalRef: BsModalRef, private spinner: NgxSpinnerService,private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        if (this.financeData) {
            this.setFormData();
        } 
        this.minDate = new Date();
    }

    private createForm() {
        this.payrollMonthForm = this.formBuilder.group({
            payrollMonth: [new Date(), [Validators.required]]
        });
    }

    private setFormData() {
        const payrollGenerateData: any = { ...this.financeData };
        if(payrollGenerateData.isRegenerate) {
            this.isDisplay = true;
        } else {
            this.isDisplay = false;
        }
        if (payrollGenerateData.payrollMonth) {
            payrollGenerateData.payrollMonth = DateUtility.stringToDate(payrollGenerateData.payrollMonth);
        }
        this.payrollMonthForm.patchValue(payrollGenerateData);
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        this.isFormSubmitted = true;
        if (this.payrollMonthForm.invalid) {
            return;
        }
        const formValue = this.payrollMonthForm.value;
        const payrollGenerateData: PayrollGenerateData = Object.assign(formValue, {
            payrollMonth: moment(formValue.payrollMonth).format('YYYY-MM')
        });
        this.spinner.show();
        const payrollGenerateCall = this.generatePayrollService.generatePayroll(payrollGenerateData);
        payrollGenerateCall.subscribe(
            () => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                console.log(error);
                this.spinner.hide();
                if (error.status === 400) {
                    this.error = error['error'].message;
                } else if (error.status === 406) {
                    this.error = error['error'].message;
                }
            }
        );
    }
}
