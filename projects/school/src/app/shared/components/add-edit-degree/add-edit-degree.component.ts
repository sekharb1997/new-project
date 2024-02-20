import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { DefaultDateOption, MessageService } from "projects/common/src/public-api";
import { Classroom, Course, Degree, Department } from "models";
import { SchoolService } from "../../../core/service";
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-degree.component.html",
})
export class AddEditDegreeComponent implements OnInit {
    degreeData: Degree;
    // degreeDataList: any[] = [
    //     {
    //         id: "1",
    //         name: "1 Year",
    //     },
    //     {
    //         id: "4",
    //         name: "4 Year",
    //     },
    // ];
    degreeForm: FormGroup;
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
        private messageService: MessageService,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        this.isEdit = this.degreeData.degreeId ? true : false;
        if (this.isEdit) {
            this.setFormData();
        }
    }

    get isActive() {
        return this.degreeForm.get("isActive").value;
    }

    private createForm() {
        this.degreeForm = this.formBuilder.group({
            degreeName: [null, [Validators.required]],
            // degreeYear: [],
            isActive: [true],
        });
    }

    private setFormData() {
        const degreeData: any = { ...this.degreeData };
        degreeData.isActive = degreeData.isActive === "Y";
        this.degreeForm.patchValue(degreeData);
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        if (this.degreeForm.invalid) {
            return;
        }

        const formValue: any = new Degree(this.degreeForm.value);
        const data: any = this.degreeData;
        data.isActive = formValue.isActive ? "Y" : "N";
        data.degreeName = formValue.degreeName;
        // data.degreeYear = formValue.degreeYear;
        this.spinner.show();
        const classroomCall = this.isEdit ? this.schoolService.updateDegrees(data) : this.schoolService.addDegrees(data);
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
