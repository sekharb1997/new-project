import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {Subject} from "rxjs";
import {Chapter, Shift, Topic} from "models";
import {FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {BsModalRef, ModalOptions} from "ngx-bootstrap/modal";
import {FinanceService} from "@finance-core";
import {MessageService, ThemeHelpersService} from "../../../../../../../common/src/lib/service";
import {NgxSpinnerService} from "ngx-spinner";
import {LmsChaptersClassroomSubjectService} from "../../../../core/service/lms-chapters-classroom-subject.service";
import { AssessmentService } from '@academic-core';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-edit-topic',
  templateUrl: './add-edit-topic.component.html',
  styleUrls: ['./add-edit-topic.component.scss']
})
export class AddEditTopicComponent  {
    @ViewChild('customInput', {static: false}) inputEl: ElementRef;
    @ViewChild('customInput1', {static: false}) inputEl1: ElementRef;
    onClose: Subject<boolean> = new Subject();
    shift: Shift = new Shift();
    chapter: Chapter = new Chapter();
    chapterId: any;
    editTopic: Topic = new Topic ();
    subjectsList: any = [];
    classroomId: any;
    subjectId: any;

    chapterForm = new FormGroup({
        // subjectId: new FormControl('', Validators.required),
        // classroomId: new FormControl('', Validators.required),
        topicName: new FormControl('', Validators.required),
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
        public options: ModalOptions,
        private toastr: ToastrService) {

        const intialData: any = this.options.initialState;
        this.chapter = intialData?.chapter;

        this.chapterId =  this.chapter?.chapterId;
        // this.classroomId =  this.chapter?.classroomId;
        // this.subjectId =  this.chapter?.subjectId;
        // this.classroomChangeEvent(this.chapter?.classroomId)

        this.editTopic = intialData?.Topic;
        if (this.editTopic) {
            this.chapterForm.patchValue({
                // subjectId: this.subjectId,
                // classroomId: this.classroomId,
                topicName: this.editTopic?.topicName,
                desciption: this.editTopic?.desciption
            });
            // this.classroomChangeEvent(this.classroomId)
        }
    }

    ngOnInit(): void {
    }

    getSubjects() {
        const data = {
            classroomId: this.classroomId
        };
        this.assessmentService.getSubjectsByClassroomId(data).subscribe((res) => {
            if (res) {
                this.subjectsList = res;
                this.chapterForm.get('subjectId').setValue(this.subjectId);
            }
        }, err => {
            this.subjectsList = [];
        });
    }

    classroomChangeEvent(item: number) {
        this.chapterForm.patchValue({
            classroomId: item,
            subjectId: null
        });
        this.subjectsList = [];
        this.getSubjects();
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
        if (this.editTopic) {
            formValue.chapterId = this.editTopic?.chapterId;
            formValue.topicId = this.editTopic?.topicId;
            this.updateTopic(formValue);
        } else {
            formValue.chapterId = this.chapterId;
            this.addTopic(formValue);
        }
    }

    private updateTopic(formValue) {

        this.lmsChaptersClassroomSubjectService.updateTopic(formValue).subscribe((shifts: Topic) => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            error => {
                this.handleError(error);
                this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
            });
    }

    private addTopic(formValue) {
        console.log("")
        this.lmsChaptersClassroomSubjectService.addTopic(formValue).subscribe((shifts: Chapter) => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            error => {
                this.handleError(error);
                this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
            });
    }

    private handleError(error) {
        this.spinner.hide();
        if (error.status === 400) {
            this.error = error.message;
        }
    }

}
