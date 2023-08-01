import { Component, OnInit } from "@angular/core";
import { ActivatedRoute } from '@angular/router';
import { EmployeeService } from "@hr-core";
import { AttendanceChartColor, ChartColor, StudentService } from '@student-core';
import { Student } from 'models';
import { DateUtility, RoleService } from 'projects/common/src/lib';
import { AttendanceStat, FeedBackContent, FeesStats, FeesStatsChart, StudentFeedBack } from 'projects/model/student-overview';
import { OverviewService } from 'projects/student/src/app/core/service/overview.service';


@Component({
    templateUrl: "./overview.component.html",
    styleUrls: ["overview.component.scss"],
})
export class StudentDashboardOverviewComponent implements OnInit {
    feedbackRequestData: FeedBackContent[];
    attendanceData: AttendanceStat[];
    feeDetailData: FeesStats;
    feeDetailChartData: FeesStatsChart[] = [];

    colorScheme = {
        domain: ["#FAA026", "#B7332F", "#66BD6D", "#29BB9C", "#2C83C9"]
    };
    customColors = [];
    attendanceColorScheme = AttendanceChartColor;
    activeFilter: "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY" = "WEEKLY";

    studentProfileId: number;
    percentage: number;
    attendanceChartData: any;
    constructor(
        private overviewService: OverviewService,
        private activatedRoute: ActivatedRoute,
        private studentService: StudentService,
        private employeeService: EmployeeService,
        private roleService: RoleService
    ) { }

    ngOnInit() {
        this.getRouteParams();
    }

    private getRouteParams() {
        const student: Student = this.activatedRoute.parent.snapshot.data.studentData;
        this.studentProfileId = student.studentProfileId;
        this.initialize();
    }

    private initialize() {
        this.getAttendanceReports();
        this.getStudentFeedback();
        this.getFeeStats();
    }

    private getAttendanceReports(filter: string = 'WEEKLY') {
        let toDate = new Date();
        const today = new Date();
        let fromDate;
        if (filter == 'YEARLY') {
            this.employeeService.getCurrentAcademicYear().subscribe(res => {
                if (res) {
                    fromDate = res['startDate'];
                    toDate = res['endDate'];
                } else {
                    fromDate = DateUtility.addMonths(toDate, -12);
                }
                this.overviewService.getStudentAttendanceReports(this.studentProfileId, fromDate, toDate).subscribe((res: AttendanceStat[]) => {
                    this.attendanceData = res;
                    if (this.attendanceData && this.attendanceData.length > 0) {
                        this.attendanceData.map(d => {
                            d.value = Number(d.value);
                            d.name = d.key == 'P' ? 'Present' : d.key == 'A' ? 'Absent' : d.key == 'L' ? 'Leave' : '';
                            if (d.name == 'Present') {
                                this.customColors.push({
                                    name: 'Present',
                                    value: '#65bd6d'
                                })
                            } 
                            if (d.name == 'Leave') {
                                this.customColors.push({
                                    name: 'Leave',
                                    value: '#f9a026'
                                })
                            }
                            if (d.name == 'Absent') {
                                this.customColors.push({
                                    name: 'Absent',
                                    value: '#ff0000'
                                })
                            }
                            return d;
                        });
                        // this.attendanceData.sort((a, b) => a.key.localeCompare(b.key));
                        this.getPercentage();
                        this.setAttendanceChartData();
                    } else {
                        this.attendanceData = [];
                    }
                }, err=> {
                    this.attendanceData = [];
                });
            });
        } else {
            switch (filter) {
                case "DAILY":
                    fromDate = DateUtility.addDays(toDate, 0);
                    break;
                case "WEEKLY":
                    fromDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay() + 1);
                    toDate = new Date(today.getFullYear(), today.getMonth(), fromDate.getDate() + 6);
                    break;
                case "MONTHLY":
                    fromDate = new Date(toDate.getFullYear(), toDate.getMonth(), 1);
                    toDate = new Date(today.getFullYear(), today.getMonth() + 1, 0)
                    break;
                // case "YEARLY":
                //     fromDate = DateUtility.addMonths(toDate, -12);
                //     break;
                default:
                    fromDate = DateUtility.addDays(toDate, 0);
                    break;
            }
            this.overviewService.getStudentAttendanceReports(this.studentProfileId, fromDate, toDate).subscribe((res: AttendanceStat[]) => {
                this.attendanceData = res;
                
                if (this.attendanceData && this.attendanceData.length > 0) {
                    this.attendanceData.map(d => {
                        d.value = Number(d.value);
                        d.name = d.key == 'P' ? 'Present' : d.key == 'A' ? 'Absent' : d.key == 'L' ? 'Leave' : '';
                        if (d.name == 'Present') {
                            this.customColors.push({
                                name: d.name,
                                value: '#65bd6d'
                            })
                        } 
                        if (d.name == 'Leave') {
                            this.customColors.push({
                                name: d.name,
                                value: '#f9a026'
                            })
                        }
                        if (d.name == 'Absent') {
                            this.customColors.push({
                                name: d.name,
                                value: '#ff0000'
                            })
                        }
                        return d;
                    });
                    this.getPercentage();
                    this.setAttendanceChartData();
                    // this.attendanceData.sort((a, b) => a.key.localeCompare(b.key));
                } else {
                    this.attendanceData = [];
                }
            }, err=> {
                this.attendanceData = [];
            });
        }
    }

    filterChange(filter) {
        this.activeFilter = filter;
        this.getAttendanceReports(filter);
    }

    private getFeeStats() {
        this.overviewService.getFeeStates(this.studentProfileId).subscribe((res: FeesStats) => {
            this.feeDetailData = res;
            if (this.feeDetailData) {
                this.feeDetailChartData.push({
                    value: this.feeDetailData.AmountPaid,
                    name: 'Paid',
                    legend: 'Paid'
                });
                this.feeDetailChartData.push({
                    value: this.feeDetailData.DueAmount,
                    name: 'Due Amount',
                    legend: 'Due'
                });
                this.feeDetailChartData.push({
                    value: this.feeDetailData.OverDueAmount,
                    name: 'Over Due Amount',
                    legend: 'Over Due'
                });
            }
        });
    }

    private getStudentFeedback() {
        this.studentService.getFeedback(this.studentProfileId, null).subscribe(
            (result: StudentFeedBack) => {
                this.feedbackRequestData = result.content;
            },
            () => {
                this.feedbackRequestData = [];
            }
        );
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
            if(d.key == "P")
            presentValue=Number(d.value);
        });
        this.percentage = (presentValue)/totalmem;
    }

    setAttendanceChartData()
    {
        var data= this.attendanceData;
        var presentCount = 0;
        var absentCount = 0;
        var leaveCount = 0;
        data.forEach(d => {
            if(d.key === 'P')
            {
                presentCount = Number(d.value);
            }
            if(d.key === 'A')
            {
                absentCount = Number(d.value);
            }
            if(d.key === 'L')
            {
                leaveCount = Number(d.value);
            }
        })
        this.attendanceChartData = [{
            name: "Present",
            value: presentCount,
            color: '#65bd6d',
        }, {
            name: "Absent",
            value: absentCount,
            color: '#ff0000',
        }, {
            name: "Leave",
            value: leaveCount,
            color: '#f9a026',
        }];
    }
}
 