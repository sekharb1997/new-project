import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { PurchaseData } from 'models';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { DocuementsService } from "../../../../core/service";

@Component({
    templateUrl: './template-variable.component.html',
    styleUrls: ['template-variable.component.scss']
})
export class TemplateVariableComponent implements OnInit {
    documentForm: FormGroup;
    isFormSubmitted: boolean;
    documentData: any;
    onClose: Subject<boolean> = new Subject();
    isEdit: boolean;
    error: string;
    studentProfileId: number;
    category: any;
    variables: any = [];

    constructor(private documentService: DocuementsService, private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef, private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        this.studentProfileId = this.documentData.studentProfileId;
        this.category = this.documentData.category;
        this.variables = this.documentData.response;
        this.setFormData();
    }

    private createForm() {
        this.documentForm = this.formBuilder.group({});
    }

    private setFormData() {
        if (this.variables && this.variables.length > 0) {
            for (const item of this.variables) {
                this.documentForm.addControl(item['variableName'], new FormControl(''));
            }
        }
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose(url) {
        this.onClose.next(url);
        this.bsModalRef.hide();
    }

    save() {
        this.isFormSubmitted = true;
        if (this.documentForm.invalid) {
            return;
        }

        this.documentService.getStudentDocuments(this.studentProfileId, this.category, this.documentForm.value).subscribe(res => {
            this.bsModalRef.hide();
            if (res && res['url']) {
                this.toastr.success('Document generated successfully', 'Success');
                this.saveClose(res['url']);
            }
        }, (err) => {
            this.toastr.error(err.error.message);
        });
    }
}
