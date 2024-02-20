import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { AcademicYear, AcademicYearStatus, SchoolSubject } from "models";
import { AcademicService } from "@academic-core";
import { CommonConstant } from "@student-core";
import { BsDatepickerConfig, DatepickerDateCustomClasses } from "ngx-bootstrap/datepicker";
import { DefaultDateOption, MessageService } from "projects/common/src/lib";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./academic-year-add-edit-popup.component.html",
    styleUrls: ["academic-year-add-edit-popup.component.scss"],
})
export class AddEditAcademicYearSetupComponent implements OnInit {

    academicYearSetup: any = {};
    onClose: Subject<boolean> = new Subject();
    frmacademicYearSetup: FormGroup;
    isFormSubmitted: boolean;

    error: string;
    isEditMode: boolean;
    academicYear: any;
    startDate: any;
    endDate: any
    recordStatus: any = '';
    academicYearId: any;

    dateCustomClasses: DatepickerDateCustomClasses[];
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption
    };

    constructor(
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private AcademicService: AcademicService,
        private toastr: ToastrService
    ) {
    }

    ngOnInit() {

        //console.log(this);
        this.createForm();

        const now = new Date();
        this.dateCustomClasses = [
            { date: null, classes: ['today-date'] },
        ];

        if (this.isEditMode) {
            this.setFormData();
        }
    }

    private createForm() {
        this.frmacademicYearSetup = this.formBuilder.group({
            academicYear: [this.academicYear, [Validators.required]],
            startDate: [null, [Validators.required]],
            endDate: [null, [Validators.required]],
            recordStatus: [this.recordStatus, [Validators.required]],
        });
    }


    private setFormData() {
        const academicYearSetup: any = { ...this.academicYearSetup };
        academicYearSetup.startDate = new Date(this.startDate);
        academicYearSetup.endDate = new Date(this.endDate);
        this.frmacademicYearSetup.patchValue(academicYearSetup);
        this.frmacademicYearSetup.get('recordStatus').disable();
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.close();
    }

    save() {
        this.isFormSubmitted = true;
        if (this.frmacademicYearSetup.invalid) {
            return;
        }
        const formValue = this.frmacademicYearSetup.value;
        formValue.recordStatus = formValue.recordStatus ? formValue.recordStatus : this.recordStatus;

        const academicYearSetup: AcademicYear = Object.assign(this.academicYearSetup, formValue, {
            academicYearId: this.academicYearId,
        });
        console.log(academicYearSetup);
        const feedbackRequestCall = this.isEditMode
            ? this.AcademicService.update(null, academicYearSetup)
            : this.AcademicService.add(academicYearSetup);
        feedbackRequestCall.subscribe(() => {
            
            this.toastr.success(`Request has been ${this.isEditMode ? 'edited' : 'added'} successfully`, 'Success');
        }, (error) => {
            if (error.status === 400) {
                this.error = error.message;
            } else if (error.status === 406) {
                this.toastr.error(error?.error?.message, 'Error');
            }
        });
    }
}
