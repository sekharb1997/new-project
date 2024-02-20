import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { NgxSpinnerService } from 'ngx-spinner';
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { DateUtility, UploadService } from "projects/common/src/lib";
import * as moment from 'moment';
import { ToastrService } from "ngx-toastr";
import { AngularEditorConfig } from "@kolkov/angular-editor";
import { ProgressPathService } from "../../core/service/progress-path.service";
import { CommonConstant, Images } from "../../core";

@Component({
    selector: 'app-finish-sprint',
    templateUrl: "./finish-sprint.component.html",
    styleUrls: ["finish-sprint.component.scss"],
})
export class FinishSprintComponent implements OnInit {
    sprintData: any;
    incompletedTasks: any = [];
    onClose: Subject<boolean> = new Subject();
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true
    };
    sprintForm: FormGroup;
    isFormSubmitted: boolean;
    error: string;
    statusList: any = [];

    constructor(
        private progressPathService: ProgressPathService,
        private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService,
        private uploadService: UploadService
    ) {
        this.createForm();
    }

    ngOnInit() {
        if (this.sprintData) {
            this.getSprintList();
            this.getIncompletedTasks();
            this.setFormData();
        }
    }

    getIncompletedTasks() {
        this.progressPathService.getIncompletedTasks(this.sprintData.deptName, this.sprintData.sprintId).subscribe(res => {
            if (res) {
                this.incompletedTasks = res;
                if (this.incompletedTasks && this.incompletedTasks.length > 0) {
                    this.incompletedTasks.forEach((ele) => {
                        const params = {
                            module: 'Employees',
                            fileName: ele.assignedEmpId
                        };
                        this.uploadService.getDocument(params).subscribe(res => {
                            if (res && res.URL) {
                                ele['assignedToImage'] = res.URL;
                            } else {
                                ele['assignedToImage'] = Images.user;
                            }
                        }, err => {
                            ele['assignedToImage'] = Images.user;
                        });
                    });
                }
            } else {
                this.incompletedTasks = [];
            }
        });
    }

    private createForm() {
        this.sprintForm = this.formBuilder.group({
            endDate: [new Date(), [Validators.required]],
            goals: [],
            achievements: ['', [Validators.required]],
            retrospectPoints: ['', Validators.required],
            moveTo: ['Backlog']
        });
    }

    private setFormData() {
        const sprintData: any = { ...this.sprintData };
        const data = {
            endDate: sprintData?.sprintEndDate ? DateUtility.stringToDate(sprintData?.endDate) : new Date(),
            goals: sprintData?.goals ? sprintData?.goals : '',
            achievements: sprintData?.achievements,
            retrospectPoints: sprintData?.retrospectPoints
        };
        this.sprintForm.patchValue(data);
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        this.isFormSubmitted = true;
        if (this.sprintForm.invalid) {
            return;
        }
        const formValue = {};
        formValue['sprintId'] = this.sprintData?.sprintId;
        formValue['sprintName'] = this.sprintData?.sprintName;
        formValue['deptName'] = this.sprintData?.deptName;
        formValue['schoolCd'] = this.sprintData?.schoolCd,
            formValue['startDate'] = this.sprintData?.startDate;
        formValue['goals'] = this.sprintData?.goals;
        formValue['endDate'] = moment(this.sprintForm.value['endDate']).format('YYYY-MM-DD');
        formValue['achievements'] = this.sprintForm.value['achievements'];
        formValue['retrospectPoints'] = this.sprintForm.value['retrospectPoints'];
        formValue['status'] = 'Completed';

        this.spinner.show();
        this.progressPathService.updateSprint(formValue).subscribe(
            () => {
                if (this.sprintForm.value['moveTo'] == 'Backlog') {
                    this.moveTaskToBacklog();
                } else {
                    this.moveTaskToSprint();
                }
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                this.spinner.hide();
                if (error.status === 400) {
                    this.error = error['error'].message;
                } else if (error.status === 406) {
                    this.error = error['error'].message;
                } else {
                    this.error = 'Error while finishing sprint';
                }
            }
        );
    }

    getSprintList() {
        this.spinner.show();
        this.progressPathService.getAllSprintTasks(this.sprintData.deptName).subscribe(
            (res) => {
                this.spinner.hide();
                if (res) {
                    this.statusList = res;
                    this.statusList.push({
                        sprintId: 'Backlog',
                        sprintName: 'Backlog'
                    })
                }
            },
            (error) => {
                this.spinner.hide();
                if (error.status === 400) {
                    this.error = error['error'].message;
                } else if (error.status === 406) {
                    this.error = error['error'].message;
                }
            }
        );
    }

    moveTaskToBacklog() {
        let formValue = {
            department: this.sprintData.deptName,
            sprintId: this.sprintData.sprintId
        }
        this.spinner.show();
        this.progressPathService.moveTaskToBacklog(formValue).subscribe(
            () => {
                this.spinner.hide();
            },
            (error) => {
                this.spinner.hide();
                if (error.status === 400) {
                    this.error = error['error'].message;
                } else if (error.status === 406) {
                    this.error = error['error'].message;
                } else {
                    this.error = 'Error while finishing sprint';
                }
            }
        );
    }

    moveTaskToSprint() {
        let formValue = {
            department: this.sprintData.deptName,
            currentSprintId: this.sprintData.sprintId,
            toSprintId: this.sprintForm.value['moveTo']
        }
        this.spinner.show();
        this.progressPathService.moveTaskToSprint(formValue).subscribe(
            () => {
                this.spinner.hide();
            },
            (error) => {
                this.spinner.hide();
                if (error.status === 400) {
                    this.error = error['error'].message;
                } else if (error.status === 406) {
                    this.error = error['error'].message;
                } else {
                    this.error = 'Error while finishing sprint';
                }
            }
        );
    }
}
