import { Component, Input, Output, EventEmitter } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { LeaveRequestStatus, DefaultDateOption } from "projects/common/src/public-api";

@Component({
    selector: "employee-filter-box",
    templateUrl: "./filter-box-employee-list.component.html",
    styleUrls: ["filter-box-employee-list.component.scss"],
})
export class EmployeeFilterBoxComponent {
    @Input()
    group: FormGroup;

    @Input()
    employeeStatusOptions: any[] = [];

    @Input()
    designationOptions: any[] = [];
    @Input()
    departmentOptions: any[] = [];


    @Output()
    change: EventEmitter<any> = new EventEmitter();

    @Output()
    download: EventEmitter<void> = new EventEmitter();

    statusData: string[] = LeaveRequestStatus;

    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };

    constructor() { }


    statusChanged() {
        this.group.updateValueAndValidity();
        this.change.emit();
    }
}
