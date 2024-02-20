import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { DateUtility, LeaveRequestStatus, DefaultDateOption } from 'projects/common/src/public-api';
import { EmployeeService, LeaveService } from '@hr-core';
import { LeaveRequest, EmployeeBasicInfo, LookupCategory } from 'models';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { LookupService, ThemeHelpersService } from 'projects/common/src/lib';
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
        private leaveService: LeaveService,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService,
        private lookupService: LookupService,
        private themeHelper: ThemeHelpersService
    ) {
    }

    ngOnInit() {
        this.loadEmployee();
        this.isEdit = this.leaveRequestData.leaveRequestId ? true : false;
        this.createForm();
        if (this.isEdit) {
            this.setFormData();
        }
        if (this.employeeData) {
            this.getLeaveBalance(this.employeeData);
        }
        this.getLeaveTypes();
        this.minDate = new Date();
    }

    getLeaveTypes() {
        this.lookupService.lookup(LookupCategory.LEAVE_TYPE).subscribe((x) => {
            if (x && x.length > 0) {
                x.forEach(item => {
                    if (item['value'] == 'Sick' && this.leaveBalance.Sick > 0) {
                        this.leaveTypeData.push(item);
                    } else if (item['value'] == 'Casual' && this.leaveBalance.Casual > 0) {
                        this.leaveTypeData.push(item);
                    } else if (item['value'] == 'Earned' && this.leaveBalance.Earned > 0) {
                        this.leaveTypeData.push(item);
                    }
                });
            }
        });
    }

    private createForm() {
        this.frmLeaveRequest = this.formBuilder.group({
            leaveType: ['', [Validators.required]],
            requestStatus: ['Pending', [Validators.required]],
            description: ['', [Validators.required]],
            comments: [''],
            // startDate: [new Date(), [Validators.required]],
            // endDate: [new Date(), [Validators.required]],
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
            this.leaveService.employeeLeaveBalance(employee.employeeProfileId).subscribe((res) => {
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

    private loadEmployee() {
        this.spinner.show();
        this.employeeService.getAllEmployees().subscribe(res => {
            this.spinner.hide();
            if (res) {
                this.employees = res;
            }
        }, error => {
            this.spinner.hide();
        });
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

    // get startDate() {
    //     return this.frmLeaveRequest.get("startDate").value;
    // }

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
            // startDate: DateUtility.dateToString(formValue.startDate),
            // endDate: DateUtility.dateToString(formValue.endDate),
            startDate: DateUtility.dateToString(formValue?.dateRange?.[0]),
            endDate: DateUtility.dateToString(formValue?.dateRange?.[1]),
        });
        this.spinner.show();
        const leaveRequestCall = this.isEdit
            ? this.leaveService.updateLeaveRequest(leaveRequestData.leaveRequestId, leaveRequestData)
            : this.leaveService.addLeaveRequest(leaveRequestData);
        leaveRequestCall.subscribe(
            () => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
                this.themeHelper.updateListener('reload:leave:request');
            },
            (error) => {
                this.spinner.hide();
                if (error.status === 400) {
                    this.error = error.message;
                }
            }
        );
    }
}
