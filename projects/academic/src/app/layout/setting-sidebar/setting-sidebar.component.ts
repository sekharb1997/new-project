import { Component, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { RoleService } from 'projects/common/src/lib';
enum Reports {
    Assessment = 'assessment',
    Remark = 'remark',
    Result = 'result',
    SubjectSetup = 'subject-setup',
    SubjectTeacherMapping = 'subject-teacher-mapping',
    ReportCardSetup = 'report-card-setup',
    GradeSetup = 'grade-setup',
    StudentEvaluation = 'student-evaluation',
    StudentHouseMapping = 'student-house-mapping',
    StudentSubjectMapping = 'student-subject-mapping',
    AssessmentCategory = 'assessment-category',
    AcadenicYearSetup='academic-year-setup'
}

@Component({
    selector: 'setting-sidebar',
    templateUrl: './setting-sidebar.component.html',
    styleUrls: ['setting-sidebar.component.scss']
})

export class SettingsSideBarComponent {

    @Output()
    close: EventEmitter<void> = new EventEmitter();

    academicYears: string[];
    missingFieldData: any[];
    reports = Reports;

    constructor(private router: Router, private roleService: RoleService) {
    }

    ngOnInit() {
    }

    reportClick(type: string, data: Record<string, any>) {
        let route: string[] = ['', type];
        this.router.navigate(route, { queryParams: data });
        this.close.emit();
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
