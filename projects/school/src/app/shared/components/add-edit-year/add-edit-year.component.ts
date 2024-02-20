import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { DefaultDateOption } from "projects/common/src/public-api";
import { Year } from "models";
import { SchoolService } from "../../../core/service";
import { AcademicService } from "@academic-core";
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-year.component.html",
})
export class AddEditYearComponent implements OnInit {
    yearData: Year;
    yearForm: FormGroup;
    onClose: Subject<boolean> = new Subject();
    isFormSubmitted: boolean;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };

    error: string;
    isEdit: boolean;

    constructor(private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private schoolService: SchoolService,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        this.isEdit = this.yearData.courseId ? true : false;
        if (this.isEdit) {
            this.setFormData();
        } else {
            this.yearForm.patchValue(this.yearData);
        }
    }

    private createForm() {
        this.yearForm = this.formBuilder.group({
            courseId: [null],
            courseName: [null, [Validators.required]],
            displayOrder: [null],
            deptId: [null],
            degreeId: [null],
            degreeName: [null],
            deptName: [null],
            isActive: [true],
            defaultCourseSetupId: [null],
            classroomsList: [null]
        });
    }

    private setFormData() {
        const yearData: any = { ...this.yearData };
        yearData.isActive = yearData.isActive == 'Y' ? true : false;
        this.yearForm.patchValue(yearData);
    }

    get isActive() {
        return this.yearForm.get("isActive").value;
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        console.log(this.yearForm);
        if (this.yearForm.invalid) {
            return;
        }

        const formValue: any = this.yearForm.value;
        // let data: any = this.yearData;
        // data.yearName = formValue.yearName;
        // data.deptId = formValue.deptId
        formValue.isActive = formValue.isActive ? "Y" : "N";
        this.spinner.show();
        const classroomCall = this.isEdit ? this.schoolService.updateYear(null, this.yearForm.value) : this.schoolService.addYear(this.yearForm.value);
        classroomCall.subscribe(
            () => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                this.spinner.hide();
                if (error.status === 400) {
                    this.error = error?.error?.message;
                }
            }
        );
    }
}
