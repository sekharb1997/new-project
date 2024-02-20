import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { app } from 'projects/common/src/public-api';
import { NgxSpinnerService } from 'ngx-spinner';
import { StudentService } from '@student-core';
import { Subject } from "rxjs";
import { ToastrService } from 'ngx-toastr';

@Component({
    templateUrl: './activate-student.component.html',
    styleUrls: ['activate-student.component.scss'],
})
export class ActivateStudentComponent implements OnInit {    
    frmRequest: FormGroup;
    isFormSubmitted: boolean;
    error: string;

    appName = [] = app;
    hide = true;
    classroomId: number;
    studentProfileId: number;
    onClose: Subject<boolean> = new Subject();

    constructor(
        private formBuilder: FormBuilder,
        private spinner: NgxSpinnerService,
        private activateModalRef: BsModalRef,
        private studentService: StudentService,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    ngOnInit() {
    }

    private createForm() {
        this.frmRequest = this.formBuilder.group({
             classroomId: [null, Validators.required]
        });
    }


    close() {
        this.activateModalRef.hide();
    }

    
    saveClose() {
        this.onClose.next(true);
        this.activateModalRef.hide();
    }

    save() {
        this.isFormSubmitted = true;
        if (this.frmRequest.invalid) {
            return;
        }
        const params ={
            studentProfileId : this.studentProfileId,           
            classroomId: this.frmRequest.value.classroomId
            
        }
        this.studentService.activateStudent(params).subscribe(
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
     
     classroomChanged(item: number) {
        this.frmRequest.patchValue({
            classroomId: item
        });
    }
}