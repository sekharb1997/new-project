import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject, Observable, of, concat } from 'rxjs';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { app } from 'projects/common/src/public-api';
import { EmployeeBasicInfo, SecurityUser } from 'models';
import { StudentBasicInfo } from 'models';
import { filter, debounceTime, distinctUntilChanged, tap, switchMap, catchError, map } from 'rxjs/operators';
import { EmployeeService } from '@hr-core';
import { SecurityService } from '../../../core';
import Swal from 'sweetalert2';
import { StudentService } from '@student-core';
import { NgxSpinnerService } from 'ngx-spinner';
import { ValidationService } from 'projects/common/src/lib';
import { ToastrService } from 'ngx-toastr';
@Component({
    templateUrl: './add-edit-user.component.html',
    styleUrls: ['add-edit-user.component.scss'],
})
export class AddEditUserComponent implements OnInit {
    defaultSkill = [];
    items = [];

    securityUser: SecurityUser;
    onClose: Subject<boolean> = new Subject();
    frmLeaveRequest: FormGroup;

    employeeData: EmployeeBasicInfo;
    fullName: string;
    applyLeaveRequest: boolean;
    securityRoleList = [];

    isFormSubmitted: boolean;
    employee$: Observable<any>;
    employeeLoading = false;
    employeeInput$ = new Subject<string>();

    studentData: StudentBasicInfo;
    isToggleItems: boolean = false;
    applyStudentRequest: boolean;
    student$: Observable<any>;
    studentLoading: boolean;
    studentInput$ = new Subject<string>();
    isUserName = false;
    isMobile = false;

    error: string;

    appName = [] = app;
    hide = true;
    isEdit: boolean;
    employees: any = [];

    constructor(
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private employeeService: EmployeeService,
        private securityService: SecurityService,
        private studentService: StudentService,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.getSearch();
        this.frmLeaveRequest.controls.employee.valueChanges.subscribe(_ => {
            this.setEmployeeBasicInfo(this.employeeData);
        });
        // this.frmLeaveRequest.controls.student.valueChanges.subscribe(_ => {
        //     this.setStudentBasicInfo(this.studentData);
        // });
        this.isEdit = this.securityUser?.id ? true : false;
        if (this.isEdit) {
            this.setFormData();
        } else {
            this.loadEmployee();
        }
        this.securityService.assignRole().subscribe(result => {
            this.securityRoleList = result.map(x => x.roleName);
        });
    }

    private createForm() {
        this.frmLeaveRequest = this.formBuilder.group({
            username: [{ value: '', disabled: true }, Validators.required],
            mobile: [{ value: '', disabled: true }, Validators.required],
            isActive: ['Y', Validators.required],
            appName: [this.appName[0], Validators.required],
            securityRoleList: [null, Validators.required],
            id: [],
            employee: this.formBuilder.group({
                employeeProfileId: [null, Validators.required],
                employeeId: [],
                namePrefix: [''],
                firstName: [''],
                middleName: [''],
                fullName: [''],
                lastName: [''],
                gender: [null],
                email: [''],
                phonePrimary: ['', ValidationService.phoneNoValidator],
                imageUrl: [''],
                department: [null],
                designation: [null],
                emailList: [null],
                primaryPhoneList: [null],
            }),
            // student: this.formBuilder.group({
            //     studentProfileId: [null],
            //     firstName: [''],
            //     middleName: [''],
            //     lastName: [''],
            //     // gender: [''],
            //     // email: [''],
            // }),

        });
    }
    get isActive() {
        return this.frmLeaveRequest.get('isActive').value;
    }



    setEmployeeBasicInfo(item) {
        if(item) {
            this.employee?.setValue(item);
            this.frmLeaveRequest.controls.username.setValue(item.email);
            this.frmLeaveRequest.controls.mobile.setValue(item.phonePrimary);
        }

    }
    setStudentBasicInfo(item) {
        this.student?.setValue(item);
        // this.frmLeaveRequest.controls.username.setValue(item.email);
        // this.frmLeaveRequest.controls.mobile.setValue(item.primaryParentMobile);

    }

