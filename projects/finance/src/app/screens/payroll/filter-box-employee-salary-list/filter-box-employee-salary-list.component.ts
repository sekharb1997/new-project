import { Component, Input, Output, EventEmitter } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { LeaveRequestStatus, DefaultDateOption } from "projects/common/src/public-api";

@Component({
    selector: "employee-salary-filter-box",
    templateUrl: "./filter-box-employee-salary-list.component.html",
    styleUrls: ["filter-box-employee-salary-list.component.scss"],
})
export class EmployeeSalaryFilterBoxComponent {

    @Input() group: FormGroup;

    @Output() change: EventEmitter<any> = new EventEmitter();

    @Output() download: EventEmitter<void> = new EventEmitter();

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
