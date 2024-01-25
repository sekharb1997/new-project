import { Component, ViewChild } from "@angular/core";
import { TabsetComponent } from "ngx-bootstrap/tabs";
import { EmployeeBasicInfo, EmployeeLeaveRequest } from "models";
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { FormGroup, FormBuilder } from '@angular/forms';
import { Images } from "@student-core";
import { DateUtility, RoleService, UploadService } from 'projects/common/src/lib';
import { EmployeeDashboardOverviewComponent } from "./components/overview/overview.component";
import { EmployeeDashboardLeaveRequestComponent } from "./components/leave-requests/leave-requests.component";
import { EmployeeService } from "../../core/service/employee.service";
import { EmployeeDashboardService } from "../../core/service/employee-dashboard.service";
import { NgxSpinnerService } from "ngx-spinner";
import { AddEditLeaveRequestPopupComponent } from "../../shared/components/add-edit-leave-request-popup/add-edit-leave-request-popup.component";
import { Router } from "@angular/router";

@Component({
    templateUrl: "./dashboard.component.html",
    styleUrls: ["dashboard.component.scss"],
})
export class EmployeeDashboardComponent {
    leaveRequestData: EmployeeLeaveRequest[] = [];
    employeeData: EmployeeBasicInfo;
    employeeProfileId: number;
    defaultImage: string = Images.user;
    leaveModalRef: BsModalRef;
    employeeForm: FormGroup;
    image: any;
    url: any;
    isFinance = false;

    @ViewChild("tabs", { static: true }) tabs: TabsetComponent;
    @ViewChild("overview", { static: true }) subscription: EmployeeDashboardOverviewComponent;
    @ViewChild("leaveRequests", { static: true }) transactions: EmployeeDashboardLeaveRequestComponent;

    constructor(
        private employeeService: EmployeeService,
        private employeeDashboardService: EmployeeDashboardService,
        private formBuilder: FormBuilder,
        private roleService: RoleService,
        private uploadService: UploadService,
        private spinner: NgxSpinnerService,
        private modalService: BsModalService,
        private router: Router
    ) {
        this.url = this.router.url;
        this.createForm();
    }

    ngOnInit() {
        this.startComponent();
        this.employeeDashboardService.employeeData.subscribe((employee) => {
            if (employee) {
                this.employeeData = employee;
            }
        });
        this.employeeDashboardService.attendanceApiCall.subscribe((filter: "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY") => {
            if (filter) {
                this.getAttendance(filter);
            } else {
                this.getAttendance("WEEKLY");
            }
        });
    }

    redirectProfile() {
        this.router.navigate(['/profile', 'edit']);
    }

    startComponent = () => {
        this.getMyBasicInfo();
        this.getEmployeeLeaveRequest();
        this.getTimeTable();
    }

    private createForm() {
        this.employeeForm = this.formBuilder.group({
            isActive: [true],
        });
    }

    private getMyBasicInfo = () => {
        this.employeeService.getMyBasicInfo().subscribe((profileInfo) => {
            this.employeeData = profileInfo;
            this.employeeProfileId = profileInfo.employeeProfileId;
            this.getImage();
            this.employeeDashboardService.setEmployeeData(profileInfo);
        });
    }

    addEditLeaveRequest(rowIndex?: number) {
        const leaveData = this.leaveRequestData[rowIndex];
        const initialState = {
            leaveRequestData: { ...leaveData },
            fullName: this.employeeData.fullName,
            applyLeaveRequest: true,
            employeeData: this.employeeData,
            isDisableEmployee: true
        };
        this.leaveModalRef = this.modalService.show(AddEditLeaveRequestPopupComponent, { initialState });
        this.leaveModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getEmployeeLeaveRequest();
            }
        });
    }

    private getEmployeeLeaveRequest() {
        this.employeeService.getMyLeaveRequests({ page: 0, size: 10 }).subscribe((result) => {
            const data = [...result.content];
            this.leaveRequestData = data;
            const leaveRequestData = {
                casual: data.filter((x) => x.leaveType.toLowerCase() === "casual").length,
                earned: data.filter((x) => x.leaveType.toLowerCase() === "earned").length,
                sick: data.filter((x) => x.leaveType.toLowerCase() === "sick").length,
            };
            this.employeeDashboardService.setLeaveBalanceData({ list: result, filter: leaveRequestData });
            // this.getAttendance("WEEKLY");
        });
    }

    private getAttendance = (filter: "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY") => {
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
                this.spinner.show();
                this.employeeService.getMyAttendanceInDateRange({ fromDate, toDate }).subscribe((response) => {
                    this.spinner.hide();
                    if (response?.['status'] != 406) {
                        const attendanceChartData = [{
                            name: "Present",
                            value: response.filter((x) => x?.attendanceInd === "P").length,
                        }, {
                            name: "Absent",
                            value: response.filter((x) => x?.attendanceInd === "A").length,
                        }, {
                            name: "Leave",
                            value: response.filter((x) => x?.attendanceInd === "L").length,
                        }];
                        this.employeeDashboardService.setAttendanceData({
                            list: response,
                            chart: attendanceChartData,
                            filter
                        });
                    }
                }, () => {
                    this.spinner.hide();
                    this.employeeDashboardService.setAttendanceData({
                        list: [],
                        chart: [],
                        filter
                    });

                }
                );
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
                default:
                    fromDate = DateUtility.addDays(toDate, 0);
                    break;
            }
            this.spinner.show();
            this.employeeService.getMyAttendanceInDateRange({ fromDate: DateUtility.dateToString(fromDate), toDate: DateUtility.dateToString(toDate) }).subscribe((response) => {
                this.spinner.hide();
                if (response && response['status'] != 406) {
                    const attendanceChartData = [{
                        name: "Present",
                        value: response.filter((x) => x?.attendanceInd === "P").length,
                    }, {
                        name: "Absent",
                        value: response.filter((x) => x?.attendanceInd === "A").length,
                    }, {
                        name: "Leave",
                        value: response.filter((x) => x?.attendanceInd === "L").length,
                    }];
                    this.employeeDashboardService.setAttendanceData({
                        list: response,
                        chart: attendanceChartData,
                        filter
                    });
                }
            }, () => {
                this.spinner.hide();
                this.employeeDashboardService.setAttendanceData({
                    list: [],
                    chart: []
                });
            }
            );
        }
    }

    private getTimeTable = () => {
        // today date
        const today = new Date();
        const fullDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const date = DateUtility.dateToString(fullDate);
        this.employeeService.getMyTimetable({ date }).subscribe((response) => {
            if (response?.['status'] != 406) {
                const responseData: any = [...response];
                const timetableData = responseData.map((periodwiseData) => {
                    return periodwiseData.periodwiseTimetableList.map((timetableData) => {
                        return timetableData.timetable.flat();
                    }).flat();
                }).flat().sort((a, b) => a.classroom?.displayOrder - b.classroom?.displayOrder);
                this.employeeDashboardService.setTimetableData(timetableData);
            }
        }, () => {
            this.spinner.hide();
        }
        );
    }

    setTab = (index: number) => {
        this.tabs.tabs[index].active = true;
    }

    getImage = () => {
        const params = {
            module: 'Employees',
            fileName: this.employeeProfileId,
        }
        this.uploadService.getDocument(params).subscribe((data) => {
            if (data.status != 406) {
                this.image = data ? data.URL : Images.user;
            } else {
                this.image = Images.user;
            }
        }, () => {
            this.image = Images.user;
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
