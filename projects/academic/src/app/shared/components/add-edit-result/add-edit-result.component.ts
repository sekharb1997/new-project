import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { ResultService } from "../../../core/service";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-result.component.html",
})
export class AddEditResultComponent implements OnInit {
    resultData: any;
    resultForm: FormGroup;
    onClose: Subject<boolean> = new Subject();

    error: string;
    isEdit: boolean;
    isFormSubmitted: boolean;

    constructor(private formBuilder: FormBuilder, private bsModalRef: BsModalRef, 
        private resultService: ResultService,
        private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        this.isFormSubmitted = false;
        this.isEdit = this.resultData && this.resultData.studentResultSetupId ? true : false;
        if (this.isEdit) {
            this.setFormData();
        }
    }

    get isActive() {
        return this.resultForm.get("isActive").value;
    }

    private createForm() {
        this.resultForm = this.formBuilder.group({
            studentResult: [null, [Validators.required]],
            isActive: [true],
        });
    }

    private setFormData() {
        const remarkData: any = { ...this.resultData };
        remarkData.isActive = remarkData.isActive ===  "Y" ? true : false;

        this.resultForm.patchValue(remarkData);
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

        if (this.resultForm.invalid) {
            return;
        }
        const formValue: any = { ...this.resultForm.value };
        const data: any = { ...this.resultData };
        data.isActive = formValue.isActive ? "Y" : "N";
        data.studentResult = formValue.studentResult;
        const apiCall = this.isEdit ? this.resultService.updateStudentResultSetup(data) : this.resultService.addStudentResultSetup(data);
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
