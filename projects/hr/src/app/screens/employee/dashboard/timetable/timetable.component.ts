import { Component, Input } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { Timetable } from "models";
import { EmployeeDashboardService, TimetableService } from "@hr-core";
import { RoleService } from "projects/common/src/lib";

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
        private timetableService: TimetableService,
        private roleService: RoleService
    ) { }

    ngOnInit() {
        this.getTimeTable();
        // this.timetableData = this.employeeDashboardService.dataStore.timetableData;

        // this.employeeDashboardService.timetableData.subscribe((res) => {
        //     if (res) {
        //         this.timetableData = res;
        //     }
        // });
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
                    this.timetableData = timetableData;
                }
            },
            (error) => {
                // this.spinner.hide();
            }
        );
    }

    onSelect({ selected }) {
        this.goToDashboard(selected[0]);
    }

    goToDashboard(item: any) {
        this.router.navigate(["..", "dashboard", item.employeeProfileId], {
            relativeTo: this.activatedRoute,
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
