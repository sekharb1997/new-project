import { Component, HostListener, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { NgxSpinnerService } from "ngx-spinner";
import { EmployeeService } from "@hr-core";
import { ProgressPathService } from "../../core/service/progress-path.service";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { DateUtility, DefaultDateOption, UploadService } from "projects/common/src/public-api";
import { AngularEditorConfig } from "@kolkov/angular-editor";
import Swal from "sweetalert2";

@Component({
    templateUrl: "./add-edit-task.component.html",
    styleUrls: ["add-edit-task.component.scss"],
})


export class AddEditTaskComponent implements OnInit {
    taskForm: FormGroup;
    imageUrl: any;
    uploadedFile: File;
    taskInfo: any;
    ticket: any;
    ticketComment: string;
    uploadeFiles: File[] = [];
    onClose: Subject<boolean> = new Subject();
    isFormSubmitted: boolean;
    error: string;
    isEdit: boolean;
    employees: any = [];
    defaultSkill: any = [];
    employeeData: any = [];
    departments: any = [];
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };
    taskStatuses: any = [];
    isEstimated: boolean = false;
    prevEstimate: number = null;

    config: AngularEditorConfig = {
        editable: true,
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


    constructor(private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private spinner: NgxSpinnerService,
        private employeeService: EmployeeService,
        private progressService: ProgressPathService,
        private uploadService: UploadService) {
        this.createForm();

    }

    ngOnInit() {
        this.allEmployees();
        this.getDepartments();
        if (this.isEdit) {
            this.setFormData();
            if (this.ticket) {
                this.ticketComment = this.ticket?.ticketComment;
            }
        }
    }

    private createForm() {
        this.taskForm = this.formBuilder.group({
            title: ["", Validators.required],
            description: ["", Validators.required],
            assignedEmpId: [null, Validators.required],
            participants: [[]],
            responsibleTeam: ["", Validators.required],
            dueDate: [null, Validators.required],
            startDate: [new Date()],
            timeEstimateHours: [null],
            actualTimeSpentHours: [0, Validators.required],
            remainingHours: [0, Validators.required],
            taskStatus: [null, Validators.required]
        });
    }
    private setFormData() {
        console.log(' taskInfo ' + JSON.stringify(this.taskInfo))
        const taskInfo: any = { ...this.taskInfo };
        const data = {
            dueDate: taskInfo?.dueDate ? DateUtility.stringToDate(taskInfo?.dueDate) : null,
            startDate: taskInfo?.startDate ? DateUtility.stringToDate(taskInfo?.startDate) : new Date(),
            title: taskInfo?.title,
            description: taskInfo?.description,
            assignedEmpId: taskInfo?.assignedEmpId,
            participants: taskInfo?.participants,
            responsibleTeam: taskInfo?.responsibleTeam,
            timeEstimateHours: taskInfo?.timeEstimateHours,
            actualTimeSpentHours: taskInfo?.actualTimeSpentHours,
            remainingHours: taskInfo?.remainingHours,
            taskId: taskInfo?.taskId,
            taskStatus: taskInfo?.taskStatus
        };
        if (taskInfo?.responsibleTeam) {
            this.getTaskStatuses(taskInfo?.responsibleTeam);
        }
        this.taskForm.patchValue(data);
        this.prevEstimate = taskInfo?.timeEstimateHours;
    }


    close() {
        this.bsModalRef.hide();
    }

    @HostListener('document:keydown.escape', ['$event']) onKeydownHandler(event: KeyboardEvent) {
        if (event.keyCode == 27) {
            Swal.fire({
                title: 'Warning',
                icon: 'warning',
                html: `
            <span style="font-size: medium;">
            "All unsaved changes will be lost. Are you sure to close the window?"
            </span> <br>
            `,
                showCancelButton: true,
                focusConfirm: false,
                confirmButtonText: 'Ok',
            }).then((result) => {
                if (result.isConfirmed) {
                    this.bsModalRef.hide();
                }
            });
        }
    }

    onStatusChanges(event) {
        if (this.isEdit && event !== 'New' && (this.taskForm.value['timeEstimateHours'] == null || this.taskForm.value['timeEstimateHours'] == '')) {
            this.isEstimated = true;
        } else {
            this.isEstimated = false;
        }
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save(modal: any) {
        this.isFormSubmitted = true;
        if (this.taskForm.invalid) {
            return;
        }
        if (!this.isEdit && this.taskForm.value['taskStatus'] !== 'New' && this.taskForm.value['taskStatus'] !== 'Backlog') {
            this.taskForm.patchValue({
                taskStatus: 'New'
            });
        }
        if (this.isEdit && this.taskForm.value['taskStatus'] !== 'New' && (this.taskForm.value['timeEstimateHours'] == null || this.taskForm.value['timeEstimateHours'] == '')) {
            this.isEstimated = true;
            return;
        } else {
            this.isEstimated = false;
        }
        console.log("value " + this.uploadeFiles.length);
        let participant1: any = [];
        this.taskForm.value.participants.forEach(element => {
            const participant = {
                assignedEmpId: element.value,
                assignedTo: element.display
            }
            participant1.push(participant);
        });

        this.taskForm.get('participants').setValue(participant1)
        this.employees.forEach(emp => {
            if (emp.employeeProfileId == this.taskForm.value.assignedEmpId) {
                this.taskForm.value['assignedTo'] = emp.fullName;
            }
        })
        console.log(this.taskForm.value);
        if (this.isEdit) {
            this.taskForm.value['statusId'] = this.taskInfo.statusId;
            const request = Object.assign({}, this.taskInfo, this.taskForm.value);
            //request['taskId'] = this.taskInfo.taskId;
            this.progressService.updateTask(request).subscribe((response: any) => {
                console.log(response);
                this.taskInfo = response;
                if (this.ticket && this.ticket?.ticketComment !== this.ticketComment) {
                    const ticket = { ...this.ticket };
                    ticket.ticketComment = this.ticketComment;
                    this.updateTicketComment(response, ticket);
                } else {
                    this.onClose.next(response);
                }
                this.uploadeFiles.forEach(file => {
                    this.UploadFilesForAssignment(response.taskId, file);
                })
            })
        }
        else {
            this.progressService.addTask(this.taskForm.value).subscribe((response: any) => {
                console.log(response);
                this.uploadeFiles.forEach(file => {
                    this.UploadFilesForAssignment(response.taskId, file);
                })
            })
        }

        this.bsModalRef.hide();
    }

    updateTicketComment(response, ticket) {
        this.progressService.updateTicket(ticket).subscribe(res => {
            this.onClose.next(response);
        }, err => {
            //
        })
    }

    getTaskStatuses(event) {
        if (event) {
            this.progressService.getStatusByDepatment(event).subscribe(res => {
                if (res) {
                    this.taskStatuses = res;
                } else {
                    this.taskStatuses = [];
                }
            }, err => {
                this.taskStatuses = [];
            })
        }
    }


    allEmployees() {
        this.employeeService.getAllEmployees().subscribe((response) => {

            this.employees = response;
            this.employeeData = this.employees.map(x => ({ display: x.fullName, value: x.employeeProfileId }));
        })
    }

    getDepartments() {
        this.progressService.getDepartments().subscribe((response) => {
            this.departments = response;
        });
    }

    handleFileInput(files: FileList) {
        if (files.length > 0) {
            const file = files[0];
            this.uploadeFiles.push(file);
        }
    }

    UploadFilesForAssignment(taskId: string, uploadfile: File) {
        this.spinner.show();
        this.error = '';
        if (uploadfile && taskId) {

            console.log('upload files ' + uploadfile.name)
            const fileName = uploadfile.name.split('.')[0];
            this.uploadService.uploadDocument('ProgressPath', taskId + "/" + fileName, '', uploadfile).subscribe(() => {
                this.spinner.hide();
            }, (error) => {
                this.spinner.hide();
                this.error = "Error occurred while uploading document."
            })
        }
    }

    timeEstimateHoursChangeed() {
        debugger;
        if (!this.prevEstimate) {
            this.taskForm.patchValue({
                remainingHours: this.taskForm?.value?.timeEstimateHours,
            });
        }
    }

}