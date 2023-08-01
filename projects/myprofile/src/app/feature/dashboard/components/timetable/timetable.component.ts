import { Component } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { Timetable } from "models";
import { EmployeeDashboardService } from "../../../../core/service/employee-dashboard.service";
import { EmployeeService } from "../../../../core/service/employee.service";

@Component({
    selector: "employee-dashboard-timetable",
    templateUrl: "./timetable.component.html",
    styleUrls: ["timetable.component.scss"],
})
export class EmployeeDashboardTimetableComponent {
    timetableData: Timetable[];

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private employeeDashboardService: EmployeeDashboardService,
        private employeeService: EmployeeService
    ) { }

    ngOnInit() {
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
                    this.timetableData = timetableData;
                }
            },
            (error) => {
                // this.spinner.hide();
            }
        );
        // this.employeeDashboardService.timetableData.subscribe((data) => {
        //     this.timetableData = data;
        // });
        // if (!this.timetableData) {
        //     this.employeeService.getMyTimetable().subscribe(res => {
        //         if (res) {
        //             this.timetableData = res;
        //         }
        //     });
        // }
    }

    onSelect({ selected }) {
        this.goToDashboard(selected[0]);
    }

    goToDashboard(item: any) {
        this.router.navigate(["/", "profile"], {
            relativeTo: this.activatedRoute,
        });
    }
}
