import { Component, Input } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { EmployeeBasicInfo, TeacherSubject } from "models";
import { EmployeeDashboardService, EmployeeService } from "@hr-core";
import { RoleService } from "projects/common/src/lib";

@Component({
    selector: "employee-dashboard-assigned-classes-subjects",
    templateUrl: "./assigned-classes-subjects.component.html",
    styleUrls: ["assigned-classes-subjects.component.scss"],
})
export class EmployeeDashboardAssignedClassesSubjectsComponent {
    classesAndSubjects: TeacherSubject[];
    employeeDetail: EmployeeBasicInfo;
    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private employeeDashboardService: EmployeeDashboardService,
        private employeeService: EmployeeService,
        private roleService: RoleService
    ) { }

    ngOnInit() {
        this.employeeDetail = this.employeeDashboardService.dataStore.employeeData;
        this.getSubjectsMappedToTeacher();
        // this.classesAndSubjects = this.employeeDashboardService.dataStore.timetableData;

        // this.employeeDashboardService.classesAndSubjects.subscribe((res) => {
        //     if (res) {
        //         this.classesAndSubjects = res;
        //     }
        // });
    }

    onSelect({ selected }) {
        this.goToDashboard(selected[0]);
    }

    goToDashboard(item: any) {
        this.router.navigate(["..", "dashboard", item.employeeProfileId], {
            relativeTo: this.activatedRoute,
        });
    }

    private getSubjectsMappedToTeacher() {
        this.employeeService.getSubjectsMappedToTeacher(this.employeeDetail?.employeeProfileId).subscribe((response) => {
            // const subjectsMappedToTeacherData = response.sort((a, b) => a.classroom.displayOrder - b.classroom.displayOrder);
            // console.log(subjectsMappedToTeacherData)
            this.classesAndSubjects = response;
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
