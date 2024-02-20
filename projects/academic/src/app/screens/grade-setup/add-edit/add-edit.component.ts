import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { NgxSpinnerService } from 'ngx-spinner';
import { GradeSetup } from 'projects/model/grade';
import { GradeSetupService } from '../../../core/service/grade-setup.service';
import { CommonConstant } from 'projects/common/src/lib';
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit.component.html",
    styleUrls: ["add-edit.component.scss"],
})
export class AddEditGradeSetupComponent implements OnInit {
    gradeSetupData: GradeSetup;
    onClose: Subject<boolean> = new Subject();
    gradeSetupForm: FormGroup;
    isFormSubmitted: boolean;
    isEdit: boolean;
    error: string;

    constructor(
        private gradeSetupService: GradeSetupService,
        private bsModalRef: BsModalRef, 
        private formBuilder: FormBuilder, 
        private spinner: NgxSpinnerService,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.isEdit = this.gradeSetupData && this.gradeSetupData.gradeSetupId ? true : false;
        if (this.isEdit) {
            this.setFormData();
        } else {
            this.setClassRoom();
        }
    }

    private createForm() {
        this.gradeSetupForm = this.formBuilder.group({
            gradeSetupId: '',
            grade: ['', [Validators.required]],
            gradePoint: ['', [Validators.required]],
            minRange: ['', [Validators.required]],
            maxRange: ['', [Validators.required]],
            passFailStatus: ['', [Validators.required]],
            classroomId: [null, [Validators.required]],
            subjectId: [null, [Validators.required]],
        });
    }

    get isActive() {
        return this.gradeSetupForm.get("isActive").value;
    }

    private setFormData() {
        const gradeSetupData: any = { ...this.gradeSetupData };
        const data = {
            gradeSetupId: gradeSetupData.gradeSetupId,
            grade: gradeSetupData.grade,
            gradePoint: gradeSetupData.gradePoint,
            minRange: gradeSetupData.minRange,
            maxRange: gradeSetupData.maxRange,
            passFailStatus: gradeSetupData.passFailStatus,
            classroomId: gradeSetupData.classroomId,
            subjectId: gradeSetupData.subjectId
        };
        this.gradeSetupForm.patchValue(data);
    }

    setClassRoom() {
        const gradeSetupData: any = { ...this.gradeSetupData };
        if (gradeSetupData.classroomId) {
            gradeSetupData.classroomId = gradeSetupData.classroomId;
        }
        this.gradeSetupForm.patchValue(gradeSetupData);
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
        if (this.gradeSetupForm.invalid) {
            return;
        }
        const formValue = this.gradeSetupForm.value;
        formValue['isActive'] = formValue['isActive'] ? 'Y' : 'N';
        formValue['schoolCd'] = sessionStorage.getItem(CommonConstant.orgCode);
        this.spinner.show();
        const gradeRequestCall = this.isEdit
            ? this.gradeSetupService.update(null, formValue)
            : this.gradeSetupService.add(formValue);
        gradeRequestCall.subscribe(
            () => {
                this.spinner.hide();
                
                this.toastr.success(`Request has been ${this.isEdit ? 'edited' : 'added'} successfully.`, 'Success');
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
}
