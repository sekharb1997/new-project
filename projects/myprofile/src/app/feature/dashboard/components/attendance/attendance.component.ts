import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { EmployeeDashboardService } from "../../../../core/service/employee-dashboard.service";
import { AttendanceService } from "../../../../core/service/attendance.service";
import { DateUtility, CalendarColors } from "projects/common/src/public-api";
import { CalendarEvent, CalendarView } from "angular-calendar";
import { isSameMonth, isSameDay } from "date-fns";
import { BsDatepickerConfig, BsDatepickerViewMode } from "ngx-bootstrap/datepicker";
import { EmployeeService } from "../../../../core/service/employee.service";

@Component({
    selector: "employee-dashboard-attendance",
    templateUrl: "./attendance.component.html",
    styleUrls: ["attendance.component.scss"],
})
export class EmployeeDashboardAttendanceComponent implements OnInit {
    employeeProfileId: number;
    attendanceData: any[];
    minMode: BsDatepickerViewMode = 'month';
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'MMM-YYYY',
        rangeInputFormat: 'MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true,
        minMode: this.minMode
    };
    view: CalendarView = CalendarView.Month;
    viewDate: Date = new Date();
    activeDayIsOpen: boolean = false;
    colors = CalendarColors;

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private attendanceService: AttendanceService,
        private employeeservice: EmployeeService,
        private employeeDashboardService: EmployeeDashboardService
    ) { }

    ngOnInit() {
        this.employeeDashboardService.employeeData.subscribe((data) => {
            this.employeeProfileId = data.employeeProfileId;
            this.getAttendance(new Date());
            this.viewDate = new Date();
        });
    }

    getAttendance(date) {
        const toDate = DateUtility.endOfMonth(date);
        let fromDate = DateUtility.startOfMonth(date);
        this.employeeservice.getMyAttendanceInDateRange({
            fromDate: DateUtility.dateToString(fromDate),
            toDate: DateUtility.dateToString(toDate)
        }).subscribe(response => {
            if (response?.['status'] != 406) {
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
                this.attendanceData = response.map((x) => {
                    let title = x?.shiftName;
                    let color = this.colors.blue;
                    if (x?.attendanceInd === "P") {
                        title = `${title} - Present`;
                        color = this.colors.green;
                    } else if (x?.attendanceInd === "L") {
                        title = `${title} - Leave`;
                        color = this.colors.yellow;
                    } else if (x?.attendanceInd === "A") {
                        title = `${title} - Absent`;
                        color = this.colors.red;
                    } else if (x?.attendanceInd === "W") {
                        title = `${title} - Week off`;
                        color = this.colors.blue;
                    } else if (x?.attendanceInd === "H") {
                        title = `${title} - Holiday`;
                        color = this.colors.darkblue;
                    }
                    return {
                        title,
                        start: DateUtility.stringToDate(x?.date),
                        color,
                        allDay: true,
                        isLateEntry: x?.lateEntryFlag !== "N",
                        isPresent: x?.attendanceInd === "P",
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
                this.getAttendanceYear();
            }
        );
    }

    changeDate(event) {
        this.getAttendance(event);
    }

    getAttendanceYear() {
        const toDate = new Date();
        let fromDate = DateUtility.startOfYear(toDate);

        this.attendanceService.getAttendanceByDateRange(this.employeeProfileId, fromDate, toDate).subscribe(
            (response) => {
                let attendanceData = response
                    .map((x) => {
                        return x.shiftwiseAttendanceList
                            .map((y) => {
                                y.inTime = x.inTime;
                                y.outTime = x.outTime;
                                y.date = x.date;
                                return y;
                            })
                            .flat();
                    })
                    .flat();
                this.attendanceData = attendanceData.map((x) => {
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
            },
            (error) => {
                this.attendanceData = [];
            }
        );
    }

    onSelect({ selected }) {
        this.goToDashboard(selected[0]);
    }

    goToDashboard(item: any) {
        this.router.navigate(["/", "profile"], {
            relativeTo: this.activatedRoute,
        });
    }

    dayClicked({ date, events }: { date: Date; events: CalendarEvent<any>[] }): void {
        if (isSameMonth(date, this.viewDate)) {
            if ((isSameDay(this.viewDate, date) && this.activeDayIsOpen === true) || events.length === 0) {
                this.activeDayIsOpen = false;
            } else {
                this.activeDayIsOpen = true;
                this.viewDate = date;
            }
        }
    }
}
