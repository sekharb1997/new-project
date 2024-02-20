import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { NgxSpinnerService } from 'ngx-spinner';
import { StudentSubjectMappingService } from "../../../core/service";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./copy-subject-setup.component.html",
    styleUrls: ["copy-subject-setup.component.scss"],
})
export class CopySubjectSetupComponent implements OnInit {
    subjectsList: any[];
    onClose: Subject<boolean> = new Subject();
    isFormSubmitted: boolean;
    error: string;
    classroomIdList: any;
    referenceClassroomId: any;
    copyTeacher: boolean;

    constructor(
        private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder,
        private spinner: NgxSpinnerService,
        private studentSubjectMappingService: StudentSubjectMappingService,
        private toastr: ToastrService
    ) {

    }

    ngOnInit() {
    }

    classroomChangedMultiple(item) {
        this.classroomIdList = item;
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
        if (this.referenceClassroomId && this.classroomIdList && this.classroomIdList.length > 0) {
            const params = {
                referenceClassroomId: this.referenceClassroomId,
                classroomIdList: this.classroomIdList,
                copyTeacher: this.copyTeacher
            };
            this.spinner.show();
            this.studentSubjectMappingService.copySubjectTeacherSetup(params).subscribe(
                () => {
                    this.spinner.hide();
                    this.toastr.success('Request has been submitted successfully.','Success');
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
        } else {
            return;
        }
    }
}
