import { Component, OnInit } from "@angular/core";
import { LeaveService } from "@hr-core";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { RoleService } from "projects/common/src/lib";
import { AddEditChapterComponent } from "../add-edit-chapter-setup/add-edit-chapter-setup.component";
import { CourseService } from "../../../core/service";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./chapter-setup.component.html",
    styleUrls: ["chapter-setup.component.scss"],
})
export class ChapterSetupComponent implements OnInit {
    chapterData: any[];
    employeeForm: FormGroup;
    chapterModalRef: BsModalRef;
    courses: any[];
    classes: any = [];
    subjects: any = [];

    constructor(private courseService: CourseService,
        private modalService: BsModalService,
        private roleService: RoleService,
        private formBuilder: FormBuilder,
        private activedRoute: ActivatedRoute,
        private toastr: ToastrService) { }

    ngOnInit() {
        this.getCourses();
        this.createForm();
        this.setFormData();
    }

    createForm() {
        this.employeeForm = this.formBuilder.group({
            course: [null, [Validators.required]],
            className: [null, [Validators.required]],
            subjectSetupId: [null, [Validators.required]]
        });
    }

    setFormData() {
        this.activedRoute.queryParams.subscribe(result => {
            if (result.course) {
                this.courseService.getClassesByCourseId(result.course).subscribe(res => {
                    if (res) {
                        this.classes = res;
                    } else {
                        this.classes = [];
                    }
                })
            }
            if (result.course && result.className) {
                this.courseService.getSubjectsByClassId(result.course, result.className).subscribe(res => {
                    if (res) {
                        this.subjects = res;
                    } else {
                        this.subjects = [];
                    }
                })
            }
            let temp = {
                course: parseInt(result.course),
                className: parseInt(result.className),
                subjectSetupId: parseInt(result.subject)
            }
            this.employeeForm.patchValue(temp);
            this.getChapterData();
        })
    }

    getChapterData() {
        if (this.employeeForm.value['subjectSetupId']) {
            this.courseService.getChaptersBySubjectId(this.employeeForm.value['subjectSetupId']).subscribe((res) => {
                if (res) {
                    this.chapterData = res;
                } else {
                    this.chapterData = [];
                }
            }, err => {
                if (err.status == 406) {
                    this.chapterData = [];
                    this.toastr.error(err['error'].message, 'Error');
                }
            });
        }
    }

    getCourses() {
        this.courseService.getCourses().subscribe(res => {
            if (res) {
                this.courses = res;
            } else {
                this.courses = [];
            }
        })
    }

    getClassesByCourseId(event) {
        if (event && event.courseId) {
            this.courseService.getClassesByCourseId(event.courseId).subscribe(res => {
                if (res) {
                    this.classes = res;
                } else {
                    this.classes = [];
                }
            })
        }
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

    addEditChapter(rowIndex?: number, designationIndex?: number) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {
            const chapterData = this.chapterData[rowIndex];
            initialState = {
                chapterData: { courseId: this.employeeForm.value['course'], gradeId: this.employeeForm.value['className'], subjectSetupId: this.employeeForm.value['subjectSetupId'], ...chapterData },
            };
        } else {
            const chapterData = { courseId: this.employeeForm.value['course'], gradeId: this.employeeForm.value['className'], subjectSetupId: this.employeeForm.value['subjectSetupId'] };
            initialState = {
                chapterData: { ...chapterData },
            };
        }

        this.chapterModalRef = this.modalService.show(AddEditChapterComponent, { initialState, class: "modal-md" });
        this.chapterModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getChapterData();
            }
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
