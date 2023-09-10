import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { NgxSpinnerService } from 'ngx-spinner';
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { DateUtility } from "projects/common/src/lib";
import * as moment from 'moment';
import { ProgressPathService } from "../../../core/service/progress-path.service";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit.component.html",
    styleUrls: ["add-edit.component.scss"],
})
export class AddEditSprintComponent implements OnInit {
    sprintData: any;
    department: any;
    onClose: Subject<boolean> = new Subject();
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true
    };
    statusList: any = ['Not Started', 'In Progress', 'Completed', 'Future'];
    sprintForm: FormGroup;
    isFormSubmitted: boolean;
    isEdit: boolean;
    error: string;

    constructor(
        private progressPathService: ProgressPathService,
        private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.isEdit = this.sprintData && this.sprintData.sprintId ? true : false;
        this.sprintForm.get('deptName').setValue(this.department);
        if (this.isEdit) {
            this.setFormData();
        }
    }

    private createForm() {
        this.sprintForm = this.formBuilder.group({
            sprintId: [null],
            sprintName: ['', Validators.required],
            deptName: [this.department, Validators.required],
            startDate: [new Date(), [Validators.required]],
            endDate: [new Date(), [Validators.required]],
            retrospectPoints: ['', [Validators.required]],
            goals: ['', [Validators.required]],
            achievements: ['', [Validators.required]],
            status: ['Not Started', Validators.required],
            recordStatus: ['CURRENT', Validators.required]
        });
    }

    private setFormData() {
        const sprintData: any = { ...this.sprintData };
        const data = {
            sprintId: sprintData.sprintId,
            sprintName: sprintData.sprintName,
            deptName: this.department,
            startDate: sprintData.startDate ? DateUtility.stringToDate(sprintData.startDate) : '',
            endDate: sprintData.endDate ? DateUtility.stringToDate(sprintData.endDate) : '',
            retrospectPoints: sprintData.retrospectPoints,
            goals: sprintData.goals,
            achievements: sprintData.achievements,
            status: sprintData.status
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

    save(modal: any) {
        this.isFormSubmitted = true;
        if (this.sprintForm.invalid) {
            return;
        }
        const formValue = this.sprintForm.value;
        if (formValue.startDate == null) {
            this.toastr.error('Please select start date');
            return;
        }

        if (formValue.endDate == null) {
            this.toastr.error('Please select end date');
            return;
        }

        if (formValue.startDate != null && formValue.endDate != null) {
            if (formValue.startDate > formValue.endDate) {
                this.toastr.error('Start Date should be less than End Date');
                return;
            }
        }
        formValue['startDate'] = moment(formValue.startDate).format('YYYY-MM-DD');
        formValue['endDate'] = moment(formValue.endDate).format('YYYY-MM-DD');
        this.spinner.show();
        const bankRequestCall = this.isEdit
            ? this.progressPathService.updateSprint(formValue)
            : this.progressPathService.addSprint(formValue);
        bankRequestCall.subscribe(
            () => {
                this.spinner.hide();
                modal.fire();
            },
            (error) => {
                this.spinner.hide();
                if (error.status === 400) {
                    this.error = error['error'].message;
                } else if (error.status === 406) {
                    this.error = error['error'].message;
                } else {
                    this.error = 'Error while creating sprint';
                }
            }
        );
    }
}
