import {ChangeDetectorRef, Component, OnInit, ViewChild} from '@angular/core';
import {Chapter, StudentSubjectMapping, Topic} from "models";
import {BsModalRef, BsModalService} from "ngx-bootstrap/modal";
import {NgxSpinnerService} from "ngx-spinner";
import {LookupService, RoleService} from "../../../../../../common/src/lib/service";
import {ActivatedRoute} from "@angular/router";
import {FormBuilder, Validators} from "@angular/forms";
import {AssessmentService} from "@academic-core";
import {LmsChaptersClassroomSubjectService} from "../../../core/service/lms-chapters-classroom-subject.service";
import {AddEditChapterComponent} from "./add-edit-chapter/add-edit-chapter.component";
import {AddEditTopicComponent} from "./add-edit-topic/add-edit-topic.component";
import {NgSelectComponent} from "@ng-select/ng-select";
import { ToastrService } from 'ngx-toastr';


@Component({
    selector: 'app-chapter-topics',
    templateUrl: './chapter-topics.component.html',
    styleUrls: ['./chapter-topics.component.scss']
})
export class ChapterTopicsComponent implements OnInit {
    @ViewChild(NgSelectComponent) ngSelectComponent: NgSelectComponent;

    studentData: StudentSubjectMapping[] = [];
    academicYears: string[] = [];
    subjectsList: any[];
    filterForm = this.formBuilder.group({
        classroomId: [null, Validators.required],
        subjectId: [null, Validators.required]
    });
    columnMetaInfo: any;
    selectStudentModalRef: BsModalRef;
    chaptersList: Chapter[] = [];
    selectedChapter: Chapter;
    topicsList: any = [];
    examinationModalRef: BsModalRef;
    selectedTopic: Topic;
    isFormSubmitted: boolean;
    isFormLoaded: boolean = false;


    constructor(private modalService: BsModalService,
                private spinner: NgxSpinnerService,
                private lookupService: LookupService,
                private activedRoute: ActivatedRoute,
                private cd: ChangeDetectorRef,
                private roleService: RoleService,
                private formBuilder: FormBuilder,
                private assessmentService: AssessmentService,
                private lmsChaptersClassroomSubjectService: LmsChaptersClassroomSubjectService,
                private toastr: ToastrService
    ) {

    }

    addTopic() {
        const initialState = {
            chapter: this.selectedChapter
        };
        this.examinationModalRef = this.modalService.show(AddEditTopicComponent, {initialState, class: "modal-md"});
        this.examinationModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.topicsList = [];
                this.selectChapter(this.selectedChapter);
            }
        });

    }

    selectTopic(topic: Topic) {
        this.selectedTopic = topic;
    }


    editTopic() {

        const initialState = {
            Topic: this.selectedTopic,
            chapter: this.selectedChapter
        };
        this.examinationModalRef = this.modalService.show(AddEditTopicComponent, {initialState, class: "modal-md"});
        this.examinationModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.topicsList = [];
                this.selectChapter(this.selectedChapter);
            }
        });
    }

    classroomChangeEvent(item: number) {

        if (!this.isFormLoaded) {
            this.filterForm.patchValue({
                classroomId: item
            });
            this.isFormLoaded = true;
        } else {
            this.filterForm.patchValue({
                classroomId: item,
                subjectId: null
            });
        }
        this.subjectsList = [];
        this.getSubjects();
    }


    private getSubjects() {
        const data = {
            classroomId: this.filterForm.value.classroomId
        };
        this.assessmentService.getSubjectsByClassroomId(data).subscribe((res) => {
            if (res) {
                this.subjectsList = res;
                this.getStudentMappedToSubject();
            }
        }, err => {
        });
    }

    getStudentMappedToSubject() {
        this.getChapterData();
    }

    getChapterData() {
        const data = {
            classroomId: this.filterForm.value.classroomId,
            subjectId: this.filterForm.value.subjectId
        };

        this.spinner.show();
        this.lmsChaptersClassroomSubjectService.getChapters(data).subscribe((res: any) => {
            if (res) {
                this.topicsList = [];
                this.chaptersList = res;
            }
            this.spinner.hide();
        }, error1 => {
            this.chaptersList = [];
        });
    }


    deleteTopic(topic: Topic) {
        this.lmsChaptersClassroomSubjectService.deleteTopic(topic.topicId).subscribe(res => {
            this.toastr.success('Request has been submitted successfully.','Success');
            // this.selectedChapter = null;
            this.topicsList = [];
            this.selectChapter(this.selectedChapter);
        });
    }

    selectChapter(chapter: Chapter) {
        this.selectedChapter = chapter;
        const data = {
            chapterId: chapter?.chapterId
        };
        this.lmsChaptersClassroomSubjectService.getTopics(data).subscribe((res: any) => {
            if (res) {
                this.topicsList = res;
            }
        }, error => {
            this.topicsList = [];
        });
    }

    addChapter() {
        const initialState = this.filterForm.getRawValue();
        this.examinationModalRef = this.modalService.show(AddEditChapterComponent, {initialState, class: "modal-md"});
        this.examinationModalRef.content.onClose.subscribe(result => {
            if (result) {
                this.chaptersList = [];
                this.getChapterData();
            }
        });

    }

    editChapter() {
        const initialState = {
            chapter: this.selectedChapter,
        };
        this.examinationModalRef = this.modalService.show(AddEditChapterComponent, {initialState, class: "modal-md"});
        this.examinationModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.chaptersList = [];
                this.getChapterData();
            }
        });
    }

    ngOnInit() {
        this.getQueryData();
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }


    deleteChapter(chapter: Chapter) {
        this.lmsChaptersClassroomSubjectService.deleteChapter(chapter.chapterId).subscribe(res => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.chaptersList = [];
            this.topicsList = [];
            this.getChapterData();
        });
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(params => {
            if (params && params.classroomId && params.subjectId) {
                this.filterForm.patchValue({
                    classroomId: params.classroomId,
                   subjectId: parseInt(params.subjectId)
                });
            }
        })
    }

}

