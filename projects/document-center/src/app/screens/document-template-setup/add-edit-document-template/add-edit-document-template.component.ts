import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DocumentTemplateSetup } from 'models';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subject } from 'rxjs';
import { DocumentTemplateSetupService } from '../../../core/service/document-template-setup.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-edit-document-template',
  templateUrl: './add-edit-document-template.component.html',
  styleUrls: ['./add-edit-document-template.component.scss']
})
export class AddEditDocumentTemplateComponent implements OnInit {

  template: DocumentTemplateSetup;
  onClose: Subject<boolean> = new Subject();
  templateForm: FormGroup;
  isFormSubmitted = false;

  constructor(
    private bsModalRef: BsModalRef,
    private documentTemplateSetupService: DocumentTemplateSetupService,
    private formBuilder: FormBuilder,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) {
    this.createForm();
  }

  ngOnInit() {
    this.setFormData();
  }

  private createForm() {
    this.templateForm = this.formBuilder.group({
      id: [null, [Validators.required]],
      templateName: ['', [Validators.required]],
      headerLine1: ['', [Validators.required]],
      headerLine2: [''],
      headerLine3: [''],
      category: ['', [Validators.required]]
    });
  }

  private setFormData() {
    const template: any = { ...this.template };
    const data = {
      id: template.id,
      templateName: template.templateName,
      headerLine1: template.headerLine1,
      headerLine2: template.headerLine2,
      headerLine3: template.headerLine3,
      category: template.category
    };
    this.templateForm.patchValue(data);
  }

  saveClose() {
    this.onClose.next(true);
    this.bsModalRef.hide();
  }

  close() {
    this.bsModalRef.hide();
  }

  updateTemplate() {
    this.isFormSubmitted = true;
    if (this.templateForm?.invalid) {
      return;
    }
    this.spinner.show();
    const payload = { ...this.templateForm.value, displayName: this.template.displayName };
    this.documentTemplateSetupService.updateDocumentTemplate(payload).subscribe((data) => {
      this.spinner.hide();
      this.toastr.success('Request has been submitted successfully.','Success');
    }, err => {
      this.spinner.hide();
    });
  }

}
