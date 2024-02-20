import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { NgxSpinnerService } from 'ngx-spinner';
import { ReportCardSetupService } from '../../../core/service/report-card-setup.service';
import { ReportCardSetup, TemplateData } from 'projects/model/report-card';
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit.component.html",
    styleUrls: ["add-edit.component.scss"],
})
export class AddEditReportCardSetupComponent implements OnInit {
    reportCardSetupData: ReportCardSetup;
    onClose: Subject<boolean> = new Subject();

    reportCardSetupForm: FormGroup;
    isFormSubmitted: boolean;
    isEdit: boolean;
    error: string;
    templateData: TemplateData[];

    constructor(
        private reportCardSetupService: ReportCardSetupService,
        private bsModalRef: BsModalRef, private formBuilder: FormBuilder, 
        private spinner: NgxSpinnerService,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.isEdit = this.reportCardSetupData && this.reportCardSetupData.reportCardSetupId ? true : false;
        if (this.isEdit) {
            this.setFormData();
        } else {
            this.setClassRoom();
        }
        this.getTemplateName();
    }

    private createForm() {
        this.reportCardSetupForm = this.formBuilder.group({
            reportCardSetupId: '',
            examType: ['', [Validators.required]],
            templateName: ['', [Validators.required]],
            displayName: ['', [Validators.required]],
            headerLine1: ['', [Validators.required]],
            headerLine2: [null],
            headerLine3: [null],
            classroomId: [null, [Validators.required]]
        });
    }

    // get isActive() {
    //     return this.reportCardSetupForm.get("isActive").value;
    // }

    getTemplateName() {
        const formValue = this.reportCardSetupForm.value;
        const examType = formValue.examType;
        this.reportCardSetupService.getTemplate({ examType }).subscribe((result) => {
            this.templateData = result;
        });
    }

    private setFormData() {
        const {
            reportCardSetupId,
            examType,
            templateName,
            displayName,
            classroomId,
            headerLine1,
            headerLine2,
            headerLine3
        } = this.reportCardSetupData;
        const data = {
            reportCardSetupId,
            examType,
            templateName,
            displayName,
            classroomId,
            headerLine1,
            headerLine2,
            headerLine3
        };
        this.reportCardSetupForm.patchValue(data);
    }

    setClassRoom() {
        const reportCardSetupData: any = { ...this.reportCardSetupData };
        if (reportCardSetupData.classroomId) {
            reportCardSetupData.classroomId = reportCardSetupData.classroomId;
        }
        this.reportCardSetupForm.patchValue(reportCardSetupData);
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
        if (this.reportCardSetupForm.invalid) {
            return;
        }
        const formValue = this.reportCardSetupForm.value;
        // formValue['isActive'] = formValue['isActive'] ? 'Y' : 'N';
        formValue['templateName'] = formValue['templateName'] != '' ? formValue['templateName'] : '';
        this.spinner.show();
        const reportCardRequestCall = this.isEdit
            ? this.reportCardSetupService.update(null, formValue)
            : this.reportCardSetupService.add(formValue);
        reportCardRequestCall.subscribe(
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
