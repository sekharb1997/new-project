import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { EmployeeService, Images } from "@hr-core";
import { Input } from "hammerjs";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { AddEditTaskComponent } from "../add-task/add-edit-task.component";
import { ProtrackService } from "../../core/service/protrack.service";
import { Comment } from "../../core/constant/common.constant";
import { ProgressPathService } from "../../core/service/progress-path.service";
import { AngularEditorConfig } from "@kolkov/angular-editor";
import { HttpClient } from "@angular/common/http";
import { Subject } from "rxjs";
import { CopyTaskComponent } from "../copy-task/copy-task.component";
import { Router } from "@angular/router";
import { UserAuthService } from "projects/common/src/public-api";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./view-task-info.component.html",
    styleUrls: ["view-task-info.component.scss"],
})

export class ViewTaskInfoComponent implements OnInit {

    files: File[] = [];
    AddTaskModal: BsModalRef;
    onClose: Subject<boolean> = new Subject();
    taskInfo: any = {};
    HistoryComm: any = [];
    comments = [];
    showComments = false;
    ViewTaskForm: FormGroup;
    employees: any;
    showHistoryTable: boolean = false;
    showCommentsSection: boolean = false;
    lastComment: any;

    newComment: Comment = {
        taskId: this.taskInfo.taskId,
        comment: ''
    };

    config: AngularEditorConfig = {
        editable: false,
        spellcheck: true,
        height: '15rem',
        minHeight: '5rem',
        placeholder: 'Enter description here...',
        translate: 'no',
        defaultParagraphSeparator: 'p',
        defaultFontName: 'Arial',
        showToolbar: false,
        toolbarHiddenButtons: [
            ['bold']
        ],
        customClasses: [
            {
                name: "titleText",
                class: "titleText",
                tag: "h1",
            }
        ]
    };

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

    ticket: any;



    constructor(private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder,
        private employeeService: EmployeeService,
        private modalService: BsModalService,
        private proSrvc: ProtrackService,
        private progressService: ProgressPathService,
        private router: Router,
        private authService: UserAuthService,
        private toaster: ToastrService,
        private http: HttpClient) {

    }
    ngOnInit(): void {
        this.createForm();
        this.getAllEmployees();
        this.getcomments();
        this.getAllFilesInFolder();
        this.postcomments();
        this.lastComment = this.comments[this.comments.length - 1];
        console.log(this.lastComment, 'last comm')
        if (this.taskInfo?.taskType === 'Ticket') {
            this.getTicketDefinationById();
        }
    }

    getAllFilesInFolder() {
        this.progressService.getAllFilesInFolder(this.taskInfo.taskId).subscribe((res) => {
            this.files = res;
            this.files.forEach(file => {
                console.log('type ' + file.type);
            })
        })
    }

    getTicketDefinationById() {
        this.progressService.getTicketDefinationById(this.taskInfo.ticketId).subscribe((res) => {
            this.ticket = res;
        })
    }

    createForm() {
        this.ViewTaskForm = this.formBuilder.group({
            title: [{ value: this.taskInfo?.title, disabled: true }],
            description: [{ value: this.taskInfo?.description, disabled: true }]
        })
    }

    showHistory() {
        this.proSrvc.getHistoryComment(this.taskInfo?.taskId).subscribe(res => {
            console.log(res, 'His');
            this.HistoryComm = res;
            console.log(this.HistoryComm, 'Hiscomm');

        })
    }


    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save(modal) {

    }

    getAllEmployees() {
        this.employeeService.getAllEmployees().subscribe(res => {
            if (res) {
                this.employees = res;
                this.employees.forEach(emp => {
                    if (emp.employeeProfileId == this.taskInfo.createdById) {
                        console.log("matched")
                        this.taskInfo.createdBy = emp.fullName;
                        const employeeImages: any[] = JSON.parse(sessionStorage.getItem('employeeImages'));
                        if (employeeImages) {
                            const filter = employeeImages.filter(image => image['name'].startsWith(emp.employeeProfileId));
                            console.log('filtered list ' + JSON.stringify(filter))
                            if (filter && filter.length > 0) {
                                this.taskInfo['createdByImageUrl'] = filter[0].url;
                            }
                            else {
                                this.taskInfo['createdByImageUrl'] = Images.user;
                            }
                        }

                    }
                })
            }
        }, error => {
        })
    }

    editTask() {
        this.bsModalRef.hide();
        console.log("b4 " + JSON.stringify(this.taskInfo))
        const initialState = {
            taskInfo: this.taskInfo,
            ticket: this.ticket,
            isEdit: true
        };
        this.AddTaskModal = this.modalService.show(AddEditTaskComponent, { initialState, class: "modal-xl", backdrop: 'static',keyboard:false });
        this.AddTaskModal.content.onClose.subscribe((result) => {
            if (result) {
                this.onClose.next(result);
                this.bsModalRef.hide();
            }
        });
    }

    copyTask() {
        this.bsModalRef.hide();
        const initialState = {
            taskInfo: this.taskInfo,
            isEdit: true
        };
        this.AddTaskModal = this.modalService.show(CopyTaskComponent, { initialState, class: "modal-xl", backdrop: 'static', });
        this.AddTaskModal.content.onClose.subscribe((result) => {
            if (result) {
                this.onClose.next(result);
                this.bsModalRef.hide();
            }
        });
    }

    historySelected() {
        this.showHistoryTable = true;
        this.showCommentsSection = false;
        this.showHistory();
    }

    commentsSelected() {
        this.showHistoryTable = false;
        this.showCommentsSection = true;
    }

    getcomments() {

        this.proSrvc.getCommentS(this.taskInfo.taskId).subscribe(res => {
            this.comments = res;
            console.log(this.comments, 'getcomments');
        })
    }

    toggleComments() {
        this.showComments = !this.showComments;
        // this.comments = this.comments.slice(0, -1);
    }

    postcomments() {
        this.newComment.taskId = this.taskInfo.taskId;
        if (this.newComment.comment.trim() !== '') {
            this.proSrvc.PostCommentS(this.newComment).subscribe(res => {
                console.log(this.comments, 'postcomments');
                this.getcomments();
                this.newComment.comment = "";

            })
        }
    }
    viewDocument(file) {
        console.log('type ' + file.type)

        window.open(file.url, "_blank");
        this.downloadFile(file);
    }
    cancelComment() {
        this.newComment.comment = "";


    }

    public downloadFile(file: any) {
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

    copyTaskToClipBoard(taskId){
        var text = `${window.location.origin}/task/${taskId}`;
        window.navigator.clipboard.writeText(text).then(()=> {
            console.log('Async: Copying to clipboard was successful!');
            this.toaster.success(`Task #${taskId} URL Copied to clipboard`);
        },(err)=>{
            this.toaster.error(`Error in copy`);
        });
    }

    redirectToTask(taskId) {
        const qparams = btoa(JSON.stringify({
            token: this.authService.getToken(),
            code:this.authService.getOrgCodes(),
            appName:this.authService.getAppName(),
            employeeId: this.authService.getEmployeeId(),
            employeeName: this.authService.getEmployeeName(),
            schoolName: this.authService.getSchoolName(),
            userName: window.sessionStorage.getItem('userName'),
        }));
        let link = `/validate/task/${taskId}?query=${qparams}`
        this.router.navigate([]).then(result => { window.open(link, '_blank'); });
    }

}