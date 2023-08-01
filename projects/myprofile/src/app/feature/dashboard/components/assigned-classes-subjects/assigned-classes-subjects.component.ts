import { Component } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TeacherSubject } from "models";
import { EmployeeService } from "../../../../core/service/employee.service";
import { NgxSpinnerService } from "ngx-spinner";

@Component({
    selector: "employee-dashboard-assigned-classes-subjects",
    templateUrl: "./assigned-classes-subjects.component.html",
    styleUrls: ["assigned-classes-subjects.component.scss"],
})
export class EmployeeDashboardAssignedClassesSubjectsComponent {
    classesAndSubjects: TeacherSubject[];

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private employeeService: EmployeeService,
        private spinner: NgxSpinnerService
    ) { }

    ngOnInit() {
        this.getSubjectsMappedToTeacher();
    }

    private getSubjectsMappedToTeacher = () => {
        this.spinner.show();
        this.employeeService.getMyMappedSubjects().subscribe((response) => {
            const subjectsMappedToTeacherData = response.sort((a, b) => a.classroom?.displayOrder - b.classroom?.displayOrder);
            this.classesAndSubjects = subjectsMappedToTeacherData;
            this.spinner.hide();
        }, () => {
            this.spinner.hide();
        });
    }

    onSelect = ({ selected }) => {
        this.goToDashboard(selected[0]);
    }

    goToDashboard = (item: any) => {
        this.router.navigate(["/", "profile"], {
            relativeTo: this.activatedRoute,
        });
    }
}
