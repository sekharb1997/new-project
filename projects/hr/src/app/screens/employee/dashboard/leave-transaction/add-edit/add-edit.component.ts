import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LeaveService } from '@hr-core';
import { LeaveTransaction, LookupCategory } from 'models';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DateUtility, DefaultDateOption, LookupService } from "projects/common/src/public-api";
import { Subject } from 'rxjs';

@Component({
    templateUrl: './add-edit.component.html',
    styleUrls: ['add-edit.component.scss']
})
export class AddEditEmployeeDashboardLeaveTransactionComponent implements OnInit {
    leaveTrasactionForm: FormGroup;
    isFormSubmitted: boolean;
    lookupCategory: any = LookupCategory;
    employeeName: string;
    leaveTransactionData: LeaveTransaction;
    onClose: Subject<boolean> = new Subject();
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };
    isEdit: boolean;
    isDebit: boolean;
    minDate: Date;
    error: string;
    isExpiryMonth: boolean = true;
    leaveOptions: any[] = [];
    carryFarwardOptions: string[] = ["Yes", "No"];
    expiryMonthOptions: string[] = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];

    constructor(
        private leaveService: LeaveService,
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private spinner: NgxSpinnerService,
        private lookupService: LookupService,
        private toastr: ToastrService) {
        this.createForm();
        this.getLeaveTypes();
    }

    ngOnInit() {
        this.isEdit = this.leaveTransactionData.id ? true : false;
        if (this.isEdit) {
            this.setFormData();
        } else {
            this.setEmployeeProfile();
        }
        this.minDate = new Date();
    }

    getLeaveTypes() {
        this.lookupService.lookup(LookupCategory.Leave).subscribe((x) => {
            this.leaveOptions = x;
        });
    }

    private createForm() {
        this.leaveTrasactionForm = this.formBuilder.group({
            leaveType: [null, [Validators.required]],
            transactionDate: [new Date(), [Validators.required]],
            remarks: [''],
            expiryMonth: [0],
            carryFarwardInd: ["No", [Validators.required]],
            credit: [1, [Validators.required, Validators.min(1)]],
            employeeProfile: this.formBuilder.group({
                employeeProfileId: [null, [Validators.required]]
            }),
            id: [""]
        });
    }

    private setFormData() {
        const leaveTransactionData: any = { ...this.leaveTransactionData };
        if (leaveTransactionData.transactionDate) {
            leaveTransactionData.transactionDate = DateUtility.stringToDate(leaveTransactionData.transactionDate);
        }
        if (leaveTransactionData.debit) {
            this.isDebit = true;
        } else {
            this.isDebit = false;
        }
        this.leaveTrasactionForm.patchValue(leaveTransactionData);
    }

    setEmployeeProfile() {
        const leaveTransactionData: any = { ...this.leaveTransactionData };
        if (leaveTransactionData.employeeProfileId) {
            leaveTransactionData.employeeProfile = {
                employeeProfileId: leaveTransactionData.employeeProfileId
            }
        }
        this.leaveTrasactionForm.patchValue(leaveTransactionData);
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    onCarryForwardChange(event) {
        if (event === 'No') {
            this.isExpiryMonth = true;
        } else {
            this.isExpiryMonth = false;
        }
    }

    save() {
        this.isFormSubmitted = true;
        if (this.leaveTrasactionForm.invalid) {
            return;
        }
        const formValue = this.leaveTrasactionForm.value;
        const leaveTransactionData: LeaveTransaction = Object.assign(formValue, {
            transactionDate: DateUtility.dateToString(formValue.transactionDate)
        });
        if (!this.isExpiryMonth) {
            leaveTransactionData['expiryMonth'] = 0;
        }
        const leaveTransactionCall = this.isEdit
            ? this.leaveService.updateLeaveTransaction(leaveTransactionData)
            : this.leaveService.addLeaveTransaction(leaveTransactionData);
        this.spinner.show();
        leaveTransactionCall.subscribe(
            () => {
                this.toastr.success('Request has been submitted successfully.','Success');
                this.spinner.hide();
            },
            (error) => {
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
