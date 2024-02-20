import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject, Observable, of, concat } from 'rxjs';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { app } from 'projects/common/src/public-api';
import { filter, debounceTime, distinctUntilChanged, tap, switchMap, catchError, map } from 'rxjs/operators';
import { EmployeeService } from '@hr-core';
import { SecurityService } from '../../../core';
import Swal from 'sweetalert2';
import { StudentService } from '@student-core';
import { NgxSpinnerService } from 'ngx-spinner';
import { ValidationService } from 'projects/common/src/lib';
import { CommonConstant } from 'projects/common/src/lib';
import { JsonPipe } from '@angular/common';
import { ToastrService } from 'ngx-toastr';

@Component({
    templateUrl: './add-edit-smart-parent.component.html',
    styleUrls: ['add-edit-smart-parent.component.scss'],
})
export class AddEditSmartParentComponent implements OnInit {

    parentsList :any[];
    selectedStudent: any;
    onClose: Subject<boolean> = new Subject();
    frmRequest: FormGroup;
    primaryParentMobile: string ='';
    selectedStudentContact = [];
    selectedStudentName: string;
    isFormSubmitted: boolean;
    error: string;

    appName = [] = app;
    hide = true;

    constructor(
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private securityService: SecurityService,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    ngOnInit() {
    }

    private createForm() {
        this.frmRequest = this.formBuilder.group({
             classroomId: [null, Validators.required],
             student:[''],
             parent:[''],
             isActive: ['Y', Validators.required],
        });
    }
    get isActive() {
        return this.frmRequest.get('isActive').value;
    }

    private setFormData() {
       
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        const studentProfile = this.frmRequest.get('student').value.studentProfile;
        const parent = this.frmRequest.get("parent").value;
        const data ={
            studentProfileId : studentProfile.studentProfileId,
            rollNbr : studentProfile.rollNbr,
            firstName : studentProfile.firstName,
            lastName : studentProfile.lastName,
            schoolCd : sessionStorage.getItem(CommonConstant.orgCode),
            classroom : {
                classroomId: this.frmRequest.value.classroomId,
            },
            studentContact : {
                studentProfileId : studentProfile.studentProfileId,
                primaryParentName: parent.primaryParentName,
                primaryParentMobile: parent.primaryParentMobile,
                primaryParentEmail: parent.primaryParentEmail
            }
        }
        this.securityService.createParentUser(data).subscribe(
            () => {
                this.spinner.hide();
               this.toastr.success('Request has been submitted successfully.','Success');
            },
            () => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
            }
        );        
     }
       
    classroomChangeEvent(item: number) {
        this.frmRequest.get("classroomId").setValue(item);
        this.frmRequest.get("student").setValue("");
        this.frmRequest.get("parent").setValue("");
        this.primaryParentMobile = '';
        this.parentsList = [];
        this.selectedStudentContact = [];
        const searchParams = {
            classroomId : item
        };
        this.securityService.getNonParentUsers(searchParams).subscribe((result: any) => {
            if(result)
            {
                this.parentsList = result;
            }
            else
            {
                this.parentsList = [];
            }
        });
    }

    studentChanged(item: any)
    {
        this.selectedStudentContact = [];
        this.frmRequest.get("parent").setValue("");
        this.primaryParentMobile = '';
        this.selectedStudentName = item.studentProfile.firstName;
        this.frmRequest.patchValue({
            student: item,
        });
       this.selectedStudentContact = item.contactList;
    }

    parentChanged(item: any)
    {
        this.frmRequest.patchValue({
            parent: item,
        });
        this.primaryParentMobile = item.primaryParentMobile;
    }
}