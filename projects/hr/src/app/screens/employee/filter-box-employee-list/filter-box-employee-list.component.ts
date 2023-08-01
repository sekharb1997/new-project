import { Component, Input, Output, EventEmitter, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { LeaveRequestStatus, DefaultDateOption } from "projects/common/src/public-api";

@Component({
    selector: "employee-filter-box",
    templateUrl: "./filter-box-employee-list.component.html",
    styleUrls: ["filter-box-employee-list.component.scss"],
})
export class EmployeeFilterBoxComponent implements OnInit {
    @Input()
    group: FormGroup;

    @Output()
    change: EventEmitter<any> = new EventEmitter();

    @Output()
    download: EventEmitter<void> = new EventEmitter();

    statusData: string[] = LeaveRequestStatus;

    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };

    constructor() { }

    ngOnInit() {
        // const dateObj = new Date();
        // this.group.get("startDate").setValue(dateObj.getDate() - 7);
        // this.group.get("endDate").setValue(dateObj);
    }

    statusChanged() {
        this.group.updateValueAndValidity();
        this.change.emit();
    }
}
