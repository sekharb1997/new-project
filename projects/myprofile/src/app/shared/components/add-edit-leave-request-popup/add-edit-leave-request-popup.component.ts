import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { DateUtility, LeaveRequestStatus, DefaultDateOption } from 'projects/common/src/public-api';
import { LeaveRequest, EmployeeBasicInfo, LookupCategory } from 'models';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { LookupService, ThemeHelpersService } from 'projects/common/src/lib';
import { EmployeeService } from "../../../core/service/employee.service";

@Component({
    templateUrl: './add-edit-leave-request-popup.component.html',
    styleUrls: ['add-edit-leave-request-popup.component.scss'],
})
export class AddEditLeaveRequestPopupComponent implements OnInit {
    leaveRequestData: LeaveRequest;
    lookupCategory: any = LookupCategory;
    onClose: Subject<boolean> = new Subject();
    frmLeaveRequest: FormGroup;
    isFormSubmitted: boolean;
    employeeData: EmployeeBasicInfo;
    fullName: string;
    applyLeaveRequest: boolean;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };
    isDisableEmployee: any;
    employees: any = [];
    error: string;

    statusData: string[] = LeaveRequestStatus;
    leaveTypeData: string[] = [];

    isEdit: boolean;
    minDate: Date;
    maxDate: Date = new Date();
    leaveBalance: any = {};

    constructor(
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private employeeService: EmployeeService,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService,
        private lookupService: LookupService,
        private themeHelper: ThemeHelpersService
    ) {
    }

    ngOnInit() {
        this.getLeaveTypes();
        // this.loadEmployee();
        this.isEdit = this.leaveRequestData.leaveRequestId ? true : false;
        this.createForm();
        if (this.isEdit) {
            this.setFormData();
        }
        if (this.employeeData) {
            this.getLeaveBalance(this.employeeData);
        }
        this.minDate = new Date();
    }

    getLeaveTypes() {
        this.lookupService.lookup(LookupCategory.LEAVE_TYPE).subscribe((x) => {
            this.leaveTypeData = x;
        });
    }

    private createForm() {
        this.frmLeaveRequest = this.formBuilder.group({
            leaveType: [null, [Validators.required]],
            requestStatus: ['Pending', [Validators.required]],
            description: ['', [Validators.required]],
            comments: [''],
            dateRange: ['', [Validators.required]],
            employeeBasicInfoDTO: this.formBuilder.group({
                employeeProfileId: [this.employeeData?.employeeProfileId, [Validators.required]],
                employeeId: [],
                namePrefix: [''],
                firstName: [''],
                middleName: [''],
                fullName: [this.employeeData?.fullName],
                lastName: [''],
                gender: [''],
                email: [''],
                phonePrimary: [''],
                imageUrl: [''],
                department: [null],
                designation: [null],
                emailList: [null],
                primaryPhoneList: [null],
            }),
            leaveRequestId: [],
            employeeRequestId: [],
            actionTakenBy: [null],
            actionTakenTs: [null],
            isActive: [''],
        });
    }

    getLeaveBalance(employee) {
        if (employee.employeeProfileId) {
            this.spinner.show();
            this.employeeService.getMyLeaveBalance().subscribe((res) => {
                this.spinner.hide();
                if (res) {
                    this.leaveBalance = {
                        Sick: res.Sick ? res.Sick : 0,
                        Casual: res.Casual ? res.Casual : 0,
                        Earned: res.Earned ? res.Earned : 0
                    }
                }
            }, err => {
                this.spinner.hide();
                if (err == '406') {
                    this.leaveBalance = {
                        Sick: 0,
                        Casual: 0,
                        Earned: 0
                    };
                    this.toastr.error('No leave balance data available.');
                }
            });
        }
    }

    private setFormData() {
        const leaveRequestData: any = { ...this.leaveRequestData };
        if (leaveRequestData.startDate) {
            leaveRequestData.startDate = DateUtility.stringToDate(leaveRequestData.startDate);
        }
        if (leaveRequestData.endDate) {
            leaveRequestData.endDate = DateUtility.stringToDate(leaveRequestData.endDate);
        }
        leaveRequestData.dateRange = [leaveRequestData.startDate, leaveRequestData.endDate]
        this.frmLeaveRequest.patchValue(leaveRequestData);
        this.getLeaveBalance(leaveRequestData?.employeeBasicInfoDTO);
    }

    get employeeBasicInfoDTO() {
        return this.frmLeaveRequest.get('employeeBasicInfoDTO') as FormGroup;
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
        if (this.applyLeaveRequest) {
            this.frmLeaveRequest.controls.requestStatus.setValue('Pending');
        }
        if (this.frmLeaveRequest.invalid) {
            return;
        }
        const formValue = this.frmLeaveRequest.value;
        const leaveRequestData: LeaveRequest = Object.assign(formValue, {
            startDate: DateUtility.dateToString(formValue?.dateRange?.[0]),
            endDate: DateUtility.dateToString(formValue?.dateRange?.[1]),
        });
        this.employeeService.addMyLeaveRequest(leaveRequestData).subscribe(() => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.themeHelper.updateListener('reload:leave:request');
        }, error => {
            if (error.status === 400) {
                this.error = error.message;
            }
        });
    }
}