    private getSearch() {
        this.student$ = concat(
            of([]),
            this.studentInput$.pipe(
                // map((event: any) => {
                //     return event.target.value;
                // }),
                filter(res => res?.length > 0),
                debounceTime(500),
                distinctUntilChanged(),
                tap(() => this.studentLoading = true),
                switchMap(search =>
                    this.studentService.search(search).pipe(
                        catchError(() => of([])), // empty list on error
                        tap(() => this.studentLoading = false)
                    ))
            )
        );
    }

    private loadEmployee() {
        this.spinner.show();
        this.securityService.getNonUsers().subscribe(res => {
            this.spinner.hide();
            if (res) {
                this.employees = res;
            }
        }, error => {
            this.spinner.hide();
        })
    }

    private setFormData() {
        const securityUser: any = { ...this.securityUser };
        securityUser['isActive'] = securityUser['isActive'] == 'Y' ? true : false;

        this.defaultSkill
            = securityUser.securityRoleList
            = securityUser.securityRoleList.map(x => ({ display: x, value: x }));
        this.frmLeaveRequest.patchValue(securityUser);
    }

    get employee() {
        return this.frmLeaveRequest.get('employee') as FormGroup;
    }
    get student() {
        return this.frmLeaveRequest.get('student') as FormGroup;
    }

    employeeTrackByFn(item: EmployeeBasicInfo) {
        return item?.employeeProfileId;
    }
    studentTrackByFn(item: StudentBasicInfo) {
        // return item?.studentProfileId;
    }

    onEmployeeChange(event) {
        this.frmLeaveRequest.get('username').setValue(event?.emailList[0]);
        this.frmLeaveRequest.get('mobile').setValue(event?.primaryPhoneList[0]);
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        console.log(this.frmLeaveRequest);
        if(this.frmLeaveRequest.controls['username'].value == null || this.frmLeaveRequest.controls['username'].value == '') {
            this.isUserName = true;
            return;
        } else {
            this.isUserName = false;
        }
        if(this.frmLeaveRequest.controls['mobile'].value == null || this.frmLeaveRequest.controls['mobile'].value == '') {
            this.isMobile = true;
            return;
        } else {
            this.isMobile = false;
        }
        this.isFormSubmitted = true;
        if (this.applyLeaveRequest) {
            this.setEmployeeBasicInfo(this.employeeData);
        }
        if (this.applyStudentRequest) {
            this.setStudentBasicInfo(this.studentData);
        }
        if (this.frmLeaveRequest.invalid) {
            return;
        }
        this.spinner.show();
        const formValue = { ...this.frmLeaveRequest.value };
        formValue['username'] = this.frmLeaveRequest.controls['username'].value;
        formValue['mobile'] = this.frmLeaveRequest.controls['mobile'].value;
        formValue['isActive'] = this.frmLeaveRequest.value['isActive'] == 'Y' || this.frmLeaveRequest.value['isActive'] == true ? 'Y' : 'N';
        formValue.securityRoleList = formValue.securityRoleList?.map(x => x.value);
        const securityUser: SecurityUser = Object.assign(formValue);
        const leaveRequestCall = this.isEdit
            ? this.securityService.updateSecurity(securityUser.id, securityUser)
            : this.securityService.addSecurity(securityUser);
        leaveRequestCall.subscribe(
            () => {
                this.spinner.hide();
               this.toastr.success('Request has been submitted successfully.','Success');
            },
            () => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
                // if (error.status === 406) {
                //     Swal.fire({
                //         title: 'Error!',
                //         text: 'Something Went Wrong',
                //         icon: 'error',
                //     });
                // }
            }
        );
    }
    securityRole(value) {
        if (value === 'Smart Parent') {
            this.hide = false;
        } else {
            this.hide = true;
        }
    }
}
