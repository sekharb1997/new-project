import { Component, ViewChild } from "@angular/core";
import { TabsetComponent } from "ngx-bootstrap/tabs";
import { ActivatedRoute, Router } from "@angular/router";
import { EmployeeBasicInfo, EmployeeLeaveRequest, Employee } from "models";
import { EmployeeService, TimetableService, AttendanceService, EmployeeDashboardService } from "@hr-core";
import { EmployeeDashboardOverviewComponent } from "./overview/overview.component";
import { EmployeeDashboardLeaveRequestComponent } from "./leave-requests/leave-requests.component";
import { DateUtility } from "projects/common/src/public-api";
import { NgxSpinnerService } from "ngx-spinner";
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { AddEditLeaveRequestPopupComponent } from '@hr-shared';
import { FormGroup, FormBuilder } from '@angular/forms';
import { Images } from "@student-core";
import { RoleService, UploadService } from 'projects/common/src/lib';
import { ToastrService } from "ngx-toastr";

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

    @ViewChild("tabs", { static: true }) tabs: TabsetComponent;
    @ViewChild("overview", { static: true }) subscription: EmployeeDashboardOverviewComponent;
    @ViewChild("leaveRequests", { static: true }) transactions: EmployeeDashboardLeaveRequestComponent;

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private employeeService: EmployeeService,
        private timetableService: TimetableService,
        private attendanceService: AttendanceService,
        private spinner: NgxSpinnerService,
        private employeeDashboardService: EmployeeDashboardService,
        private modalService: BsModalService,
        private formBuilder: FormBuilder,
        private roleService: RoleService,
        private uploadService: UploadService,
        private toastr: ToastrService,
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.getRouteParams();
        this.getEmployeeLeaveRequest();
        // this.getSubjectsMappedToTeacher();
        this.getTimeTable();

        this.employeeDashboardService.attendanceApiCall.subscribe((filter: "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY") => {
            if (filter) {
                this.getAttendance(filter);
            } else {
                this.getAttendance("WEEKLY");
            }
        });
    }

    private createForm() {
        this.employeeForm = this.formBuilder.group({
            isActive: [true],
        });
    }

    private getRouteParams() {
        const data: EmployeeBasicInfo = this.activatedRoute.snapshot.data.employeeData;
        if (!data) {
            this.router.navigateByUrl("/employee");
        } else {
            this.employeeData = data;
            this.employeeProfileId = data.employeeProfileId;
            this.employeeDashboardService.setEmployeeData(data);
            this.getImage();
        }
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
        this.employeeService.getLeavesOfEmployee({ employeeProfileId: this.employeeProfileId }).subscribe((result) => {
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

    // private getSubjectsMappedToTeacher() {
    //     this.employeeService.getSubjectsMappedToTeacher(this.employeeProfileId).subscribe((response) => {
    //         // this.employeeDashboardService.setClassesAndSubjects(response);
    //         const subjectsMappedToTeacherData = response.sort((a, b) => a.classroom.displayOrder - b.classroom.displayOrder);

    //         this.employeeDashboardService.setClassesAndSubjects(subjectsMappedToTeacherData);
    //     });
    // }

    private getAttendance(filter: "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY") {
        let toDate = new Date();
        const today = new Date();
        let fromDate;

        if(filter == 'YEARLY') {
            this.employeeService.getCurrentAcademicYear().subscribe(res => {
                if (res) {
                    fromDate = res['startDate'];
                    toDate = res['endDate'];
                } else {
                    fromDate = DateUtility.addMonths(toDate, -12);
                }

                this.spinner.show();
                this.attendanceService.getAttendanceByDateRange(this.employeeProfileId, fromDate, toDate).subscribe(
                    (response) => {
                        this.spinner.hide();
                        if (response && response['status'] != 406) {
                            // const attendanceData = response
                            //     .map((x) => {
                            //         if (x?.shiftwiseAttendanceList) {
                            //             return x.shiftwiseAttendanceList.flat();
                            //         }
                            //     })
                            //     .flat();
                            const leaveRequestData = this.employeeDashboardService.dataStore.leaveBalanceData;
                            const attendanceChartData = [
                                {
                                    name: "Present",
                                    value: response.filter((x) => x?.attendanceInd === "P").length,
                                },
                                {
                                    name: "Absent",
                                    value: response.filter((x) => x?.attendanceInd === "A").length,
                                },
                                {
                                    name: "Leave",
                                    value: response.filter((x) => x?.attendanceInd === "L").length,
                                },
                            ];
                            console.log(attendanceChartData)
                            this.employeeDashboardService.setAttendanceData({ list: response, chart: attendanceChartData });
                        }
                    },
                    (error) => {
                        this.spinner.hide();
                        this.employeeDashboardService.setAttendanceData({ list: [], chart: [] });
        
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
                // case "YEARLY":
                //     formDate = DateUtility.addMonths(toDate, -12);
                //     break;
                default:
                    fromDate = DateUtility.addDays(toDate, 0);
                    break;
            }
            this.spinner.show();
            this.attendanceService.getAttendanceByDateRange(this.employeeProfileId, fromDate, toDate).subscribe(
                (response) => {
                    this.spinner.hide();
                    if (response && response['status'] != 406) {
                        // const attendanceData = response
                        //     .map((x) => {
                        //         if (x?.shiftwiseAttendanceList) {
                        //             return x.shiftwiseAttendanceList.flat();
                        //         }
                        //     })
                        //     .flat();
                        const leaveRequestData = this.employeeDashboardService.dataStore.leaveBalanceData;
                        const attendanceChartData = [
                            {
                                name: "Present",
                                value: response.filter((x) => x?.attendanceInd === "P").length,
                            },
                            {
                                name: "Absent",
                                value: response.filter((x) => x?.attendanceInd === "A").length,
                            },
                            {
                                name: "Leave",
                                value: response.filter((x) => x?.attendanceInd === "L").length,
                            },
                        ];
                        console.log(attendanceChartData)
                        this.employeeDashboardService.setAttendanceData({ list: response, chart: attendanceChartData });
                    }
                },
                (error) => {
                    this.spinner.hide();
                    this.employeeDashboardService.setAttendanceData({ list: [], chart: [] });
    
                }
            );
        }
    }

    private getTimeTable() {
        const todayDate = DateUtility.dateToString(new Date());
        this.timetableService.getTimeTable(this.employeeProfileId, todayDate).subscribe(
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
                }
            },
            (error) => {
                // this.spinner.hide();
            }
        );
    }

    setTab(index: number) {
        this.tabs.tabs[index].active = true;
    }

    editEmployeeProfile() { }

    deleteEmployeeProfile() {
        const data: Employee = new Employee();
        data.isActive = "N";
        this.employeeService.update(this.employeeProfileId, data).subscribe((result) => {
            if (result) {
                this.toastr.success('Request has been submitted successfully.','Success');
                this.router.navigateByUrl("/employee");
            }
        });
    }

    getImage() {
        const params = {
            module: 'Employees',
            fileName: this.employeeProfileId,
            // contentType: 'image/jpeg'
        }
        this.uploadService.getDocument(params).subscribe((data) => {
            if (data.status != 406) {
                this.image = data ? data.URL : Images.user;
            } else {
                this.image = Images.user;
            }
        }, err => {
            this.image = Images.user;
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
