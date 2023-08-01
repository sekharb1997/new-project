import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { DateUtility, DefaultDateOption } from "projects/common/src/public-api";
import { StudentDropInfo } from 'models';
import { StudentService } from '@student-core';

@Component({
    templateUrl: "./drop-student-box.component.html",
    styleUrls: ["drop-student-box.component.scss"],
})
export class DropStudentBoxComponent implements OnInit {
    student: StudentDropInfo;
    studentProfileId: number;
    onClose: Subject<boolean> = new Subject();
    dropStudentForm: FormGroup;
    isFormSubmitted: boolean;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };

    error: string;
    isEdit: boolean;

    constructor(
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private studentService: StudentService
    ) {
        this.createForm();
    }

    ngOnInit() {
    }

    private createForm() {
        this.dropStudentForm = this.formBuilder.group({
            dropOutDate: [new Date(), [Validators.required]],
            dropOutReason: ["", [Validators.required]]
        });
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
        if (this.dropStudentForm.invalid) {
            return;
        }
        const formValue = this.dropStudentForm.value;
        const dropRequestData: StudentDropInfo = Object.assign(formValue, {
            studentProfileId: this.studentProfileId,
            dropOutDate: DateUtility.dateToString(formValue.dropOutDate)
        });
        this.studentService.drop(dropRequestData).subscribe(x => {
            modal.fire();
        }, err => {
            modal.fire();
        });
    }
}
