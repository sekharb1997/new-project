import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { DefaultDateOption, MessageService } from "projects/common/src/public-api";
import { Department } from "models";
import { SchoolService } from "../../../core/service";
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-department.component.html",
})
export class AddEditDepartmentComponent implements OnInit {
    departmentData: Department;
    departmentForm: FormGroup;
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
        this.isEdit = this.departmentData.deptId ? true : false;
        if (this.isEdit) {
            this.setFormData();
        } else {
            this.departmentForm.patchValue({ ...this.departmentData });
        }
    }

    private createForm() {
        this.departmentForm = this.formBuilder.group({
            deptId: [null],
            departmentName: [null, [Validators.required]],
            isActive: [true],
            degreeId: [null]
        });
    }

    private setFormData() {
        const departmentData: any = { ...this.departmentData };
        this.departmentForm.patchValue(departmentData);
    }

    get isActive() {
        return this.departmentForm.get("isActive").value;
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        if (this.departmentForm.invalid) {
            return;
        }

        const formValue: any = new Department(this.departmentForm.value);
        let data: any = this.departmentData;
        data.departmentName = formValue.departmentName;
        data.deptId = formValue.deptId
        data.isActive = formValue.isActive ? "Y" : "N";
        data.degreeId = formValue.degreeId;
        this.spinner.show();
        const classroomCall = this.isEdit ? this.schoolService.udpateDepartment(data) : this.schoolService.addDepartment(data);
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
