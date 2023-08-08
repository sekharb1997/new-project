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
export class AddEditDefaultDesignSetupComponent implements OnInit {
    templateSetupForm: FormGroup;
    onClose: Subject<boolean> = new Subject();
    currentTab = 'details';
    prevTab = 'upload';
    templates: any = [];
    profileTypes = ['Student', 'Employee'];
    profileType = 'Student';
    isFormSubmitted: boolean;
    isEdit: boolean;
    error: string;
    preview: any;
    previewImage: any;
    front: any;
    frontImage: any;
    back: any;
    backImage: any;
    designData: any;

    constructor(
        private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService,
        private uploadService: UploadService,
        private productService: PersonalizedProductsService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.isEdit = this.designData && this.designData.designId ? true : false;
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
            designId: [],
            profileType: [this.designData && this.designData?.profileType ? this.designData?.profileType : 'Student', Validators.required],
            productType: ['', [Validators.required]],
            templateName: ['', [Validators.required]],
            displayName: ['', [Validators.required]],
            designCode: ['', [Validators.required]],
        });
    }

    private setFormData() {
        const tempData: any = { ...this.designData };
        this.getTemplates(tempData.productType, tempData.profileType,);
        const data = {
            designId: tempData.designId,
            profileType: tempData.profileType,
            productType: tempData.productType,
            templateName: tempData.templateName,
            displayName: tempData.displayName,
            designCode: tempData.designCode
        };
        this.templateSetupForm.patchValue(data);
    }

    getTemplates(productType, profileType) {
        this.productService.getTemplates(productType, profileType).subscribe(
            (res) => {
                this.spinner.hide();
                this.templates = res;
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
        if (formValue['designId']) {
            this.spinner.show();
            this.productService.updateDefaultPersonalizedProductDesign(formValue).subscribe(
                (res) => {
                    this.spinner.hide();
                    formValue['designId'] = res['designId'];
                    this.toastr.success('Design Updated Successfully', 'Success');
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
            this.productService.addDefaultPersonalizedProductDesign(formValue).subscribe(
                (res) => {
                    this.spinner.hide();
                    formValue['designId'] = res['designId'];
                    this.currentTab = 'upload';
                    this.prevTab = 'details';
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
        } else if (title === 'front') {
            this.front = title;
            this.frontImage = file[0];
        } else if (title === 'back') {
            this.back = title;
            this.backImage = file[0];
        }
    }

    submit() {
        if (this.preview) {
            if (this.previewImage) {
                this.uploadService.uploadDocument('PersonalizedProducts', 'Templates/' + this.templateSetupForm.value.productType + '/Designs/Previews/' + this.templateSetupForm.value.designCode, '', this.previewImage).subscribe(() => {

                });
            }
        }
        if (this.front) {
            if (this.frontImage) {
                this.uploadService.uploadDocument('PersonalizedProducts', 'Templates/' + this.templateSetupForm.value.productType + '/Designs/' + this.templateSetupForm.value.designCode + '/front.' + this.frontImage.type, '', this.frontImage).subscribe(() => {

                });
            }
        }
        if (this.back) {
            if (this.backImage) {
                this.uploadService.uploadDocument('PersonalizedProducts', 'Templates/' + this.templateSetupForm.value.productType + '/Designs/' + this.templateSetupForm.value.designCode + '/back.' + this.backImage.type, '', this.backImage).subscribe(() => {

                });
            }
        }
        setTimeout(() => {
            this.toastr.success('Design Saved Successfully', 'Success');
            this.saveClose();
        }, 1000);
    }
}
