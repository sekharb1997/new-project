import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { NgxSpinnerService } from 'ngx-spinner';
import { BankAccountService } from "projects/finance/src/app/core/service/bank-account.service";
import { DateUtility, UploadService } from "projects/common/src/lib";
import * as moment from 'moment';
import { PersonalizedProductsService } from "projects/personalized-products/src/app/core";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit.component.html",
    styleUrls: ["add-edit.component.scss"],
})
export class AddEditDefaultTemplateSetupComponent implements OnInit {
    templateSetupForm: FormGroup;
    onClose: Subject<boolean> = new Subject();
    currentTab = 'details';
    prevTab = 'upload';
    profileTypes = ['Student', 'Employee'];
    profileType = 'Student';
    isFormSubmitted: boolean;
    isEdit: boolean;
    error: string;
    preview: any;
    previewImage: any;
    template: any;
    templateImage: any;
    templateData: any;

    constructor(
        private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder,
        private toastr: ToastrService,
        private spinner: NgxSpinnerService,
        private uploadService: UploadService,
        private productService: PersonalizedProductsService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.isEdit = this.templateData && this.templateData.templateId ? true : false;
        if (this.isEdit) {
            this.setFormData();
        }
    }

    onProfileTypeChanged() {
        if (this.templateSetupForm.value['profileType'] == 'Employee') {
          this.profileType = 'Employee';
          this.templateSetupForm.value['productType'] = 'IdCard';
        } else if (this.templateSetupForm.value['profileType'] == 'Student') {
          this.profileType = 'Student';
        }
      }

    private createForm() {
        this.templateSetupForm = this.formBuilder.group({
            templateId: [],
            profileType: [this.templateData && this.templateData?.profileType ? this.templateData?.profileType : 'Student', Validators.required],
            productType: ['', [Validators.required]],
            templateName: ['', [Validators.required]],
            displayName: ['', [Validators.required]],
            recordsPerPage: [null, [Validators.required]],
        });
    }

    private setFormData() {
        const tempData: any = { ...this.templateData };
        const data = {
            templateId: tempData.templateId,
            profileType: tempData.profileType,
            productType: tempData.productType,
            templateName: tempData.templateName,
            displayName: tempData.displayName,
            recordsPerPage: tempData.recordsPerPage
        };
        this.templateSetupForm.patchValue(data);
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    onStep1Next() {
        this.currentTab = 'details';
        this.prevTab = 'upload';
    }

    add() {
        this.isFormSubmitted = true;
        if (this.templateSetupForm.invalid) {
            return;
        }
        const formValue = this.templateSetupForm.value;
        if (formValue['templateId']) {
            this.spinner.show();
            this.productService.updateDefaultPersonalizedProductTemplate(formValue).subscribe(
                (res) => {
                    this.spinner.hide();
                    formValue['templateId'] = res['templateId'];
                    this.toastr.success('Template Updated Successfully', 'Success');
                    this.saveClose();
                    // this.currentTab = 'upload';
                    // this.prevTab = 'details';
                    // this.error = '';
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
        } else {
            this.spinner.show();
            this.productService.addDefaultPersonalizedProductTemplate(formValue).subscribe(
                (res) => {
                    this.spinner.hide();
                    formValue['templateId'] = res['templateId'];
                    this.currentTab = 'upload';
                    this.prevTab = 'details';
                    this.error = '';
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

    uploadedFile(file: File, title: any) {
        if (title === 'preview') {
            this.preview = title;
            this.previewImage = file[0];
        } else if (title === 'template') {
            this.template = title;
            this.templateImage = file[0];
        }
    }

    submit() {
        if (this.preview) {
            console.log('submit preview ')
            if (this.previewImage) {
                this.uploadService.uploadDocument('PersonalizedProducts', 'Templates/' + this.templateSetupForm.value.productType + '/Templates/Previews/' + this.templateSetupForm.value.templateName, '', this.previewImage).subscribe(() => {

                })
            }
        }
        if (this.template) {
            if (this.templateImage) {
                this.uploadService.uploadDocument('PersonalizedProducts', 'Templates/' + this.templateSetupForm.value.productType + '/Templates/' + this.templateSetupForm.value.templateName, '', this.templateImage).subscribe(() => {

                })
            }
        }
        setTimeout(() => {
            this.toastr.success('Template Saved Successfully', 'Success');
            this.saveClose();
        }, 800);
    }
}
