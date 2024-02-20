import { Component, ElementRef, OnInit, ViewChild } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators, FormControl } from "@angular/forms";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { CommonUtility, DefaultDateOption, ThemeHelpersService, UploadService } from "projects/common/src/public-api";
import { Classroom } from "models";
import { NgxSpinnerService } from "ngx-spinner";
import { CourseService } from "../../../core/service";
import { VideoUploadComponent } from "projects/common/src/lib/components/video-upload/video-upload.component";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-course-detail.component.html",
    styleUrls: ["add-course-detail.component.scss"],
})
export class AddCourseDetailComponent implements OnInit {
    @ViewChild('videoUpload') videoUpload: VideoUploadComponent;
    classData: any;
    classroomForm: FormGroup;
    onClose: Subject<boolean> = new Subject();
    isFormSubmitted: boolean;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };
    error: string;
    isEdit: boolean;
    classes: any = [];
    subjects: any = [];
    chapters: any = [];
    isTopic = false;
    isChapter = false;
    isSubject = false;
    isClass = false;
    uploadedVideo: any;
    videoUrl: any;

    constructor(private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private courseService: CourseService,
        public themeHelper: ThemeHelpersService,
        private uploadService: UploadService,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService) {
    }

    ngOnInit() {
        this.getClasses();
        this.getSubjects();
        this.getChaptersBySubjectId();
        this.createForm();
        if (this.classData.type === 'Class') {
            this.isEdit = this.classData.setupId ? true : false;
            this.classroomForm.addControl(this.classData?.value, new FormControl());
            this.classroomForm.addControl('gradeId', new FormControl());
        } else if (this.classData.type === 'Subject') {
            this.isEdit = this.classData.setupId ? true : false;
            this.classroomForm.addControl(this.classData?.value, new FormControl());
            this.classroomForm.addControl('gradeId', new FormControl(this.classData?.gradeId));
            this.classroomForm.addControl('subjectId', new FormControl());
        } else if (this.classData.type === 'Chapter') {
            this.isEdit = this.classData.setupId ? true : false;
            this.classroomForm.addControl(this.classData?.value, new FormControl());
            this.classroomForm.addControl('chapterId', new FormControl());
            this.classroomForm.addControl('chapterTitle', new FormControl());
            this.classroomForm.addControl('chapterDesc', new FormControl());
            this.classroomForm.addControl('subjectSetupId', new FormControl(this.classData?.subjectSetupId));
        } else if (this.classData.type === 'Topic') {
            this.isEdit = this.classData.setupId ? true : false;
            this.classroomForm.addControl(this.classData?.value, new FormControl());
            this.classroomForm.addControl('chapterId', new FormControl(this.classData?.chapterId));
            this.classroomForm.addControl('videoUrl',  new FormControl(this.classData?.videoUrl));
            this.classroomForm.addControl('topicDesc',  new FormControl(this.classData?.topicDesc));
        }
        if (this.isEdit) {
            this.setFormData();
        }
    }

    getClasses() {
        this.courseService.getCourseClasses().subscribe(res => {
            if (res) {
                this.classes = res;
            } else {
                this.classes = [];
            }
        })
    }

    getSubjects() {
        this.courseService.getCourseSubjects().subscribe(res => {
            if (res) {
                this.subjects = res;
            } else {
                this.subjects = [];
            }
        })
    }

    getChaptersBySubjectId() {
        if (this.classData.subjectSetupId) {
            this.courseService.getChaptersBySubjectId(this.classData.subjectSetupId).subscribe(res => {
                if (res) {
                    this.chapters = res;
                } else {
                    this.chapters = [];
                }
            }, err => {
                if (err.status === 406) {
                    this.chapters = [];
                }
            })
        }
    }

    private createForm() {
        this.classroomForm = this.formBuilder.group({
            courseId: [this.classData.courseId, [Validators.required]],
            setupId: [null]
        });
    }

    private setFormData() {
        const classData: any = { ...this.classData };
        this.classroomForm.patchValue(classData);
        if (this.classData.type === 'Topic') {
            this.retrieveFile();
        }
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
        if (this.classData?.type === 'Class') {
            if (this.classroomForm.value['gradeId'] == null || this.classroomForm.value['gradeId'] == '') {
                this.isClass = true;
                return;
            } else {
                this.isClass = false;
            }
            const grade = this.classes.filter(ele => ele.defaultCourseSetupId == this.classroomForm.value['gradeId']);
            if (grade && grade.length > 0) {
                this.classroomForm.get('gradeName').setValue(grade[0].courseName);
            }
        } else if (this.classData?.type === 'Subject') {
            if (this.classroomForm.value['subjectId'] == null || this.classroomForm.value['subjectId'] == '') {
                this.isSubject = true;
                return;
            } else {
                this.isSubject = false;
            }
            const subject = this.subjects.filter(ele => ele.defaultSchoolSubjectSetupId == this.classroomForm.value['subjectId']);
            if (subject && subject.length > 0) {
                this.classroomForm.get('subjectName').setValue(subject[0].subjectName);
            }
        } else if (this.classData?.type === 'Chapter') {
            if (this.classroomForm.value['chapterId'] == null || this.classroomForm.value['chapterId'] == '') {
                this.isChapter = true;
                return;
            } else {
                this.isChapter = false;
            }
            const chapter = this.chapters.filter(ele => ele.chapterId == this.classroomForm.value['chapterId']);
            if (chapter && chapter.length > 0) {
                this.classroomForm.get('chapterName').setValue(chapter[0].chapterName);
                this.classroomForm.get('chapterTitle').setValue(chapter[0].chapterTitle);
                this.classroomForm.get('chapterDesc').setValue(chapter[0].chapterDesc);
            }
        } else if (this.classData?.type === 'Topic') {
            if (this.classroomForm.value['topicName'] == null || this.classroomForm.value['topicName'] == '') {
                this.isTopic = true;
                return;
            } else {
                this.isTopic = false;
            }
        }
        if (this.classroomForm.invalid) {
            return;
        }
        this.spinner.show();
        let classroomCall = null;
        if (this.classData?.type === 'Class') {
            classroomCall = this.isEdit ? this.courseService.updateClass(this.classroomForm.value) : this.courseService.addClass(this.classroomForm.value);
        } else if (this.classData?.type === 'Subject') {
            classroomCall = this.isEdit ? this.courseService.updateSubject(this.classroomForm.value) : this.courseService.addSubject(this.classroomForm.value);
        } else if (this.classData?.type === 'Chapter') {
            classroomCall = this.isEdit ? this.courseService.updateChapter(this.classroomForm.value) : this.courseService.addChapter(this.classroomForm.value);
        } else if (this.classData?.type === 'Topic') {
            classroomCall = this.isEdit ? this.courseService.updateTopic(this.classroomForm.value) : this.courseService.addTopic(this.classroomForm.value);
        }
        classroomCall.subscribe(
            () => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                this.spinner.hide();
                if (error.status === 400) {
                    this.error = error?.error?.message;
                }
            }
        );
    }

    uploadedFile(file: File) {
        const fileName = 'Topic';
        this.uploadedVideo = file;
        console.log(this.classroomForm.value);
        const queryParams = CommonUtility.convertObjectToParams({
            module: "OnlineClasses",
            chapterID: this.classroomForm.value?.chapterId,
            contentType: "video/mp4",
            topicId: this.classroomForm.value?.topicName,
            courseID: this.classroomForm.value?.chapterId
        });
        this.courseService.uploadVideo(this.uploadedVideo, queryParams).subscribe((res) => {
            this.videoUrl = res.URL;
            const params = {
                module: 'OnlineClasses',
                fileName: fileName
            }
            // this.uploadService.getDocument(params).subscribe((data) => {
            //     // this.image = fileName + '.' + file.type.split('/')[1];
            // }, err => {
            //     // this.image = Images.school;
            // });
        });
    }

    retrieveFile() {
        const queryParams = CommonUtility.convertObjectToParams({
            module: "OnlineClasses",
            chapterID: this.classroomForm.value?.chapterId,
            contentType: "video/mp4",
            topicId: this.classroomForm.value?.topicName,
            courseID: this.classroomForm.value?.chapterId
        });
        this.courseService.retrieveVideo(queryParams).subscribe((res) => {
            this.videoUpload.setVideoUrl(res.URL);
        });
    }
}
