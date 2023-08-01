import { Component, OnInit, Input, Output, EventEmitter } from "@angular/core";
import { TeacherSubject, Timetable } from "models";
import { ChartColor, EmployeeDashboardService, EmployeeService, LeaveService, TimetableService } from "@hr-core";
import { Location } from "@angular/common";
import { ActivatedRoute, Router } from "@angular/router";
import { DateUtility, RoleService } from "projects/common/src/lib";
import { AttendanceStat } from "projects/model/student-overview";

@Component({
    selector: "employee-dashboard-overview",
    templateUrl: "./overview.component.html",
    styleUrls: ["overview.component.scss"],
})
export class EmployeeDashboardOverviewComponent implements OnInit {
    leaveBalanceData: any;
    classesAndSubjects: TeacherSubject[];
    timetableData: Timetable[];
    attendanceData: AttendanceStat[];
    // colorScheme = {
    //     domain:["#66BD6D", "#B7332F", "#FAA026", "#29BB9C","#2C83C9" ]
    // };
    customColors = [];
    activeFilter: "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY" = "WEEKLY";
    percentage: number;

    constructor(private employeeDashboardService: EmployeeDashboardService,
        private leaveService:LeaveService,private activatedRoute: ActivatedRoute,
        private employeeService: EmployeeService, private timetableService: TimetableService,
        private router: Router, private roleService: RoleService) { }

    ngOnInit() {
        // this.employeeDashboardService.leaveBalanceData.subscribe((res) => {
        //     this.leaveBalanceData = res ? res.filter : null;
        // });

        this.getSubjectsMappedToTeacher();

        const todayDate = DateUtility.dateToString(new Date());
        this.timetableService.getTimeTable(this.activatedRoute.snapshot.parent.data.employeeData.employeeProfileId, todayDate).subscribe(
            (response) => {
                if (response && response['status'] != 406) {
                    const responseData: any = [...response];
                    const timetableData = responseData
                        .map((periodwiseData) => {
                            return periodwiseData.periodwiseTimetableList
                                .map((timetableData) => {
                                    return timetableData.timetable.flat();
                                })
                                .flat();
                        })
                        .flat()
                        // .sort((a, b) => a.classroom.displayOrder - b.classroom.displayOrder);
                    this.employeeDashboardService.setTimetableData(timetableData);
                    this.timetableData =timetableData;
                }
            },
            (error) => {
                // this.spinner.hide();
            }
        );

        this.employeeDashboardService.attendanceData.subscribe((res) => {
            this.attendanceData = res ? res.chart : [];
            if (this.attendanceData && this.attendanceData.length > 0) {
                this.attendanceData.map(d => {
                    d.value = Number(d.value);
                    if (d.name == 'Present') {                       
                        d.color = '#65bd6d';
                        this.customColors.push({
                            name: d.name,
                            value: '#66BD6D'
                        })
                    } 
                    if (d.name == 'Leave') {
                        d.color = '#f9a026';
                        this.customColors.push({
                            name: d.name,
                            value: '#f9a026'
                        })
                    }
                    if (d.name == 'Absent') {
                        d.color = '#ff0000';
                        this.customColors.push({
                            name: d.name,
                            value: '#ff0000'
                        })
                    }
                    return d;
                });
                this.getPercentage();
                // this.attendanceData.sort((a, b) => a.key.localeCompare(b.key));
            }
        }, err=> {
            if(err.status === 406) {
                this.attendanceData = [];
            }
        });

        this.getLeaveBalancReport();
        this.filterChange(this.activeFilter);
    }

    getTimeTable() {
        this.timetableService.getTimeTable(this.activatedRoute.snapshot.parent.data.employeeData.employeeProfileId).subscribe(
            (response) => {
                if (response && response['status'] != 406) {
                    const responseData: any = [...response];
                    const timetableData = responseData
                        .map((periodwiseData) => {
                            return periodwiseData.periodwiseTimetableList
                                .map((timetableData) => {
                                    return timetableData.timetable.flat();
                                })
                                .flat();
                        })
                        .flat()
                        // .sort((a, b) => a.classroom.displayOrder - b.classroom.displayOrder);
                    this.employeeDashboardService.setTimetableData(timetableData);
                    this.router.navigate(["..", "timetable"], {
                        relativeTo: this.activatedRoute,
                    });
                }
            },
            (error) => {
                // this.spinner.hide();
            }
        );
    }

    getLeaveBalancReport(){
        this.leaveService.employeeLeaveBalance(this.activatedRoute.snapshot.parent.data.employeeData.employeeProfileId).subscribe((x) => {
            //this.departmentOptions = x;
            this.leaveBalanceData = x;
        });
    }

    filterChange(filter) {
        this.activeFilter = filter;        
        this.employeeDashboardService.callAttendanceApi(filter);
    }

    private getSubjectsMappedToTeacher() {
        this.employeeService.getSubjectsMappedToTeacher(this.activatedRoute.snapshot.parent.data.employeeData.employeeProfileId).subscribe((response) => {
            // const subjectsMappedToTeacherData = response.sort((a, b) => a.classroom.displayOrder - b.classroom.displayOrder);
            this.classesAndSubjects = response;
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    getPercentage()
    {
        var totalmem = 0;
        var presentValue = 0;
        this.attendanceData.map(d =>{
            totalmem =totalmem+Number(d.value);
            if(d.name == "Present")
            presentValue=Number(d.value);
        })
        this.percentage = (presentValue)/totalmem;
    }
}
