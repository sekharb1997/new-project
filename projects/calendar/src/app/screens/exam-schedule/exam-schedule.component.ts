import { Component, Input } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { BsModalRef } from "ngx-bootstrap/modal";
import { NgxSpinnerService } from "ngx-spinner";
import { RoleService } from "projects/common/src/lib";
import { CalendarService } from "../../core";

@Component({
    selector: "app-exam-schedule",
    templateUrl: "./exam-schedule.component.html",
    styleUrls: ["exam-schedule.component.scss"],
})
export class ExamScheduleComponent {
    scheduleList: any = [];
    examId: any;

    constructor(
        private bsModalRef: BsModalRef,
        private spinner: NgxSpinnerService,
        private roleService: RoleService,
        private calendarService: CalendarService
    ) { }

    ngOnInit() {
        this.getExamScheduleList();
    }

    getExamScheduleList() {
        this.spinner.show();
        this.calendarService.getExamSchedules(this.examId).subscribe(res=> {
            this.spinner.hide();
            if(res) {
                this.scheduleList = res['schedule'];
            }
        }, err=> {
            this.spinner.hide();
        })
    }

    close() {
        this.bsModalRef.hide();
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
