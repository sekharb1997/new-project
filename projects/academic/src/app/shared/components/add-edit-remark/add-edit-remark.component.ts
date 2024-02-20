import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { RemarksService } from "../../../core/service";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-remark.component.html",
})
export class AddEditRemarkComponent implements OnInit {
    teacherRemarkData: any;
    remarkForm: FormGroup;
    onClose: Subject<boolean> = new Subject();
    isFormSubmitted: boolean;
    error: string;
    isEdit: boolean;

    constructor(private formBuilder: FormBuilder, private bsModalRef: BsModalRef, 
        private remarksService: RemarksService,
        private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        this.isFormSubmitted = false;
        this.isEdit = this.teacherRemarkData && this.teacherRemarkData.id ? true : false;
        if (this.isEdit) {
            this.setFormData();
        }
    }

    get isActive() {
        return this.remarkForm.get("isActive").value;
    }

    private createForm() {
        this.remarkForm = this.formBuilder.group({
            teacherRemarks: [null, [Validators.required]],
            isActive: [true],
        });
    }

    private setFormData() {
        const remarkData: any = { ...this.teacherRemarkData };
        remarkData.isActive = remarkData.isActive == "Y" ? true : false;
        this.remarkForm.patchValue(remarkData);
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
        if (this.remarkForm.invalid) {
            return;
        }

        const formValue: any = { ...this.remarkForm.value };
        const data: any = { ...this.teacherRemarkData };
        data.isActive = formValue.isActive ? "Y" : "N";
        data.teacherRemarks = formValue.teacherRemarks;
        const apiCall = this.isEdit ? this.remarksService.updateTeacherRemarkSetup(data) : this.remarksService.addTeacherRemarkSetup(data);
        apiCall.subscribe(
            () => {
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                if (error.status === 400) {
                    this.error = error.message;
                }
            }
        );
    }
}
