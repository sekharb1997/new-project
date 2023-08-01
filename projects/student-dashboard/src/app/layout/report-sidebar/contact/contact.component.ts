import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { CommonUtility, MessageService } from "projects/common/src/public-api";

@Component({
    selector: "contact-report-filter",
    templateUrl: "./contact.component.html",
    styleUrls: ["contact.component.scss"],
})
export class ContactReportFilterComponent implements OnInit {
    classroomIdList: number[] = [];

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    constructor(private toaster: MessageService) { }

    ngOnInit() {
    }

    generateReport() {

        if (CommonUtility.isEmpty(this.classroomIdList)) {
            this.toaster.error(400,"Error", "Please select filter");
            return;
        }
        const data = {
            "classroomIdList": this.classroomIdList.join(','),
        };
        this.reportClick.emit(data);
    }


    classroomChanged(item: number[]) {
        this.classroomIdList = item;
    }

}
