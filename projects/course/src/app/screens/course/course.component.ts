import { ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { BsModalService, BsModalRef } from "ngx-bootstrap/modal";
import { Course, Classroom } from "models";
import { NgxSpinnerService } from "ngx-spinner";
import { RoleService, ThemeHelpersService } from "projects/common/src/lib";
import { Router } from "@angular/router";
import { Type } from "../../core/constant";
import { ToastrService } from "ngx-toastr";
import { CourseService } from "../../core/service";
import { CourseCreationComponent } from "./course-creation/course-creation.component";
import { AddCourseDetailComponent } from "./configure-course/add-course-detail.component";

@Component({
    templateUrl: "./course.component.html",
    styleUrls: ["course.component.scss"],
})
export class CourseComponent implements OnInit {
    selectedCourse: any;
    selectedClass: any;
    selectedSubject: any;
    selectedChapter: any;
    courseList: any[] = [];
    classes: any = [];
    subjects: any = [];
    chapters: any = [];
    topics: any = [];
    courseModalRef: BsModalRef;
    isSchool = false;

    constructor(
        private modalService: BsModalService,
        private courseService: CourseService,
        private spinner: NgxSpinnerService,
        private roleService: RoleService,
        private themeHelper: ThemeHelpersService,
        private toastr: ToastrService,
        private cd: ChangeDetectorRef) {

    }

    ngOnInit() {
        this.spinner.show();
        this.getCourses();
    }


    getCourses() {
        this.spinner.hide();
        this.courseService.getCourses().subscribe((response) => {
            this.spinner.hide();
            if (response) {
                this.courseList = response;
                if (this.selectedCourse) {
                    this.selectedCourse = this.courseList.find((x) => x.courseId === this.selectedCourse.courseId);
                    this.getClassesByCourseId(this.selectedCourse);
                } else {
                    this.selectedCourse = this.courseList[0];
                    this.getClassesByCourseId(this.selectedCourse);
                }
            } else {
                this.courseList = [];
            }
        }, err => {
            this.spinner.hide();
            if (err.status === 406) {
                this.courseList = [];
            }
        });
    }

    private initialCourseModal(initialState) {
        this.courseModalRef = this.modalService.show(CourseCreationComponent, { initialState, class: "modal-lg" });
        this.courseModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getCourses();
                setTimeout(() => {
                    this.getClassesByCourseId(this.selectedCourse);
                }, 300);
            }
        });
    }

    addCourse() {
        const initialState = {
            classData: {}
        };
        this.initialCourseModal(initialState);
    }

    editCourseFromList(data) {
        const initialState = {
            classData: { ...data }
        };
        this.initialCourseModal(initialState);
    }

    deleteCourse(data: any) {
        this.spinner.show();
        this.courseService.deleteCourse(data.courseId).subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.spinner.hide();
            this.getCourses();
        }, error => {
            this.spinner.hide();
            if (error.status === 400) {
                this.toastr.error(error['error'].message, 'Error');
            }
        });
    }

    addClass() {
        const initialState = {
            classData: { type: 'Class', value: 'gradeName', courseId: this.selectedCourse.courseId }
        };
        this.initialClassModal(initialState);
    }

    editClass(data) {
        const initialState = {
            classData: { type: 'Class', value: 'gradeName', ...data }
        };
        this.initialClassModal(initialState);
    }

    addSubject() {
        const initialState = {
            classData: { type: 'Subject', value: 'subjectName', courseId: this.selectedCourse.courseId, gradeId: this.selectedClass.gradeId }
        };
        this.initialClassModal(initialState);
    }

    editSubject(data) {
        const initialState = {
            classData: { type: 'Subject', value: 'subjectName', courseId: this.selectedCourse.courseId, ...data }
        };
        this.initialClassModal(initialState);
    }

    addChapter() {
        const initialState = {
            classData: { type: 'Chapter', value: 'chapterName', courseId: this.selectedCourse.courseId, subjectSetupId: this.selectedSubject.subjectId }
        };
        this.initialClassModal(initialState);
    }

    editChapter(data) {
        const initialState = {
            classData: { type: 'Chapter', value: 'chapterName', courseId: this.selectedCourse.courseId, ...data }
        };
        this.initialClassModal(initialState);
    }

    addTopic() {
        const initialState = {
            classData: { type: 'Topic', value: 'topicName', courseId: this.selectedCourse.courseId, chapterId: this.selectedChapter.chapterId }
        };
        this.initialClassModal(initialState);
    }

    editTopic(data) {
        const initialState = {
            classData: { type: 'Topic', value: 'topicName', courseId: this.selectedCourse.courseId, ...data }
        };
        this.initialClassModal(initialState);
    }

    private initialClassModal(initialState) {
        this.courseModalRef = this.modalService.show(AddCourseDetailComponent, { initialState, class: "modal-md" });
        this.courseModalRef.content.onClose.subscribe((result) => {
            if (result) {
                setTimeout(() => {
                    this.getClassesByCourseId(this.selectedCourse);
                    this.getSubjectsByClassId(this.selectedClass);
                    this.getChaptersBySubjectId(this.selectedSubject);
                    this.getTopicsByChapterId(this.selectedChapter);
                }, 300);
            }
        });
    }

    deleteClass(data: any) {
        this.spinner.show();
        this.courseService.deleteClass(data.courseId, data.gradeId).subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.spinner.hide();
            this.selectedClass = null;
            this.getClassesByCourseId(this.selectedCourse);
        }, error => {
            this.spinner.hide();
            if (error.status === 400) {
                this.toastr.error(error['error'].message, 'Error');
            }
        });
    }

    deleteSubject(data: any) {
        this.spinner.show();
        this.courseService.deleteSubject(data.setupId).subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.spinner.hide();
            this.selectedSubject = null;
            this.getSubjectsByClassId(this.selectedClass);
        }, error => {
            this.spinner.hide();
            if (error.status === 400) {
                this.toastr.error(error['error'].message, 'Error');
            }
        });
    }

    deleteChapter(data: any) {
        this.spinner.show();
        this.courseService.deleteChapter(data.chapterId).subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.spinner.hide();
            this.selectedChapter = null;
            this.getChaptersBySubjectId(this.selectedSubject);
        }, error => {
            this.spinner.hide();
            if (error.status === 400) {
                this.toastr.error(error['error'].message, 'Error');
            }
        });
    }

    deleteTopic(data: any) {
        this.spinner.show();
        this.courseService.deleteTopic(data.chapterId, data.setupId).subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.spinner.hide();
            this.getTopicsByChapterId(this.selectedChapter);
        }, error => {
            this.spinner.hide();
            if (error.status === 400) {
                this.toastr.error(error['error'].message, 'Error');
            }
        });
    }

    getClassesByCourseId(event) {
        this.selectedCourse = event;
        this.selectedClass = null;
        this.selectedSubject = null;
        this.selectedChapter = null;
        if (event && event.courseId) {
            this.courseService.getClassesByCourseId(event.courseId).subscribe(res => {
                if (res) {
                    this.classes = res;
                    this.subjects = [];
                    this.chapters = [];
                    this.topics = [];
                } else {
                    this.classes = [];
                    this.subjects = [];
                    this.chapters = [];
                    this.topics = [];
                }
            }, err => {
                if (err.status === 406) {
                    this.toastr.error(err['error']['message'], 'Error');
                    this.subjects = [];
                    this.chapters = [];
                    this.topics = [];
                }
            })
        }
    }

    getSubjectsByClassId(event) {
        this.selectedClass = event;
        this.selectedSubject = null;
        this.selectedChapter = null;
        if (event && event.courseId && event.gradeId) {
            this.courseService.getSubjectsByClassId(event.courseId, event.gradeId).subscribe(res => {
                if (res) {
                    this.subjects = res;
                    this.chapters = [];
                    this.topics = [];
                } else {
                    this.subjects = [];
                    this.chapters = [];
                    this.topics = [];
                }
            }, err => {
                if (err.status === 406) {
                    this.toastr.error(err['error']['message'], 'Error');
                    this.subjects = [];
                    this.chapters = [];
                    this.topics = [];
                }
            })
        }
    }

    getChaptersBySubjectId(event) {
        this.selectedSubject = event;
        this.selectedChapter = null;
        if (event && event.subjectId) {
            this.courseService.getChaptersBySubjectId(event.subjectId).subscribe(res => {
                if (res) {
                    this.chapters = res;
                    this.topics = [];
                } else {
                    this.chapters = [];
                    this.topics = [];
                }
            }, err => {
                if (err.status === 406) {
                    this.toastr.error(err['error']['message'], 'Error');
                    this.chapters = [];
                    this.topics = [];
                }
            })
        }
    }

    getTopicsByChapterId(event) {
        this.selectedChapter = event;
        if (event && event.chapterId) {
            this.courseService.getTopicsByChapterId(event.chapterId).subscribe(res => {
                if (res) {
                    this.topics = res;
                } else {
                    this.topics = [];
                }
            }, err => {
                if (err.status === 406) {
                    this.toastr.error(err['error']['message'], 'Error');
                    this.topics = [];
                }
            })
        }
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
