import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Chapter, FeeHead, Shift } from "models";
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { Subject } from "rxjs";
import { BsModalRef, ModalOptions } from "ngx-bootstrap/modal";
import { NgxSpinnerService } from "ngx-spinner";
import { MessageService } from "../../../../../../../common/src/lib/service";
import { LmsChaptersClassroomSubjectService } from "../../../../core/service/lms-chapters-classroom-subject.service";
import { AssessmentService } from '@academic-core';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'app-add-edit-chapter',
    templateUrl: './add-edit-chapter.component.html',
    styleUrls: ['./add-edit-chapter.component.scss']
})
export class AddEditChapterComponent implements OnInit {

    @ViewChild('customInput', { static: false }) inputEl: ElementRef;
    @ViewChild('customInput1', { static: false }) inputEl1: ElementRef;
    onClose: Subject<boolean> = new Subject();
    shift: Shift = new Shift();
    chapter: Chapter = new Chapter();
    classroomId: any;
    subjectId: any;
    editChapter: Chapter;
    subjectsList: any = [];

    chapterForm = new FormGroup({
        subjectId: new FormControl('', Validators.required),
        classroomId: new FormControl('', Validators.required),
        chapterName: new FormControl('', Validators.required),
        desciption: new FormControl('', Validators.required),
    });
    isFormSubmitted: boolean;
    error: string;

    constructor(
        private bsModalRef: BsModalRef,
        private lmsChaptersClassroomSubjectService: LmsChaptersClassroomSubjectService,
        private spinner: NgxSpinnerService,
        private messageService: MessageService,
        private assessmentService: AssessmentService,
        private toastr: ToastrService,
        public options: ModalOptions) {
        const intialData: any = this.options.initialState;
        this.classroomId = intialData?.classroomId;
        this.subjectId = intialData?.subjectId;
        this.classroomChangeEvent(this.classroomId, true);
        this.chapter = intialData?.chapter;
        if (this.chapter) {
            this.chapterForm.patchValue(this.chapter);
            this.classroomId = this.chapter?.classroomId;
            this.subjectId = this.chapter?.subjectId;
            this.classroomChangeEvent(this.chapter?.classroomId, true);
            this.editChapter = this.chapter;
        }
    }

    ngOnInit(): void {
    }

    getSubjects(isOnLoad) {
        const data = {
            classroomId: this.classroomId
        };
        this.assessmentService.getSubjectsByClassroomId(data).subscribe((res) => {
            if (res) {
                this.subjectsList = res;
                if (this.subjectId && isOnLoad) {
                    this.chapterForm.get('subjectId').setValue(this.subjectId);
                } else {
                    this.chapterForm.get('subjectId').setValue(null);
                }
            }
        }, err => {
            this.subjectsList = [];
            this.chapterForm.get('subjectId').setValue(null);
        });
    }

    classroomChangeEvent(item: number, isOnLoad: boolean) {
        this.chapterForm.patchValue({
            classroomId: item,
            subjectId: ''
        });
        this.subjectsList = [];
        this.getSubjects(isOnLoad);
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.close();
    }

    save() {
        this.isFormSubmitted = true;
        if (this.chapterForm.invalid) {
            return;
        }
        const formValue = this.chapterForm.value;

        this.spinner.show();
        if (this.editChapter) {
            formValue.chapterId = this?.editChapter?.chapterId;
            this.updateChapter(formValue);
        } else {
            this.addChapter(formValue);
        }
    }

    private updateChapter(formValue) {
        this.lmsChaptersClassroomSubjectService.updateChapter(formValue).subscribe((shifts: Chapter) => {
            this.spinner.hide();
            this.toastr.success('Request has been submitted successfully.','Success');
        },
            error => {
                this.handleError(error);
                this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
            });
    }

    private addChapter(formValue) {
        console.log("")
        this.lmsChaptersClassroomSubjectService.addChapter(formValue).subscribe((shifts: Chapter) => {
            this.spinner.hide();
            this.toastr.success('Request has been submitted successfully.','Success');
        },
            error => {
                this.handleError(error);
                this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
            });
    }

    private handleError(error) {
        this.spinner.hide();
        if (error.status === 400) {
            this.error = error.message;
        }
    }

}
