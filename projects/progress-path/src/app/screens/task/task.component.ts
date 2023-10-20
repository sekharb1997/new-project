import { Component, OnInit } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";
import { RoleService } from "projects/common/src/public-api";
import { ProgressPathService } from "../../core/service/progress-path.service";
import { ActivatedRoute, Router } from "@angular/router";
import { ProtrackService } from "../../core/service/protrack.service";
import { HttpClient } from "@angular/common/http";
import { environment } from "projects/public/src/environments/environment";

@Component({
    selector: 'app-task',
    templateUrl: './task.component.html',
    styleUrls: ['./task.component.scss']
})
export class TaskComponent implements OnInit {
    taskId: any;
    task: any;
    historyData: any = [];
    comments: any = [];
    files: any = [];

    ngOnInit(): void {
        console.log('init', window.sessionStorage.getItem('token'));
    }

    constructor(
        private spinner: NgxSpinnerService,
        private roleService: RoleService,
        private progressPathService: ProgressPathService,
        private protrackService: ProtrackService,
        private toastr: ToastrService,
        private route: ActivatedRoute,
        private router: Router,
        private http: HttpClient) {
        const urlParams = new URLSearchParams(window.location.search);
        const token = urlParams.get("token");
        if (!token) {
            localStorage.clear();
            sessionStorage.clear();
            // this.router.navigate(['login']);
            console.log(environment.loginAPIPath + '/login?redirectURL=' + encodeURIComponent(window.location.href))
            window.location.href = environment.loginAPIPath + '/login?redirectURL=' + encodeURIComponent(window.location.href);
        } else {
            window.sessionStorage.setItem('token', token);
            window.sessionStorage.setItem('orgCode', urlParams.get('code'));
            window.sessionStorage.setItem('employeeId', urlParams.get('employeeId'));
            window.sessionStorage.setItem('employeeName', urlParams.get('employeeName'));
            window.sessionStorage.setItem('school', urlParams.get('schoolName'));
            window.sessionStorage.setItem('userName', urlParams.get('userName'));
        }
        this.taskId = this.route.snapshot.paramMap.get('taskId');
        if (this.taskId) {
            this.getTaskDetails();
            this.getComments();
            this.showHistory();
            this.getAllFilesInFolder();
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

    showHistory() {
        this.protrackService.getHistoryComment(this.taskId).subscribe(res => {
            this.historyData = res;
        }, err => {
            this.historyData = [];
        })
    }

    getComments() {
        this.protrackService.getCommentS(this.taskId).subscribe(res => {
            this.comments = res;
        }, err => {
            this.comments = [];
        })
    }

    getAllFilesInFolder() {
        this.progressPathService.getAllFilesInFolder(this.taskId).subscribe((res) => {
            this.files = res;
        }, err => {
            this.files = [];
        })
    }

    viewDocument(file) {
        window.open(file.url, "_blank");
        this.downloadFile(file);
    }

    downloadFile(file: any) {
        return this.http.get(file.url)
            .subscribe((response: any) => {
                var json = JSON.stringify(response);

                var blob = new Blob([json], { type: file.type })
                const url = URL.createObjectURL(blob);
                // Create a new anchor element
                const a = document.createElement('a');
                a.href = url;
                a.download = file.name || 'download';
                a.click();
                a.remove();
            });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}