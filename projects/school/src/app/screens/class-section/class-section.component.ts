import { Component, OnInit } from "@angular/core";
import { BsModalService, BsModalRef } from "ngx-bootstrap/modal";
import { SchoolService } from "../../core/service";
import { Course, Classroom } from "models";
import { AddEditClassComponent } from "../../shared/components";
import { AddEditSectionComponent } from "../../shared/components/add-edit-section/add-edit-section.component";
import { NgxSpinnerService } from "ngx-spinner";
import { CdkDragDrop, moveItemInArray } from "@angular/cdk/drag-drop";
import { RoleService, ThemeHelpersService } from "projects/common/src/lib";
import { Router } from "@angular/router";
import { Type } from "../../core/constant";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./class-section.component.html",
    styleUrls: ["class-section.component.scss"],
})
export class SchoolClassSectionComponent implements OnInit {
    title: string = "class";
    selectedCourse: Course;
    courseList: Course[] = [];
    courseListBack: Course[] = [];
    classModalRef: BsModalRef;
    searchClass: string;
    showInactive = false;
    showInActiveSection = false;
    isSchool = false;

    constructor(
        private modalService: BsModalService,
        private schoolService: SchoolService,
        private spinner: NgxSpinnerService,
        private roleService: RoleService,
        private themeHelper: ThemeHelpersService,
        private toastr: ToastrService,
        private router: Router) {
        this.themeHelper.listen().subscribe(data => {
            if (data[0] === 'school:type') {
                if (data[1] === false) {
                    this.router.navigate(['/degree-department']);
                } else {

                }
            } else if (data[0] === 'update:class') {
               this.selectedCourse = data[1];
            }
        });
    }

    ngOnInit() {
        this.spinner.show();
        this.getProfileType();
        this.getCourses();
    }

    getProfileType() {
        this.schoolService.getSchoolProfileType().subscribe((response) => {
            this.isSchool = response.type === Type.school ? true : false;
        });
    }

    getCourses() {
        this.showInActiveSection = false;
        this.schoolService.getCourses(this.showInactive).subscribe((response) => {
            this.spinner.hide();
            this.courseList = [...response];
            this.courseListBack = [...response];
            if (this.selectedCourse) {
                this.selectedCourse = this.courseList.find((x) => x.courseId === this.selectedCourse.courseId);
            }
        }, err => {
            this.spinner.hide();
            if (err.status === 406) {
                this.courseList = [];
                this.courseListBack = [];
            }
        });
    }

    private initialClassModal(initialState) {
        this.classModalRef = this.modalService.show(AddEditClassComponent, { initialState });
        this.classModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getCourses();
                setTimeout(()=> {
                    this.getSections(this.selectedCourse);
                }, 300);
            }
        });
    }

    addClass() {
        const initialState = {
            classData: {},
            isSchool: this.isSchool
        };
        this.initialClassModal(initialState);
    }

    editClassFromList(data) {
        const initialState = {
            classData: { ...data },
            isSchool: this.isSchool
        };
        this.initialClassModal(initialState);
    }

    // editClass() {
    //     const selectedCourse: any = { ...this.selectedCourse };
    //     selectedCourse.isActive = this.selectedCourse.isActive ? "Y" : "N";
    //     this.schoolService.updateClassroom(selectedCourse).subscribe((result) => {
    //         if (result) {
    //             this.getCourses();
    //         }
    //     });
    // }

    searchSelectionEvent() {
        if (this.searchClass && this.searchClass !== "") {
            this.courseList = this.courseListBack.filter((x) =>
                x.courseName.toLocaleLowerCase().match(this.searchClass.toLocaleLowerCase())
            );
        } else {
            this.courseList = [...this.courseListBack];
        }

        this.selectedCourse = null;
    }

    addeditSection(data?: Classroom) {
        const initialState = {
            classData: { ...this.selectedCourse, isSchool: this.isSchool },
            sectionData: { ...data },
            isSchool: this.isSchool
        };
        console.log(initialState);
        this.classModalRef = this.modalService.show(AddEditSectionComponent, { initialState });
        this.classModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.spinner.show();
                this.getSections(this.selectedCourse);
            }
        });
    }

    deleteClassroom(data: any) {
        this.spinner.show();
        this.schoolService.deleteClassroom(data.courseId).subscribe((deleteRes) => {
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

    deleteSection(data: any) {
        this.spinner.show();
        this.schoolService.deleteSection(data.classroomId).subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            this.spinner.hide();
            this.getSections(this.selectedCourse);
        }, error => {
            this.spinner.hide();
            if (error.status === 400) {
                this.toastr.error(error['error'].message, 'Error');
            }
        });
    }

    classDrop(event: CdkDragDrop<string[]>) {
        // console.log(this.courseList[event.previousIndex]);
        // console.log(this.courseList[event.currentIndex]);
        // return;
        const data: Course = { ...this.courseList[event.previousIndex] };
        const dataCurrent: Course = { ...this.courseList[event.currentIndex] };
        this.schoolService.changeCourseOrder(data.courseId, data.displayOrder, dataCurrent.displayOrder).subscribe((res) => {
            console.log(res);
        });
        moveItemInArray(this.courseList, event.previousIndex, event.currentIndex);
    }

    sectionDrop(event: CdkDragDrop<string[]>) {
        const data: Classroom = { ...this.selectedCourse.classroomsList[event.previousIndex] };
        this.schoolService.changeSectionOrder(data.courseId, data.classroomId, event.previousIndex + 1, event.currentIndex + 1).subscribe((res) => {
            console.log(res);
        });
        moveItemInArray(this.selectedCourse.classroomsList, event.previousIndex, event.currentIndex);
    }

    getSections(course: Course) {
        this.selectedCourse = course;
        this.spinner.show();
        this.schoolService.getSection(this.showInActiveSection, this.selectedCourse?.courseId).subscribe((response) => {
            this.spinner.hide();
            this.selectedCourse.classroomsList = [...response];
        }, error => {
            this.spinner.hide();
            if (error.status == 406) {
                this.selectedCourse.classroomsList = [];
            }
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
