import { Component, OnInit } from '@angular/core';
import { UserAuthService, AppService, CommonConstant, RoleService } from 'projects/common/src/public-api';
import { Apps } from 'models';
import { DashboardService } from '../../core/service/dashboard.service';
import { NgxSpinnerService } from 'ngx-spinner';
import * as moment from 'moment';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

@Component({
    templateUrl: './dashboard.component.html',
    styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

    apps: Apps[];
    studentStrength: any[];
    employeeStrength: any[];
    studentAttendance: any[];
    employeeAttendance: any[];
    employeeGraph: any[];
    studentGraph: any[];
    studentGroupChart: any = [];
    employeeGroupChart: any = [];
    studentAttendanceForToday: any;
    employeeAttendanceForToday: any;

    showXAxis = true;
    showYAxis = true;
    gradient = true;
    showLegend = false;
    employeeBarPadding = 20;
    studentBarPadding = 20;

    view: any[] = [900, 300];

    // options
    legend: boolean = true;
    showLabels: boolean = true;
    animations: boolean = true;
    xAxis: boolean = true;
    yAxis: boolean = true;
    showYAxisLabel: boolean = true;
    showXAxisLabel: boolean = true;
    xAxisLabel: string = 'Date';
    yAxisLabel: string = 'Attendance';
    customColors: any = [];

    constructor(
        private router: Router,
        private appService: AppService,
        private authService: UserAuthService,
        private dashboardService: DashboardService,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService,
        private roleService: RoleService) { }

    ngOnInit() {
        this.getAppData();
        this.getStudentStrength();
        this.getEmployeeStrength();
        this.getStudentAttendance();
        this.getEmployeeAttendance();
        this.getEndPoints();
    }

    private getAppData() {
        this.appService.get().subscribe(result => {
            this.apps = result.filter(app => app.moduleName !== 'MyProfile');
            this.apps.find(app => {
                if (app.moduleName === 'School') {
                    return app.moduleName = 'Institute';
                }
            })
        })
    }

    redirect(item: Apps) {

        window.location.href = `http://localhost:5021/validate?token=${this.authService.getToken()}&code=${this.authService.getOrgCodes()}&appName=${this.authService.getAppName()}&employeeId=${this.authService.getEmployeeId()}&employeeName=${this.authService.getEmployeeName()}&schoolName=${this.authService.getSchoolName()}&userName=${window.sessionStorage.getItem('userName')}`;
        // window.location.href = `http://localhost:5006/validate?token=${this.authService.getToken()}&code=${this.authService.getOrgCodes()}`;
    }

    private getStudentStrength() {
        this.spinner.show();
        this.dashboardService.getStudentStrength({ groupBy: 'Gender' }).subscribe(
            (result) => {
                this.studentStrength = result;
                this.spinner.hide();
            },
            () => {
                this.studentStrength = [];
                this.spinner.hide();
            }
        );
    }

    private getEmployeeStrength() {
        this.spinner.show();
        this.dashboardService.getEmployeeStrength({ groupBy: 'Gender' }).subscribe(
            (result) => {
                this.employeeStrength = result;
                this.spinner.hide();
            },
            () => {
                this.employeeStrength = [];
                this.spinner.hide();
            }
        );
    }

    private getStudentAttendance() {
        let today = new Date();
        let startDate, endDate;

        let monday = new Date(today);
        monday.setDate(monday.getDate() - monday.getDay() + 1);
        let sunday = new Date(today);
        sunday.setDate(sunday.getDate() - sunday.getDay() + 7);

        startDate = moment(monday).format('YYYY-MM-DD');
        endDate = moment(sunday).format('YYYY-MM-DD');

        // const endDate = moment().format('YYYY-MM-DD');
        // const startDate = moment().subtract(7, 'd').format('YYYY-MM-DD');
        this.spinner.show();
        this.dashboardService.getStudentAttendance({ startDate, endDate }).subscribe(
            (result) => {
                this.studentAttendance = result;
                this.studentAttendance.map(sa => {
                    sa.percentage = sa?.attendancePercentage;
                    sa.value = sa?.attendancePercentage;
                    sa.name = moment(sa?.date).format('DD-MMM-YYYY');
                });
                this.studentGraph = [{
                    name: 'Attendance',
                    series: this.studentAttendance
                }];
                const formattedDate = moment(new Date()).format('YYYY-MM-DD');
                this.studentAttendanceForToday = this.studentAttendance.find(sa => sa.date === formattedDate);
                this.studentBarPadding = Math.abs(15 - this.studentAttendance?.length) * 10;
                this.spinner.hide();
                result.forEach(item => {
                    this.studentGroupChart.push({
                        name: moment(item?.date).format('DD-MMM-YYYY'),
                        series: [{
                            "name": "Present",
                            "value": item.presentCount ? item.presentCount : 0,
                        }, {
                            "name": "Absent",
                            "value": item.absentCount ? item.absentCount : 0,
                        },
                        {
                            "name": "Leave",
                            "value": item.leaveCount ? item.leaveCount : 0,
                        }]
                    });
                    if (item.presentCount) {
                        this.customColors.push({
                            name: "Present",
                            value: '#65bd6d'
                        })
                    }
                    if (item.leaveCount) {
                        this.customColors.push({
                            name: "Leave",
                            value: '#f9a026'
                        })
                    }
                    if (item.absentCount) {
                        this.customColors.push({
                            name: "Absent",
                            value: '#ff0000'
                        })
                    }
                });
            },
            () => {
                this.studentAttendance = [];
                this.spinner.hide();
            }
        );
    }

    private getEmployeeAttendance() {
        let today = new Date();
        let startDate, endDate;

        let monday = new Date(today);
        monday.setDate(monday.getDate() - monday.getDay() + 1);
        let sunday = new Date(today);
        sunday.setDate(sunday.getDate() - sunday.getDay() + 7);

        startDate = moment(monday).format('YYYY-MM-DD');
        endDate = moment(sunday).format('YYYY-MM-DD');
        
        // const endDate = moment().format('YYYY-MM-DD');
        // const startDate = moment().subtract(14, 'd').format('YYYY-MM-DD');
        this.spinner.show();
        this.dashboardService.getEmployeeAttendance({ startDate, endDate }).subscribe(
            (result) => {
                this.employeeAttendance = result;
                this.employeeAttendance.map(ea => {
                    ea.percentage = ea?.attendancePercentage;
                    ea.value = ea?.attendancePercentage;
                    ea.name = moment(ea?.date).format('DD-MMM-YYYY')
                });
                this.employeeGraph = [{
                    name: 'Attendance',
                    series: this.employeeAttendance
                }];
                const formattedDate = moment(new Date()).format('YYYY-MM-DD');
                this.employeeAttendanceForToday = this.employeeAttendance.find(sa => sa.date === formattedDate);
                this.employeeBarPadding = Math.abs(15 - this.employeeAttendance?.length) * 10;
                this.spinner.hide();
                result.forEach(item => {
                    this.employeeGroupChart.push({
                        name: moment(item?.date).format('DD-MMM-YYYY'),
                        series: [{
                            "name": "Present",
                            "value": item.presentCount ? item.presentCount : 0,
                        }, {
                            "name": "Absent",
                            "value": item.absentCount ? item.absentCount : 0,
                        },
                        {
                            "name": "Leave",
                            "value": item.leaveCount ? item.leaveCount : 0,
                        }]
                    });
                    if (item.presentCount) {
                        this.customColors.push({
                            name: "Present",
                            value: '#65bd6d'
                        })
                    }
                    if (item.leaveCount) {
                        this.customColors.push({
                            name: "Leave",
                            value: '#f9a026'
                        })
                    }
                    if (item.absentCount) {
                        this.customColors.push({
                            name: "Absent",
                            value: '#ff0000'
                        })
                    }
                });
            },
            () => {
                this.employeeAttendance = [];
                this.spinner.hide();
            }
        );
    }

    getEndPoints() {
        this.dashboardService.getEndPoints().subscribe(res => {
            if (!res || !res.length) {
                return;
            }

            const checkCourseTask = res.find(e => e.taskName === "CourseSetup" && e.status === "Pending");
            // if(checkCourseTask){
            //     this.router.navigate(['/class-section-creation']);
            //     return;
            // }


            res = res.filter(e => e.endPoint);

            res = res.sort((a, b) => {
                const aOrder = a.executionOrder || 9999;
                const bOrder = b.executionOrder || 9999;
                return aOrder - bOrder;
            });

            res.forEach(item => {
                this.dashboardService.callSetupAPIs(item.endPoint).subscribe(data => {
                    // if (!data) {
                    //     this.toastr.error('Failed to create ' + item.taskName + '. Please contact our support.');
                    // }
                }, err => {
                    if (err.status == 406) {
                        this.toastr.error('Failed to create ' + item.taskName + '. Please contact our support.');
                    }
                });
            });

        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
