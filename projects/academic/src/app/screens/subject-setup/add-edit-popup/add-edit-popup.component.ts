import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { SchoolSubject } from "models";
import { SubjectSetupService } from "@academic-core";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-popup.component.html",
    styleUrls: ["add-edit-popup.component.scss"],
})
export class AddEditSubjectSetupComponent implements OnInit {

    subjectSetup: any = {};
    onClose: Subject<boolean> = new Subject();
    frmSubjectSetup: FormGroup;
    isFormSubmitted: boolean;

    error: string;
    isEditMode: boolean;
    nextDisplayOrder: number;

    constructor(
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private subjectSetupService: SubjectSetupService,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    ngOnInit() {
        if (this.isEditMode) {
            this.setFormData();
        }
    }

    private createForm() {
        this.frmSubjectSetup = this.formBuilder.group({
            subjectName: ["", [Validators.required]],
            isOptionalSubject: ['N', [Validators.required]],
            isActive: [true],
            displayOrder: [null],
        });
    }


    private setFormData() {
        const subjectSetup: any = { ...this.subjectSetup };
        subjectSetup.isActive = subjectSetup.isActive == "Y" ? true : false;
        this.frmSubjectSetup.patchValue(subjectSetup);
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
        if (this.frmSubjectSetup.invalid) {
            return;
        }
        const formValue = this.frmSubjectSetup.value;
        const subjectSetup: SchoolSubject = Object.assign(this.subjectSetup, formValue, {
            displayOrder: this.nextDisplayOrder
        });
        subjectSetup.isActive = formValue.isActive ? "Y" : "N";
        const feedbackRequestCall = this.isEditMode
            ? this.subjectSetupService.update(null, subjectSetup)
            : this.subjectSetupService.add(subjectSetup);
        feedbackRequestCall.subscribe(() => {
            this.toastr.success('Request has been submitted successfully.','Success');
        }, (error) => {
            if (error.status === 400) {
                this.error = error.message;
            }
        });
    }

    get isActive() {
        return this.frmSubjectSetup.get("isActive").value;
    }
}
