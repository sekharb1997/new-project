import { Component, OnInit } from "@angular/core";
import { LeaveService } from "@hr-core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormArray, FormBuilder, Validators } from "@angular/forms";
import { LeavePolicy, LookupCategory } from "models";
import { LookupService } from 'projects/common/src/public-api';
import { BsDatepickerConfig, BsDatepickerViewMode } from "ngx-bootstrap/datepicker";
import * as moment from 'moment';
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-leave-policy.component.html",
    styleUrls: ["add-edit-leave-policy.component.scss"],
})
export class AddEditLeavePolicyComponent implements OnInit {
    leavePolicyList: LeavePolicy[];
    leavePolicyData: LeavePolicy;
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
    frmLeavePolicy: FormGroup;
    isFormSubmitted: boolean;
    isEdit: boolean;
    error: string;

    designationOptions: any[] = [];
    leaveOptions: any[] = [];
    termOptions: any[] = ["MONTH", "QUARTER", "YEAR"];
    monthOptions: any[] = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
    carryFarwardOptions: string[] = ["Yes", "No"];

    constructor(
        private leaveService: LeaveService,
        private bsModalRef: BsModalRef,
        private lookupService: LookupService,
        private formBuilder: FormBuilder,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.getDesignationOptions();
        this.getLeaveTypeOptions();
        this.isEdit = this.leavePolicyData && this.leavePolicyData.leaveSetupId ? true : false;
        if (this.isEdit) {
            this.setFormData();
        }
    }

    private createForm() {
        this.frmLeavePolicy = this.formBuilder.group({
            role: [null, [Validators.required]],
            policySetup: this.formBuilder.array([
                this.formBuilder.group({
                    leaveSetupId: [0],
                    designation: [null],
                    leaveType: [null, [Validators.required]],
                    frequency: [null, [Validators.required]],
                    recurringMonth: [0],
                    expiryMonth: [null],
                    carryForwardInd: ["No", [Validators.required]],
                    numberOfLeaves: [0, [Validators.required]],
                }),
            ]),
        });
    }

    private setFormData() {
        const leaveRequestData: any = { ...this.leavePolicyData };
        leaveRequestData.carryForwardInd = leaveRequestData.carryForwardInd == "Y" ? "Yes" : "No";
        const data = {
            role: leaveRequestData.designation,
            policySetup: [leaveRequestData],
        };
        this.frmLeavePolicy.patchValue(data);
    }

    get policySetup() {
        return this.frmLeavePolicy.get("policySetup") as FormArray;
    }

    private getDesignationOptions() {
        this.lookupService.lookup(LookupCategory.Designation).subscribe((x) => {
            this.designationOptions = x;
        });
    }

    private getLeaveTypeOptions() {
        this.lookupService.lookup(LookupCategory.Leave).subscribe((x) => {
            this.leaveOptions = x;
        });
    }

    addPolicySetup() {
        this.policySetup.push(
            this.formBuilder.group({
                leaveSetupId: [0],
                designation: [null],
                leaveType: [null, [Validators.required]],
                frequency: [null, [Validators.required]],
                recurringMonth: [0],
                expiryMonth: [null],
                carryForwardInd: ["No", [Validators.required]],
                numberOfLeaves: [0, [Validators.required]],
            })
        );
    }

    removePolicySetup(index){
        this.policySetup.removeAt(index);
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
        if (this.frmLeavePolicy.invalid) {
            return;
        }
        const formValue = this.frmLeavePolicy.value;
        const policyValue = this.policySetup.value;
        policyValue.map((x) => {
            x.designation = formValue.role;
            x.carryForwardInd = x.carryForwardInd === "Yes" ? 'Y' : 'N';
        });

        const leaveRequestCall = this.isEdit
            ? this.leaveService.updateLeavePolicy(policyValue[0].leaveSetupId, policyValue[0])
            : this.leaveService.addLeavePolicy(policyValue);
        leaveRequestCall.subscribe(
            () => {
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                if (error.status === 400) {
                    this.error = error.message;
                }
            }
        );
    }
}
