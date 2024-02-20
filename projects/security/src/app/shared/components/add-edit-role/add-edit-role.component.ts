import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject, Observable, concat, of } from 'rxjs';
import { FormGroup, FormBuilder } from '@angular/forms';
import { SecurityUser, EmployeeBasicInfo } from 'models';
import { SecurityService } from '../../../core';
import { EmployeeService } from '@hr-core';
import { filter, debounceTime, distinctUntilChanged, tap, switchMap, catchError } from 'rxjs/operators';

@Component({
    templateUrl: './add-edit-role.component.html',
    styleUrls: ['add-edit-role.component.scss'],
})
export class AddEditRoleComponent implements OnInit {
    defaultSkill = [];

    items = [];
    securityUserData: SecurityUser;
    frmLeaveRequest: FormGroup;
    isEdit: boolean;
    onClose: Subject<boolean> = new Subject();

    isFormSubmitted: boolean;
    employeeData: EmployeeBasicInfo;
    employee$: Observable<any>;
    employeeLoading = false;
    employeeInput$ = new Subject<string>();
    applyLeaveRequest: boolean;
    fullName: string;
    error: string;
    constructor(
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private securityService: SecurityService,
        private employeeService: EmployeeService,

    ) {
        this.createForm();
    }

    ngOnInit() {
        this.loadEmployee();
        this.isEdit = this.securityUserData?.id ? true : false;
        if (this.isEdit) {
            this.setFormData();
        }
        this.securityService.assignRole().subscribe(result => {
            this.items = result.map(x => x.roleName);
        });
    }

    private createForm() {
        this.frmLeaveRequest = this.formBuilder.group({
            role: [null],
            employee: this.formBuilder.group({
                employeeProfileId: [null],
                employeeId: [],
                namePrefix: [''],
                firstName: [''],
                middleName: [''],
                fullName: [''],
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
        });
    }

    private loadEmployee() {
        this.employee$ = concat(
            of([]), // default items
            this.employeeInput$.pipe(
                filter((res) => (res || '').length > 0),
                debounceTime(500),
                distinctUntilChanged(),
                tap(() => (this.employeeLoading = true)),
                switchMap((search) =>
                    this.employeeService.search(search).pipe(
                        catchError(() => of([])),
                        tap(() => (this.employeeLoading = false))
                    )
                )
            )
        );
    }
    private setFormData() {
        const securityUserData: any = { ...this.securityUserData };
        this.frmLeaveRequest.patchValue(securityUserData);
    }
    get employee() {
        return this.frmLeaveRequest.get('employee') as FormGroup;
    }


    setEmployeeBasicInfo(item) {
        this.employee.setValue(item);
    }

    employeeTrackByFn(item: EmployeeBasicInfo) {
        return item.employeeProfileId;
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        // this.isFormSubmitted = true;
        // if (this.applyLeaveRequest) {
        //     this.setEmployeeBasicInfo(this.employeeData);
        //     this.frmLeaveRequest.controls.requestStatus.setValue('Pending');
        // }
        // if (this.frmLeaveRequest.invalid) {
        //     return;
        // }
        // const formValue = this.frmLeaveRequest.value;
        // const securityUserData: SecurityUser = Object.assign(formValue);
        // const leaveRequestCall = this.isEdit
        //     ? this.securityService.updateSecurity(securityUserData.id, securityUserData)
        //     : this.securityService.addSecurity(securityUserData);
        // leaveRequestCall.subscribe(
        //     () => {
        //         this.toastr.success('Request has been submitted successfully.','Success');
        //     },
        //     (error) => {
        //         if (error.status === 400) {
        //             this.error = error.message;
        //         }
        //     }
        // );
    }
}
