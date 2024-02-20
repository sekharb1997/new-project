import { Component, OnInit } from "@angular/core";
import { Course, Classroom, Degree, Department } from "models";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { SchoolService } from "../../core/service";
import { AddEditSectionComponent } from "../../shared/components/add-edit-section/add-edit-section.component";
import { AddEditDepartmentComponent } from "../../shared/components/add-edit-department/add-edit-department.component";
import { AddEditDegreeComponent } from "../../shared/components/add-edit-degree/add-edit-degree.component";
import { NgxSpinnerService } from "ngx-spinner";
import { CdkDragDrop, moveItemInArray } from "@angular/cdk/drag-drop";
import { MessageService, RoleService, ThemeHelpersService } from "projects/common/src/lib";
import { Router } from "@angular/router";
import { AddEditYearComponent } from "../../shared/components/add-edit-year/add-edit-year.component";
import { ToastrService } from "ngx-toastr";
import Swal from "sweetalert2";

@Component({
    templateUrl: "./degree-department.component.html",
    styleUrls: ["degree-department.component.scss"],
})
export class SchoolDegreeDepartmentComponent implements OnInit {
    selectedDegree: Degree;
    selectedDepartment: Department;
    selectedCourse: Course;
    degreeList: Degree[] = [];
    degreeListBack: Degree[] = [];
    classModalRef: BsModalRef;
    searchDegree: string;
    showInactive = false;
    showInactiveDepartment = false;
    showInactiveYear = false;
    showInactiveSection = false;

    constructor(private toastr: ToastrService,
        private modalService: BsModalService, 
        private schoolService: SchoolService, private spinner: NgxSpinnerService, private messageService: MessageService, private themeHelper: ThemeHelpersService, private router: Router,
        private roleService: RoleService) {
        this.themeHelper.listen().subscribe(data => {
            if (data[0] === 'school:type') {
                if (data[1] === true) {
                    this.router.navigate(['/class-section']);
                } else {

                }
            }
        });
    }

    ngOnInit() {
        this.spinner.show();
        this.getDegrees();
    }

    getDegreesAfterUpdate(){
        this.searchDegree = '';
        this.showInactive = false;
        if(document.getElementById("checkbox")) {
            (<any>document.getElementById("checkbox")).checked=false;
        }
        this.getDegrees();
    }

    getDegrees() {
        this.showInactiveDepartment = false;
        this.selectedDegree = null;
        this.selectedDepartment = null;
        this.selectedCourse = null;
        this.showInactiveSection = false;
        this.showInactiveYear = false;
        this.spinner.show();
        this.schoolService.getDegrees(this.showInactive).subscribe((response) => {
            if(response && response.length > 0) {
                this.spinner.hide();
                this.degreeList = [...response];
                this.degreeListBack = [...response];
                if (this.selectedDegree) {
                    this.selectedDegree = this.degreeList.find((x) => x.degreeId === this.selectedDegree.degreeId);
                }
            } else {
                this.degreeList = [];
                this.degreeListBack = [];
            }
        }, error => {
            this.spinner.hide();
            this.degreeList = [];
            this.degreeListBack = [];
        });
    }

    getDepartments(degree: Degree) {
        this.selectedDepartment = null;
        this.selectedCourse = null;
        this.selectedDegree = degree;
        this.selectedDegree.deptList = [];
        this.showInactiveSection = false;
        this.showInactiveYear = false;
        this.spinner.show();
        this.schoolService.getDepartment(this.showInactiveDepartment, this.selectedDegree?.degreeId).subscribe((response) => {
            this.spinner.hide();
            response = response.map(e => ({ ...e, isActive: e.isActive == 'Y' ? true : false }))
            this.selectedDegree.deptList = [...response];
        }, error => {
            this.selectedDegree.deptList = [];
            this.spinner.hide();
        });
    }

    getClassrooms(data: Department) {
        this.showInactiveSection = false;
        this.selectedDepartment = data;
        this.selectedCourse = null;
        this.selectedDepartment.coursesList = [];
        this.spinner.show();
        this.schoolService.getCourses(this.showInactiveYear, data.deptId).subscribe((response) => {
            this.spinner.hide();
            this.selectedDepartment.coursesList = [...response];
        }, error => {
            this.spinner.hide();
        });
    }

    getSections(course: Course) {
        this.selectedCourse = course;
        this.selectedCourse.classroomsList = [];
        this.spinner.show();
        this.schoolService.getSection(this.showInactiveSection, this.selectedCourse?.courseId).subscribe((response) => {
            this.spinner.hide();
            this.selectedCourse.classroomsList = [...response];
        }, error => {
            this.spinner.hide();
        });
    }

    searchSelectionEvent() {
        if (this.searchDegree && this.searchDegree !== "") {
            this.degreeList = this.degreeListBack.filter((x) =>
                x.degreeName.toLocaleLowerCase().match(this.searchDegree.toLocaleLowerCase())
            );
        } else {
            this.degreeList = [...this.degreeListBack];
        }
        this.selectedDegree = null;
    }

