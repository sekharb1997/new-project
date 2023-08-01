import { Component, OnInit } from '@angular/core';
import {TeacherAssignmentsReportsService} from "../../../core/service/teacher-assignments-reports.service";
import {AssignmentReportColor} from "../../../core/constant/common.constants.ys";
import {NguCarouselConfig} from '@ngu/carousel';
import { ActivatedRoute } from '@angular/router';
import {FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {LookupService, MessageService} from "../../../../../../common/src/lib/service";
import _ from 'lodash';

@Component({
  selector: 'app-teacher-report',
  templateUrl: './teacher-report.component.html',
  styleUrls: ['./teacher-report.component.scss']
})
export class TeacherReportComponent implements OnInit {
    listOfAllAssigmentStatusReport: any[] = [];
    attendanceColorScheme = AssignmentReportColor;
    allAssignmentsStatusData: any;
    subjectwiseAssigmentsRecordsStatus: any[] = [];
    subjectwiseMarksReport: any;
    subjectMarksArrayList: any[][] = [];
    subjectsList: any[];
    colour: any;
    academicYears: string[] = [];
    error: string;
    teacherData: any;
    group = this.formBuilder.group({
        academicYear: new FormControl(null, Validators.required),
        classroomId: new FormControl(null, Validators.required),
        employeeProfileId: new FormControl(null, Validators.required),
    });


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
    colorScheme = {
        domain: ["#FAA026", "#B7332F", "#66BD6D", "#29BB9C", "#2C83C9"]
    };
    view1: any[] = [300, 280];
    view2: any[] = [300, 280];
    view3: any[] = [250, 200];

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
    randomColourSchemeForAllGrade = {domain: []};
    randomColourSchemeForAllSubjectWiseGrade = {domain: []};
    listOfAllGrades: any[] = [];
    teacherSubjectWiseGradeReport: any [] = [];
    teacherAllAssignmentGradeReport: any [] = [];
    isFormLoaded: boolean = false;

    constructor(private teacherAssignmentsReportsService: TeacherAssignmentsReportsService,
        private activedRoute: ActivatedRoute,
                private formBuilder: FormBuilder,
                private lookupService: LookupService,
                private messageService: MessageService,) { }

  ngOnInit(): void {
    this.getQueryData();
   this.getAcademicData();
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(params => {
        if (params) {
           console.log("params", params);
            if (params?.classroomId && params?.academicYear && params?.employeeId) {
                const studentObj = {
                    employeeProfileId: params?.employeeId,
                    academicYear: params?.academicYear,
                    classroomId: params?.classroomId
                }

                this.group.patchValue({
                    classroomId: params.classroomId,
                    academicYear: params?.academicYear,
                    employeeProfileId: parseInt(params?.employeeId),
                });
                this.AllAssignmentStatusReport(studentObj);
                this.subjectWiseAssigmentMarksReport(studentObj);
                this.AssigmentGradeReport(studentObj);
            }
        }

    });
}

    AllAssignmentStatusReport(teacherObj: any) {
        this.teacherAssignmentsReportsService.getAllAssignmentStatusReportByTeacher(teacherObj).subscribe((res: any) =>{
            console.log("res", res);
            this.allAssignmentsStatusData = res;
            const allAssignments: any [] = [];

            if (this.allAssignmentsStatusData) {
                allAssignments.push({
                    value: (this.allAssignmentsStatusData.submittedCount ? this.allAssignmentsStatusData.submittedCount : 0),
                    name: 'Submitted',
                    legend: 'Submitted'
                });
                allAssignments.push({
                    value: (this.allAssignmentsStatusData.dueCount ? this.allAssignmentsStatusData.dueCount : 0),
                    name: 'Due',
                    legend: 'Due'
                });
                allAssignments.push({
                    value: (this.allAssignmentsStatusData.inProgressCount ? this.allAssignmentsStatusData.inProgressCount : 0),
                    name: 'In Progress',
                    legend: 'In Progress'
                });
                allAssignments.push({
                    value: (this.allAssignmentsStatusData.reviewedCount ? this.allAssignmentsStatusData.reviewedCount : 0),
                    name: 'Reviewed',
                    legend: 'Reviewed'
                });
                this.listOfAllAssigmentStatusReport = allAssignments;
                this.listOfAllAssigmentStatusReport[0].Name = "All Assignments"
                 this.subjectWiseAssigmentStatusReport(teacherObj);
            }
        }, error1 => {
            this.allAssignmentsStatusData = [];
            this.listOfAllAssigmentStatusReport = [];
        });

    }
    subjectWiseAssigmentStatusReport(teacherObj: any) {
        this.teacherAssignmentsReportsService.GetSubjectWiseAssigmentStatusReportByTeacher(teacherObj).subscribe((res: any) =>{
            console.log("res subject wise assignments", res);
            this.subjectwiseAssigmentsRecordsStatus = [];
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
                    this.subjectwiseAssigmentsRecordsStatus[index] = subjectAssignments;
                    this.subjectwiseAssigmentsRecordsStatus[index].Name = item.subjectName;
                });
            }
        }, error1 =>  {
            this.subjectwiseAssigmentsRecordsStatus = [];
        });
    }

    subjectWiseAssigmentMarksReport(teacherObj: any){
        this.teacherAssignmentsReportsService.GetSubjectWiseAssigmentMarksReportByTeacher(teacherObj).subscribe((res: any ) =>{
            this.subjectwiseMarksReport = [];
            if (res) {
                res.forEach((item: any, index) => {
                    this.subjectwiseMarksReport.push(item);
                    this.subjectMarksArrayList[index] = new Array(item);
                });
            }
            console.log("subjectwiseassignmentmarks report by teacher", res);
        }, error1 =>  {
            this.subjectwiseMarksReport = [];
        });

    }

    AssigmentGradeReport(teacherObj: any){


        this.teacherAssignmentsReportsService.GetAssigmentGradeReportByTeacher(teacherObj).subscribe((res: any) => {
            console.log("grade reports", res);
            this.teacherAllAssignmentGradeReport = res;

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
                this.subjectWiseAssigmentGradeReport(teacherObj);
            }
        },error1 =>  {
            this.teacherAllAssignmentGradeReport = [];
            this.listOfAllGrades = [];
        });
    }

    subjectWiseAssigmentGradeReport(teacherObj: any) {
        this.teacherAssignmentsReportsService.GetSubjectWiseAssigmentGradeReportByTeacher(teacherObj).subscribe((res: any) => {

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
                        this.teacherSubjectWiseGradeReport[index] = subjectwiseAssignmentGrade;
                        this.teacherSubjectWiseGradeReport[index].name = item.subjectName;
                        this.teacherSubjectWiseGradeReport[index].colour = colourForEachItem;
                    }
                });
            }
        }, error1 =>  {
            this.teacherSubjectWiseGradeReport = [];
        });
    }

    getAssignmentMarks(index: any): any {

        return this.subjectMarksArrayList[index];
    }



    submitData() {
    if(this.group.invalid) {
        return;
    }

    const obj = {
        classroomId: this.group.value.classroomId,
        academicYear: this.group.value.academicYear,
        employeeProfileId: this.group.value.employeeProfileId,
        };

        this.AllAssignmentStatusReport(obj);
        this.subjectWiseAssigmentMarksReport(obj);
        this.AssigmentGradeReport(obj);
    }



    classroomChanged(item: number) {


        if (!this.isFormLoaded) {
            this.group.patchValue({
                classroomId: item
            });
            this.isFormLoaded = true;
        } else {
            this.group.patchValue({
                classroomId: item,
                employeeProfileId: null
            });
        }
        this.teacherData = [];
        if (this.group.value.classroomId && this.group.value.academicYear) {

            const obj = {
                classroomId : this.group.value.classroomId,
                academicYear: this.group.value.academicYear
            }

            this.teacherAssignmentsReportsService.getEmployeeDetails(obj).subscribe((res:any) =>{
                if(res) {
                    this.teacherData = res;
                    console.log("teacher data", res);
                }
            }, error1 => {
                this.teacherData = null;
             //   this.group.get('employeeId').reset();
            });
        }
    }


    private getAcademicData() {
        const params = {
            includeFutureYears: false
        };
        this.lookupService.getAcademicYearsWithParam(params).subscribe(
            (result) => {
                this.academicYears = result;
            },
            (error) => {
                this.academicYears = [];
                this.error = error;
                this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
            }
        );
    }


}
