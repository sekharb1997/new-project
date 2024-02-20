import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { CourseService } from "../../../core/service";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-chapter-setup.component.html",
    styleUrls: ["add-edit-chapter-setup.component.scss"],
})
export class AddEditChapterComponent implements OnInit {
    chapterData: any = {};
    onClose: Subject<boolean> = new Subject();
    chapterForm: FormGroup;
    isFormSubmitted: boolean;
    isEdit: boolean;
    error: string;
    subjects: any = [];

    constructor(
        private courseService: CourseService,
        private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.isEdit = this.chapterData && this.chapterData.chapterId ? true : false;
        this.getSubjectsByClassId(this.chapterData);
        this.setFormData();
    }

    getSubjectsByClassId(event) {
        if (event && event.courseId && event.gradeId) {
            this.courseService.getSubjectsByClassId(event.courseId, event.gradeId).subscribe(res => {
                if (res) {
                    this.subjects = res;
                } else {
                    this.subjects = [];
                }
            })
        }
    }

    private createForm() {
        this.chapterForm = this.formBuilder.group({
            chapterId: [null],
            subjectSetupId: [null, [Validators.required]],
            chapterTitle: [null, [Validators.required]],
            chapterName: [null, [Validators.required]],
            chapterDesc: ["", [Validators.required, Validators.maxLength(300)]],
            topicsCount: [0]
        });
    }

    private setFormData() {
        console.log(this.chapterData)
        const chapterData: any = { ...this.chapterData };
        chapterData['subjectSetupId'] = parseInt(this.chapterData['subjectSetupId']);
        this.chapterForm.patchValue(chapterData);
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
        if (this.chapterForm.invalid) {
            return;
        }
        const formValue = this.chapterForm.value;
        const chapterSetupCall = this.isEdit
            ? this.courseService.updateChapter(formValue)
            : this.courseService.addChapter(formValue);
        chapterSetupCall.subscribe(
            () => {
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                if (error.status === 400) {
                    this.error = error.message;
                }
            }
        );
    }
}