    addEditDegree(isAdd?: boolean, item?: Degree) {
        const initialState = {
            degreeData: isAdd ? {} : { ...item },
        };
        this.classModalRef = this.modalService.show(AddEditDegreeComponent, { initialState });
        this.classModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getDegreesAfterUpdate();
            }
        });
    }

    editDegree() {
        let selectedDegree: any = { ...this.selectedDegree };
        selectedDegree.isActive = this.selectedDegree.isActive ? "Y" : "N";
        this.spinner.show();
        this.schoolService.updateDegrees(selectedDegree).subscribe((result) => {
            if (result) {
                this.getDegreesAfterUpdate();
            }
            this.spinner.hide();
        }, error => {
            if (error.status === 400) {
                this.messageService.error(400, 'There is something wrong', 'Error');
            } 
            this.spinner.hide();
        });
    }

    addEditDepartment(isAdd?: boolean, item?: Department) {

        const initialState = {
            departmentData: isAdd ? { degreeId: this.selectedDegree?.degreeId, degree: this.selectedDegree } : { ...item, degreeId: this.selectedDegree?.degreeId, degree: this.selectedDegree },
        };
        this.classModalRef = this.modalService.show(AddEditDepartmentComponent, { initialState });
        this.classModalRef.content.onClose.subscribe((result) => {
            if (result) {
                //this.getDegreesAfterUpdate();
                this.getDepartments(this.selectedDegree);
            }
        });
    }

    addEditYear(isAdd?: boolean, item?: Department) {
        const initialState = {
            yearData: isAdd ? { deptId: this.selectedDepartment?.deptId,degreeId:this.selectedDegree.degreeId, dept: this.selectedDepartment } : { ...item, deptId: this.selectedDepartment?.deptId,degreeId:this.selectedDegree.degreeId, dept: this.selectedDepartment },
        };
        console.log('initialState', initialState);
        this.classModalRef = this.modalService.show(AddEditYearComponent, { initialState });
        this.classModalRef.content.onClose.subscribe((result) => {
            if (result) {
                //this.getDegreesAfterUpdate();
                this.getClassrooms(this.selectedDepartment);
            }
        });
    }

    addEditSection(data?: Classroom) {
        const initialState = {
            classData: { ...this.selectedCourse,...this.selectedDepartment,...this.selectedDegree },
            sectionData: { ...data,...this.selectedDepartment,...this.selectedDegree,deptName:this.selectedDepartment.departmentName  },
        };
        this.classModalRef = this.modalService.show(AddEditSectionComponent, { initialState });
        this.classModalRef.content.onClose.subscribe((result) => {
            if (result) {
                //this.getDegreesAfterUpdate();
                this.getSections(this.selectedCourse);
            }
        });
    }

    delete(filter: string, data: any) {
        console.log('data', data);
        this.spinner.show();
        let deleteService;
        if (filter == "degree") {
            deleteService = this.schoolService.deleteDegrees(data.degreeId);
        } else if (filter == "department") {
            deleteService = this.schoolService.deleteDepartment(data.deptId);
        } else if (filter == "year") {
            deleteService = this.schoolService.deleteYear(data.courseId);
        } else {
            deleteService = this.schoolService.deleteSection(data.classroomId);
        }
        deleteService.subscribe((deleteRes) => {
            this.toastr.success('Request has been submitted successfully.','Success');
            if (filter == "degree") {
                this.getDegreesAfterUpdate();
            } else if (filter == "department") {
                //this.getDegreesAfterUpdate();
                this.getDepartments(this.selectedDegree);
            } else if (filter == "year") {
                //this.getDegreesAfterUpdate();
                this.getClassrooms(this.selectedDepartment);
            } else {
                //this.getDegreesAfterUpdate();
                this.getSections(this.selectedCourse);
            }
            this.spinner.hide();
        }, error => {
            if (error.status === 400) {
                this.toastr.error(error['error'].message, 'Error');
            }
            this.spinner.hide();
        });
    }

    degreeDrop(event: CdkDragDrop<string[]>) {
        const data: Degree = { ...this.degreeList[event.currentIndex] };
        this.schoolService.changeDegreeOrder(data.degreeId, event.previousIndex, event.currentIndex).subscribe((res) => {
            console.log(res);
        });
        moveItemInArray(this.degreeList, event.previousIndex, event.currentIndex);
    }

    departmentDrop(event: CdkDragDrop<string[]>) {
        const data: Department = { ...this.selectedDegree.deptList[event.currentIndex] };
        this.schoolService
            .changeDepartmentOrder(this.selectedDegree.degreeId, data.deptId, event.previousIndex, event.currentIndex)
            .subscribe((res) => {
                console.log(res);
            });
        moveItemInArray(this.selectedDegree.deptList, event.previousIndex, event.currentIndex);
    }

    classDrop(event: CdkDragDrop<string[]>) {
        const data: Course = { ...this.selectedDepartment.coursesList[event.currentIndex] };
        this.schoolService.changeCourseOrder(data.courseId, event.previousIndex, event.currentIndex, data.deptId).subscribe((res) => {
            console.log(res);
        });
        moveItemInArray(this.selectedDepartment.coursesList, event.previousIndex, event.currentIndex);
    }

    sectionDrop(event: CdkDragDrop<string[]>) {
        const data: Classroom = { ...this.selectedCourse.classroomsList[event.currentIndex] };
        this.schoolService.changeSectionOrder(data.courseId, data.classroomId, event.previousIndex, event.currentIndex).subscribe((res) => {
            console.log(res);
        });
        moveItemInArray(this.selectedCourse.classroomsList, event.previousIndex, event.currentIndex);
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
