import { Component, OnInit } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";
import { RoleService } from "projects/common/src/public-api";
import { ProgressPathService } from "../../core/service/progress-path.service";
import { ActivatedRoute, Router } from "@angular/router";
import { ProtrackService } from "../../core/service/protrack.service";
import { HttpClient } from "@angular/common/http";
import { environment } from "projects/public/src/environments/environment";
import { Comment } from "./commentModel";
import { AngularEditorConfig } from "@kolkov/angular-editor";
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
    newComment: Comment;
    config1: AngularEditorConfig = {
        editable: true,
        spellcheck: true,
        height: '15rem',
        minHeight: '5rem',
        placeholder: 'Enter description here...',
        translate: 'no',
        defaultParagraphSeparator: 'p',
        defaultFontName: 'Arial',
        showToolbar: true,
        toolbarHiddenButtons: [
            ['undo',
                'redo',
                'bold',
                'italic',
                'underline',
                'strikeThrough',
                'subscript',
                'superscript',
                'indent',
                'outdent',
                'heading',
                'fontName'],
            [
                'fontSize',
                'textColor',
                'backgroundColor',
                'customClasses',
                'link',
                'unlink',
                'insertImage',
                'insertVideo',
                'insertHorizontalRule',
                'removeFormat',
                'toggleEditorMode'
            ]
        ],
        customClasses: [
            {
                name: "titleText",
                class: "titleText",
                tag: "h1",
            }
        ]
    };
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
        const urlParams:any = new URLSearchParams(window.location.search);
        if (urlParams.size > 0) {
            let query = JSON.parse(atob(urlParams.get("query")));
            if (query) {
                const token = query["token"];
                const tokenSesssionStorage = sessionStorage.getItem('token');
                if (!token) {
                    if (!tokenSesssionStorage) {
                        localStorage.clear();
                        sessionStorage.clear();
                        window.location.href = environment.loginAPIPath + '/login?redirectURL=' + encodeURIComponent(window.location.href);
                    }
                } else {
                    window.sessionStorage.setItem('token', token);
                    window.sessionStorage.setItem('orgCode', query['code']);
                    window.sessionStorage.setItem('employeeId', query['employeeId']);
                    window.sessionStorage.setItem('employeeName', query['employeeName']);
                    window.sessionStorage.setItem('school', query['schoolName']);
                    window.sessionStorage.setItem('userName', query['userName']);
                }
            }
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
                this.newComment = {
                    taskId: this.taskId,
                    comment: ''
                };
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

    postcomments() {
        this.newComment.taskId = this.task.taskId;
        if (this.newComment.comment.trim() !== '') {
            this.protrackService.PostCommentS(this.newComment).subscribe(res => {
                console.log(this.comments, 'postcomments');
                this.getComments();
                this.newComment.comment = "";

            })
        }
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}