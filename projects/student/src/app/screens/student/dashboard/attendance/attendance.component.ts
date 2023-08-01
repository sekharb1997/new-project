import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from '@angular/router';
import { AttendanceService } from '@hr-core';
import { CalendarMonthViewDay, CalendarView } from 'angular-calendar';
import { Student, StudentContact } from 'models';
import { BsDatepickerConfig, BsDatepickerViewMode } from "ngx-bootstrap/datepicker";
import { CalendarColors, DateUtility, RoleService } from 'projects/common/src/lib';
import { OverviewService } from 'projects/student/src/app/core/service/overview.service';

@Component({
    templateUrl: "./attendance.component.html",
    styleUrls: ["attendance.component.scss"],
})
export class StudentAttendanceComponent implements OnInit {
    student: Student;
    attendanceData: any[];

    view: CalendarView = CalendarView.Month;
    viewDate: Date = new Date();
    activeDayIsOpen: boolean = false;
    colors = CalendarColors;
    minMode: BsDatepickerViewMode = 'month';
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'MMM-YYYY',
        rangeInputFormat: 'MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true,
        minMode: this.minMode
    };
    month: Date = new Date();

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private overviewService: OverviewService,
        private roleService: RoleService
    ) { }

    ngOnInit() {
        this.student = this.activatedRoute.parent.snapshot.data.studentData;
        this.viewDate = new Date();
        this.getAttendance(this.viewDate);
    }

    getAttendance(date) {
        let fromDate = new Date(date.getFullYear(), date.getMonth(), 1);
        let toDate = new Date(date.getFullYear(), date.getMonth() + 1, 0)

        // const toDate = new Date();
        // let fromDate = DateUtility.addMonths(toDate, -1);

        this.overviewService.getAttendanceByDateRange(this.student.studentProfileId, fromDate, toDate).subscribe(
            (response) => {
                let attendanceData = response
                    .map((x) => {
                        if (x.shiftwiseAttendanceList) {
                            return x.shiftwiseAttendanceList.map((y) => {
                                y.inTime = x.inTime;
                                y.outTime = x.outTime;
                                y.date = x.date;
                                return y;
                            }).flat();
                        }
                    }).flat();
                if (attendanceData) {
                    this.attendanceData = response.map((x) => {
                        let title = x.shiftName;
                        let color = this.colors.blue;
                        if (x.attendanceInd === "P") {
                            title = `${title} - Present`;
                            color = this.colors.green;
                        } else if (x.attendanceInd === "L") {
                            title = `${title} - Leave`;
                            color = this.colors.yellow;
                        } else if (x.attendanceInd === "A") {
                            title = `${title} - Absent`;
                            color = this.colors.red;
                        } else if (x.attendanceInd === "W") {
                            title = `${title} - Week off`;
                            color = this.colors.blue;
                        } else if (x.attendanceInd === "H") {
                            title = `${title} - Holiday`;
                            color = this.colors.darkblue;
                        }
                        return {
                            title,
                            start: DateUtility.stringToDate(x.date),
                            color,
                            allDay: true,
                            isLateEntry: x.lateEntryFlag !== "N",
                            isPresent: x.attendanceInd === "P",
                            isLeaveApply: false,
                            meta: {
                                x,
                            },
                        };
                    });
                }
            },
            (error) => {
                this.attendanceData = [];
            }
        );
    }

    changeDate(event) {
        this.getAttendance(event);
    }

    onSelect({ selected }) {
        this.goToDashboard(selected[0]);
    }

    goToDashboard(item: any) {
        this.router.navigate(["..", "dashboard", item.employeeProfileId], {
            relativeTo: this.activatedRoute,
        });
    }

    setView(view: CalendarView) {
        this.view = view;
    }

    closeOpenMonthViewDay() {
        this.activeDayIsOpen = false;
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
