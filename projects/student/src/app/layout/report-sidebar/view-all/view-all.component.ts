import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { CommonUtility, LookupService, MessageService } from "projects/common/src/public-api";
import { LookupCategory } from "models";

@Component({
    selector: 'view-all-report-filter',
    templateUrl: "./view-all.component.html",
    styleUrls: ["view-all.component.scss"],
})
export class ViewAllStudentReportFilterComponent implements OnInit {

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    boardingTypeList: string[];
    typeList: string[] = ["General Information", "By Boarding Type"];

    search: { [key: string]: any } = {
        classroomId: null,
        boardingType: null,
        type: null
    };

    constructor(private lookupService: LookupService,
        private messageService: MessageService) { }

    ngOnInit() {
        this.getLookUpData();
    }

    getLookUpData() {
        this.lookupService.lookup(LookupCategory.BoardingType).subscribe((x) => {
            this.boardingTypeList = x;
        });
    }


    generateReport() {
        if (CommonUtility.isEmpty(this.search.classroomId)) {
            this.messageService.error(400,"Error", "Please select filter");
            return;
        }
        const data = {
            "classroomId": this.search.classroomId.join(','),
            "boardingType": this.search.type !== 'General Information' && this.search.boardingType ? this.search.boardingType.join(',') : null,
            "type": this.search.type
        };
        this.reportClick.emit(data);
    }

    classroomChanged(item: number[]) {
        this.search.classroomId = item;
    }


}
