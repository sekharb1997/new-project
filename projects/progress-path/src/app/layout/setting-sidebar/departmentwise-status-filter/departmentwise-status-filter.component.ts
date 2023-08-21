import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { ProgressPathService } from "../../../core/service/progress-path.service";

@Component({
    selector: 'departmentwise-status-filter',
    templateUrl: "./departmentwise-status-filter.component.html",
    styleUrls: ["departmentwise-status-filter.component.scss"],
})
export class DepartmentWiseStatusFilterComponent implements OnInit {

    @Output() reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
    department: any;
    departmentOptions: any = [];

    constructor(private progressPathService: ProgressPathService) {
    }

    ngOnInit() {
        this.getDepartmentOptions();
    }

    getDepartmentOptions() {
        this.progressPathService.getDepartments().subscribe((x) => {
            this.departmentOptions = x;
        });
    }

    submit() {
        this.reportClick.emit({
            department: this.department
        });
    }
}
