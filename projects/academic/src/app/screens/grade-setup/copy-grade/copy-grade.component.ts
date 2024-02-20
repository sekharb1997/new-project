import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { NgxSpinnerService } from 'ngx-spinner';
import { GradeSetup } from 'projects/model/grade';
import { GradeSetupService } from '../../../core/service/grade-setup.service';
import { CommonConstant } from 'projects/common/src/lib';
import { AssessmentService } from "../../../core/service";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./copy-grade.component.html",
    styleUrls: ["copy-grade.component.scss"],
})
export class CopyGradeSetupComponent implements OnInit {
    subjectsList: any[];
    onClose: Subject<boolean> = new Subject();
    isFormSubmitted: boolean;
    error: string;
    sourceSubjectId: any;
    sourceClassroomId: any;
    destionationClassroomIdList: any;
    gradeList: any = [];

    constructor(
        private gradeSetupService: GradeSetupService,
        private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder,
        private spinner: NgxSpinnerService,
        private assessmentService: AssessmentService,
        private toastr: ToastrService
    ) {

    }

    ngOnInit() {
        this.getSubjects();
    }

    classroomChanged(item: number) {
        if (this.sourceClassroomId != item) {
            this.sourceClassroomId = item;
            this.sourceSubjectId = null;
        }
        this.getSubjects();
    }

    classroomChangedMultiple(item) {
        this.destionationClassroomIdList = item;
    }

    private getSubjects() {
        const data = {
            classroomId: this.sourceClassroomId,
        };
        this.assessmentService.getSubjectsByClassroomId(data).subscribe((res) => {
            this.subjectsList = res;
            if (this.sourceSubjectId) {
                this.sourceSubjectId = parseInt(this.sourceSubjectId);
            }
        }, err => {
            this.subjectsList = [];
        });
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
        if (this.sourceClassroomId && this.sourceSubjectId && this.destionationClassroomIdList && this.destionationClassroomIdList.length > 0 && this.gradeList) {
            const params = {
                sourceClassroomId: this.sourceClassroomId,
                sourceSubjectId: this.sourceSubjectId,
                destionationClassroomIdList: this.destionationClassroomIdList,
                gradeList: this.gradeList
            };
            this.spinner.show();
            this.gradeSetupService.copyGradeSetup(params).subscribe(
                () => {
                    this.spinner.hide();
                    
                    this.toastr.success(`Grades has been copied successfully.`, 'Success');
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
