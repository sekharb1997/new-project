import { Component, EventEmitter, OnInit, Output } from "@angular/core";

@Component({
    selector: 'student-fee-category-filter',
    templateUrl: "./student-fee-category-filter.component.html",
    styleUrls: ["student-fee-category-filter.component.scss"],
})
export class StudentFeeCategoryReportFilterComponent implements OnInit {

    @Output() reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
    classroomId: number;

    constructor() {
    }

    ngOnInit() {

    }

    classroomChangeEvent(item: number) {
        this.classroomId = item;
    }

    viewStudentFeeCategory() {
        this.reportClick.emit({
            classroomId: this.classroomId
        });
    }
}
