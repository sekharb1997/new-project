import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {BsDatepickerConfig} from 'ngx-bootstrap/datepicker';
import {BsModalRef, BsModalService} from 'ngx-bootstrap/modal';
import {Subject} from 'rxjs';
import * as moment from 'moment';
import {NgxSpinnerService} from 'ngx-spinner';
import {Assignment, Chapter, FileDocument, TeacherSubject} from 'models';
import {LmsChaptersClassroomSubjectService} from "projects/lms/src/app/core/service/lms-chapters-classroom-subject.service"
import {AssignmentService} from "projects/lms/src/app/core/service/assignment.service";
import {AcademicSubjectsClassroomService} from "projects/lms/src/app/core/service/academic-subject-classroom.service";
import {UploadService} from "projects/common/src/lib";
import {PreviewTemplateComponent} from "../preview-template/preview-template.component";
import { ToastrService } from 'ngx-toastr';


@Component({
    templateUrl: './add-edit-assignment.component.html',
    styleUrls: ['./add-edit-assignment.component.scss']
})
export class AddEditAssignmentComponent implements OnInit {
    assignmentForm: FormGroup;
    isFormSubmitted: boolean;
    subjectsList: TeacherSubject[] = [];
    chapterList: Chapter[] = [];
    assignmentData: any = {};
    onClose: Subject<boolean> = new Subject();
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true
    };


    isEdit: boolean;
    error: string;
    uploadedFiles: FileDocument[];
    loading: boolean;
    total: number;
    uploadedFile: File;
    uploaded = false;
    previewModalRef: BsModalRef;

    constructor(
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private spinner: NgxSpinnerService,
        private academicSubjectsClassroomService: AcademicSubjectsClassroomService,
        private assignmentService: AssignmentService,
        private chaptersService: LmsChaptersClassroomSubjectService,
        private uploadService: UploadService,
        private modalService: BsModalService,
        private toastr: ToastrService
    ) {

    }

    ngOnInit() {
        console.log("assignmentData", this.assignmentData)

        this.isEdit = this.assignmentData.assignmentId ? true : false;

        this.createForm();
        this.setFormData();
        if (this.assignmentData.classroomId) {
            this.getSubjects(this.assignmentData.classroomId);
        }
        if (this.assignmentData.classroomId && this.assignmentData.subjectId) {
            this.getChapters(this.assignmentData.classroomId, this.assignmentData.subjectId);
        }

        if (this.assignmentData.assignmentId && this.assignmentData.classroomId && this.assignmentData.subjectId) {
            this.getAllDocumentsByAssignment();
        }
    }

    private createForm() {
        this.assignmentForm = this.formBuilder.group({
            classroomId: ['', Validators.required],
            subjectId: [{value: '', disabled: this.isEdit ? true : false}, Validators.required],
            chapterId: [{value: '', disabled: this.isEdit ? true : false}, Validators.required],
            maxScore: [''],
            dueDate: [''],
            title: ['', Validators.required],
            description: ['', Validators.required],
            assignmentId: [null]
        });
    }

    private setFormData() {
        const assignmentData: any = {...this.assignmentData};
        this.assignmentForm.patchValue(assignmentData);
    }

    classroomChanged(item: number) {
        this.assignmentForm.patchValue({
            classroomId: item,
            subjectId: null
        });
        this.subjectsList = [];
        if (this.assignmentForm.value.classroomId) {
            this.getSubjects(this.assignmentForm.value.classroomId);
        }
    }

    private getSubjects(classroomId) {
        const data = {
            classroomId: classroomId,
            isOptionalSubject: true
        };
        this.academicSubjectsClassroomService.getSubjectsMappedToGivenTeacher(data).subscribe((res) => {
            if (res && res.length > 0) {
                this.subjectsList = res;
            } else {
                this.subjectsList = [];
            }
        }, error => {
            this.subjectsList = [];
            this.error = error;
            // this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
        });
    }


    subjectChangeEvent() {
        this.assignmentForm.patchValue({
            chapterId: null
        });
        this.chapterList = [];
        if (this.assignmentForm.value.classroomId && this.assignmentForm.value.subjectId) {
            this.getChapters(this.assignmentForm.value.classroomId, this.assignmentForm.value.subjectId);
        }

    }

    getChapters(classroomId, subjectId) {
        const data = {
            classroomId: classroomId,
            subjectId: subjectId
        };
        this.chaptersService.getChapters(data).subscribe((res) => {
            if (res && res.length > 0) {
                this.chapterList = res;
            } else {
                this.chapterList = [];
            }
        }, error => {
            this.chapterList = [];
            this.error = error;
            // this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
        });
    }


    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    saveAssignment() {
        this.isFormSubmitted = true;
        if (this.assignmentForm.invalid) {
            return;
        }
        let assignmentPayload: Assignment = null;
        const formValue = this.assignmentForm.value;
        if (!this.isEdit) {
            assignmentPayload = Object.assign(formValue, {
                dueDate: (formValue.dueDate ? moment(formValue.dueDate).format('YYYY-MM-DD') : ''),
            });
        } else {
            assignmentPayload = this.assignmentData;
            if (formValue.dueDate) {
                assignmentPayload.dueDate = (formValue.dueDate ? moment(formValue.dueDate).format('YYYY-MM-DD') : '');
            } else {
                assignmentPayload.dueDate = "";
            }

            assignmentPayload.title = formValue.title;
            assignmentPayload.description = formValue.description;
            assignmentPayload.maxScore = formValue.maxScore;
        }

        this.spinner.show();
        const assignmentCall = this.isEdit
            ? this.assignmentService.update(null, assignmentPayload)
            : this.assignmentService.add(assignmentPayload);
        assignmentCall.subscribe(
            () => {
                this.toastr.success('Request has been submitted successfully.','Success');
                this.spinner.hide();
            },
            (error) => {
                this.spinner.hide();
                if (error.status === 400) {
                    this.error = error.message;
                } else if (error.status === 406) {
                    this.error = error['error'].message;
                }
            }
        );
    }

    getAllDocumentsByAssignment() {
        this.spinner.show();
        this.total = 0;
        this.loading = true;
        this.uploadedFiles = [];
        const params = {
            module: 'Assignments',
            folderName: this.assignmentData.classroomId + "/" + this.assignmentData.subjectId + "/" + this.assignmentData.assignmentId,
        }
        this.uploadService.getAllDocumentsbyFolder(params).subscribe((data) => {
            this.loading = false;
            if (data.status != 406) {
                this.uploadedFiles = data;
                this.total = data.length;
            } else {
                this.uploadedFiles = [];
                this.total = 0;
            }
            console.log("file documents", data)
            this.spinner.hide();
        }, err => {
            this.loading = false;
            this.total = 0;
            this.spinner.hide();
        });
    }

    viewFile(file: FileDocument) {
        console.log("file", file);
        let initialState;
        if (file !== undefined && file !== null) {
            initialState = {
                fileData: {file},
            };
        }
        this.previewModalRef = this.modalService.show(PreviewTemplateComponent, {initialState, class: "modal-lg"});
    }

    deleteFile(file: FileDocument) {
        const data = {
            classroomId: this.assignmentForm.value.classroomId,
            subjectId: this.assignmentForm.get('subjectId').value,
            assignmentId: this.assignmentData.assignmentId,
            fileName: file.name
        }
        this.assignmentService.deleteFileAssignment(data).subscribe(res => {
            this.getAllDocumentsByAssignment();
        });

    }

    handleFileInput(files: FileList) {
        if (files.length > 0) {
            const file = files[0];
            this.uploadedFile = file;
            this.UploadFilesForAssignment(this.assignmentData.assignmentId, this.assignmentData.classroomId, this.assignmentData.subjectId);
        }
    }

    UploadFilesForAssignment(assignmentId: string, classroomId: number, subjectId: number) {
        this.spinner.show();
        this.error = '';
        if (this.uploadedFile && assignmentId && classroomId && subjectId) {
            let fileName = classroomId + "/" + subjectId + "/" + assignmentId + "/" + this.uploadedFile.name;
            this.uploadService.uploadDocument('Assignments', fileName, '', this.uploadedFile).subscribe(() => {
                this.spinner.hide();
                this.getAllDocumentsByAssignment();
            }, (error) => {
                this.spinner.hide();
                this.error = "Error occurred while uploading document."
            })
        }
    }
}
