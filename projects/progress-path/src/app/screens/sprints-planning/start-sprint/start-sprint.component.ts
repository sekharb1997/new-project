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
import { AngularEditorConfig } from "@kolkov/angular-editor";

@Component({
    selector: 'app-start-sprint',
    templateUrl: "./start-sprint.component.html",
    styleUrls: ["start-sprint.component.scss"],
})
export class StartSprintComponent implements OnInit {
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
    sprintForm: FormGroup;
    isFormSubmitted: boolean;
    error: string;

    config: AngularEditorConfig = {
        editable: true,
        spellcheck: true,
        height: '10rem',
        minHeight: '5rem',
        placeholder: 'Enter text here...',
        translate: 'no',
        defaultParagraphSeparator: 'p',
        defaultFontName: 'Arial',
        toolbarHiddenButtons: [
            ['bold', 'insertImage', 'insertVideo']
        ],
        customClasses: [
            {
                name: "titleText",
                class: "titleText",
                tag: "h1",
            }
        ]
    };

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
        console.log(this.sprintData);
        if (this.sprintData) {
            this.setFormData();
        }
    }

    private createForm() {
        this.sprintForm = this.formBuilder.group({
            startDate: [new Date(), [Validators.required]],
            endDate: [new Date(), [Validators.required]],
            goals: ['', [Validators.required]],
        });
    }

    private setFormData() {
        const sprintData: any = { ...this.sprintData };
        const data = {
            startDate: sprintData.sprintStartDate ? DateUtility.stringToDate(sprintData.sprintStartDate) : '',
            endDate: sprintData.sprintEndDate ? DateUtility.stringToDate(sprintData.sprintEndDate) : '',
            goals: sprintData.goals,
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
        const formValue = {};
        if (this.sprintForm.value['startDate'] == null) {
            this.toastr.error('Please select start date');
            return;
        }

        if (this.sprintForm.value['endDate'] == null) {
            this.toastr.error('Please select end date');
            return;
        }

        if (this.sprintForm.value['startDate'] != null && this.sprintForm.value['endDate'] != null) {
            if (this.sprintForm.value['startDate'] > this.sprintForm.value['endDate']) {
                this.toastr.error('Start Date should be less than End Date');
                return;
            }
        }
        formValue['sprintId'] = this.sprintData?.sprintId;
        formValue['sprintName'] = this.sprintData?.sprintName;
        formValue['deptName'] = this.department;
        formValue['startDate'] = moment(this.sprintForm.value['startDate']).format('YYYY-MM-DD');
        formValue['endDate'] = moment(this.sprintForm.value['endDate']).format('YYYY-MM-DD');
        formValue['goals'] = this.sprintForm.value['goals'];
        formValue['status'] = this.sprintData?.sprintStatus;

        console.log(formValue);
        this.spinner.show();
        this.progressPathService.startSprint(formValue).subscribe(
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
                    this.error = 'Error while starting sprint';
                }
            }
        );
    }
}
