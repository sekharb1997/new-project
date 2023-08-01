import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {RoleService} from "projects/common/src/lib";
import {AssignmentReportColor, StudentService} from "@student-core";
import {ActivatedRoute} from "@angular/router";
import {OverviewService} from "../../../../../../../student/src/app/core/service/overview.service";
import {NguCarouselConfig} from '@ngu/carousel';
import {StudentAssignmentsReportsService} from "../../../../core/service/student-assignments-reports.service";
import {NgxSpinnerService} from "ngx-spinner";
import {Student} from "models";
import _ from 'lodash';

@Component({
    selector: 'app-assignment',
    templateUrl: './assignment.component.html',
    styleUrls: ['./assignment.component.scss']
})
export class AssignmentComponent implements OnInit {

    view: any[] = [20, 30];
    multi: any [];
    view1: any[] = [300, 280];
    view2: any[] = [300, 280];
    // options
    legend: boolean = false;
    showLabels: boolean = true;
    animations: boolean = true;
    xAxis: boolean = false;
    yAxis: boolean = true;
    showYAxisLabel: boolean = true;
    showXAxisLabel: boolean = true;
    xAxisLabel: string = 'Assignments';
    yAxisLabel: string = '';
    timeline: boolean = true;
    //
    // colorScheme = {
    //     domain: ['#5AA454', '#E44D25', '#CFC0BB', '#7aa3e5', '#a8385d', '#aae3f5']
    // };
    public carouselTileItems: Array<any> = [0];
    public carouselTiles = {
        0: [],
        1: [],
        2: [],
        3: [],
        4: [],
        5: []
    };
    public carouselTile: NguCarouselConfig = {
        grid: {xs: 1, sm: 1, md: 2, lg: 4, all: 0},
        slide: 1,
        speed: 250,
        point: {
            visible: true
        },
        load: 2,
        velocity: 0,
        touch: true,
        easing: 'cubic-bezier(0, 0, 0.2, 1)'
    };

    public carouselTileLine: NguCarouselConfig = {
        grid: {xs: 1, sm: 1, md: 2, lg: 4, all: 0},
        slide: 1,
        speed: 250,
        point: {
            visible: true
        },
        load: 1,
        velocity: 0,
        touch: true,
        easing: 'cubic-bezier(0, 0, 0.2, 1)'
    };
    listOfAllAssigment: any[] = [];
    listOfAllGrades: any[] = [];

    individualAssigmentsRecords: any[] = [];
    subjectwiseMarksReport: any[] = [];
    subjectMarksArrayList: any[][] = [];
    studentAllAssignmentGradeReport: any [] = [];
    studentSubjectWiseGradeReport: any [] = [];


    assignmentReports: any[] = [];
    allAssignmentData: any;
    colorScheme = {
        domain: ["#FAA026", "#B7332F", "#66BD6D", "#29BB9C", "#2C83C9"]
    };
    randomColourSchemeForAllGrade = {domain: []};
    randomColourSchemeForAllSubjectWiseGrade = {domain: []};
    customColors = [];
    attendanceColorScheme = AssignmentReportColor;
    studentProfileId: number;
    academicYear: any;
    classroomId: number;
    classrooms: any = [];
    private student: Student;
    colour: any;

    constructor(private roleService: RoleService,
                private activatedRoute: ActivatedRoute,
                private overviewService: OverviewService,
                private studentAssignmentsReportsService: StudentAssignmentsReportsService,
                private spinner: NgxSpinnerService,
                private studentService: StudentService,) {
    }

    ngOnInit() {
        this.student = this.activatedRoute.snapshot.parent.data.studentData;
        this.getClassrooms();
    }

    allAssignmentsStatusReport(obj: any) {
        this.studentAssignmentsReportsService.getAllStudentAssignmentStatusReport(obj).subscribe(res => {
            console.log("res", res);

            this.allAssignmentData = res;
            const allAssignments: any [] = [];

            if (this.allAssignmentData) {
                allAssignments.push({
                    value: (this.allAssignmentData.submittedCount ? this.allAssignmentData.submittedCount : 0),
                    name: 'Submitted',
                    legend: 'Submitted'
                });
                allAssignments.push({
                    value: (this.allAssignmentData.dueCount ? this.allAssignmentData.dueCount : 0),
                    name: 'Due',
                    legend: 'Due'
                });
                allAssignments.push({
                    value: (this.allAssignmentData.inProgressCount ? this.allAssignmentData.inProgressCount : 0),
                    name: 'In Progress',
                    legend: 'In Progress'
                });
                allAssignments.push({
                    value: (this.allAssignmentData.reviewedCount ? this.allAssignmentData.reviewedCount : 0),
                    name: 'Reviewed',
                    legend: 'Reviewed'
                });
                this.listOfAllAssigment = allAssignments;
                this.listOfAllAssigment[0].Name = "All Assignments"
                const studentobj = {
                    studentProfileId: 9175,
                    academicYear: '2019-20',
                    classroomId: '4660'

                }
                this.subjectWiseAssignmentsReports(studentobj);
            }
        }, error => {
            this.listOfAllAssigment = [];
            this.allAssignmentData = [];
        });
    }

