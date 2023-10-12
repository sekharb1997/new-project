import { Component, OnInit } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";
import { RoleService } from "projects/common/src/public-api";
import { ProgressPathService } from "../../core/service/progress-path.service";
import { ActivatedRoute } from "@angular/router";

@Component({
    selector: 'app-task',
    templateUrl: './task.component.html',
    styleUrls: ['./task.component.scss']
})
export class TaskComponent implements OnInit {
    taskId: any;
    task: any;

    ngOnInit(): void {

    }

    constructor(
        private spinner: NgxSpinnerService,
        private roleService: RoleService,
        private progressPathService: ProgressPathService,
        private toastr: ToastrService,
        private route: ActivatedRoute) {
        this.taskId = this.route.snapshot.paramMap.get('taskId');
        if (this.taskId) {
            this.getTaskDetails();
        }
    }

    getTaskDetails() {
        this.spinner.show();
        this.progressPathService.getTaskByTaskId(this.taskId).subscribe(res => {
            this.spinner.hide();
            if (res) {
                this.task = res;
            }
        }, err => {
            this.spinner.hide();
            if (err.status == 406) {
                this.toastr.error(err['error']['message'], 'Error');
            }
        })
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}