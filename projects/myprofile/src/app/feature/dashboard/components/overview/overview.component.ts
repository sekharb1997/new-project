import { Component, OnInit } from "@angular/core";
import { TeacherSubject, Timetable } from "models";
import { EmployeeService } from "../../../../core/service/employee.service";
import { EmployeeDashboardService } from "../../../../core/service/employee-dashboard.service";
import { ActivatedRoute, Router } from "@angular/router";
import { DateUtility } from "projects/common/src/lib";

@Component({
    selector: "employee-dashboard-overview",
    templateUrl: "./overview.component.html",
    styleUrls: ["overview.component.scss"],
})
export class EmployeeDashboardOverviewComponent implements OnInit {
    leaveBalanceData: any;
    classesAndSubjects: TeacherSubject[];
    timetableData: Timetable[];
    attendanceData: any[];

    colorScheme = {
        domain: ["#66BD6D", "#B7332F", "#FAA026", "#29BB9C", "#2C83C9"]
    };
    customColors = [];
    activeFilter: "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY" = "WEEKLY";
    employeeProfileId: number;
    percentage: number;

    constructor(
        private employeeDashboardService: EmployeeDashboardService,
        private employeeService: EmployeeService,
        private activatedRoute: ActivatedRoute,
        private router: Router
    ) { }

    ngOnInit() {
        this.getSubjectsMappedToTeacher();
        const today = new Date();
        const fullDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const date = DateUtility.dateToString(fullDate);
        this.employeeService.getMyTimetable({date}).subscribe(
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
                    this.timetableData = timetableData;
                }
            },
            (error) => {
                // this.spinner.hide();
            }
        );

        this.employeeDashboardService.attendanceData.subscribe((data) => {
            if (data) {
                this.attendanceData = data ? data.chart : [];
                if (this.attendanceData && this.attendanceData.length > 0) {
                    this.attendanceData.forEach(d => {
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
            }
        });
        this.filterChange(this.activeFilter);
        this.getLeaveBalancReport();
    }

    getLeaveBalancReport = () => {
        this.employeeService.getMyLeaveBalance().subscribe((x) => {
            this.leaveBalanceData = x;
        });
    }

    getTimeTable() {
        this.employeeService.getMyTimetable().subscribe(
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

    filterChange(filter) {
        this.activeFilter = filter;      
        this.employeeDashboardService.callAttendanceApi(filter);
    }

    private getSubjectsMappedToTeacher = () => {
        this.employeeService.getMyMappedSubjects().subscribe((response) => {
            const subjectsMappedToTeacherData = response.sort((a, b) => a.classroom?.displayOrder - b.classroom?.displayOrder);
            this.classesAndSubjects = subjectsMappedToTeacherData;
        });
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