    subjectWiseAssignmentsReports(studentObj: any) {
        this.studentAssignmentsReportsService.getSubjectwiseAssignmentsReports(studentObj).subscribe((res: any) => {
            this.individualAssigmentsRecords = [];
            if (res) {

                res.forEach((item: any, index) => {
                    const subjectAssignments: any [] = [];
                    subjectAssignments.push({
                        value: (item.submittedCount ? item.submittedCount : 0),
                        name: 'Submitted',
                        legend: 'Submitted'
                    });
                    subjectAssignments.push({
                        value: (item.dueCount ? item.dueCount : 0),
                        name: 'Due',
                        legend: 'Due'
                    });
                    subjectAssignments.push({
                        value: (item.inProgressCount ? item.inProgressCount : 0),
                        name: 'In Progress',
                        legend: 'In Progress'
                    });
                    subjectAssignments.push({
                        value: (item.reviewedCount ? item.reviewedCount : 0),
                        name: 'Reviewed',
                        legend: 'Reviewed'
                    });
                    this.individualAssigmentsRecords[index] = subjectAssignments;
                    this.individualAssigmentsRecords[index].Name = item.subjectName;
                });
            }
        }, error => {
            this.individualAssigmentsRecords = [];
        });
    }

    subjectWiseMarksReport(studentObj: any) {
        this.studentAssignmentsReportsService.getSubjectwiseMarksReport(studentObj).subscribe((res: any) => {
            this.subjectwiseMarksReport = [];
            if (res) {
                res.forEach((item: any, index) => {
                    this.subjectwiseMarksReport.push(item);
                    this.subjectMarksArrayList[index] = new Array(item);
                });
            }
        }, error => {
            this.subjectwiseMarksReport = [];
        });
    }



    studentAllAssignmentsGradeReport(studentObj: any) {
        this.studentAssignmentsReportsService.getStudentAssignmentGradeReport(studentObj).subscribe((res: any) => {
            console.log("grade reports", res);
            this.studentAllAssignmentGradeReport = res;

            const allGradesScores: any [] = [];

            if (res) {
                this.colour = [];
                res.forEach(item => {

                    allGradesScores.push({
                        value: (item.count ? item.count : 0),
                        name: item?.score,
                        legend: item?.score,
                    });
                    let color = Math.floor(0x1000000 * Math.random()).toString(16);
                    this.randomColourSchemeForAllGrade.domain.push('#' + ('000000' + color).slice(-6));
                    this.colour.push({
                        colour: '#' + ('000000' + color).slice(-6),
                        name: item?.score
                    });
                });
                this.listOfAllGrades = allGradesScores;
                this.subjectWiseStudentAssignmentGradeReport(studentObj);
            }
        }, error => {
            this.studentAllAssignmentGradeReport = [];
            this.listOfAllGrades = [];
        });
    }




    subjectWiseStudentAssignmentGradeReport(studentObj: any) {
        this.studentAssignmentsReportsService.getSubjectWiseStudentAssignmentGradeReport(studentObj).subscribe((res: any) => {

            console.log("wubjectwise grade report", res);
            if (res) {
                res.forEach((item: any, index) => {
                    const subjectwiseAssignmentGrade: any[] = [];
                    if (item) {
                        const colourForEachItem = {
                            domain: []
                        };
                        item.scoreList.forEach((grade: any) => {
                            const val = _.find(this.colour, { name: grade.score} );
                            subjectwiseAssignmentGrade.push({
                                value: (grade.count ? grade.count : 0),
                                name: grade?.score,
                                legend: grade?.score,
                                colour: val.colour
                            });
                            colourForEachItem.domain.push(val.colour);
                            this.randomColourSchemeForAllSubjectWiseGrade.domain.push(val?.colour);
                        });
                        this.studentSubjectWiseGradeReport[index] = subjectwiseAssignmentGrade;
                        this.studentSubjectWiseGradeReport[index].name = item.subjectName;
                        this.studentSubjectWiseGradeReport[index].colour = colourForEachItem;
                    }
                });


            }
        }, error => {
            this.studentSubjectWiseGradeReport = [];
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }


    getAssignmentMarks(index: any): any {

        return this.subjectMarksArrayList[index];
    }

    classroomChanged(event?) {
        this.academicYear = event?.academicYear;
    }
    private getClassrooms() {
        this.spinner.show();
        this.studentService.getStudentClasses(this.student.studentProfileId).subscribe(res => {
            if (res.length) {
                this.classrooms = res;
                if (!this.classroomId) {
                    this.classroomId = this.classrooms[0].classroomId;
                    this.academicYear = this.classrooms[0].academicYear;
                    this.classroomChanged(this.classrooms[0]);

                    const obj = {
                        studentProfileId: this.student.studentProfileId,
                        academicYear: this.academicYear
                    }
                    this.allAssignmentsStatusReport(obj);
                    const studentobj = {
                        studentProfileId: this.student.studentProfileId,
                        academicYear: this.academicYear,
                        classroomId: this.classroomId
                    }
                    this.subjectWiseMarksReport(studentobj);
                    this.studentAllAssignmentsGradeReport(studentobj);
                }
            } else {
                this.classrooms = [];
            }
            this.spinner.hide();
        }, error => {
            this.classrooms = [];
            this.spinner.hide();
        });
    }
}

