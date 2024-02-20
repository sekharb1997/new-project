import { Component, OnInit } from "@angular/core";
import { EnquiryContact } from 'models';
import { Images } from '@student-core';
import { ActivatedRoute } from '@angular/router';
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { RoleService, UploadService, ValidationService } from 'projects/common/src/lib';
import { AdmissionService, EnquiryContactService } from '@admission-core';
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./contact-details.component.html",
    styleUrls: ["contact-details.component.scss"],
})
export class ContactDetailsComponent implements OnInit {
    contactData: EnquiryContact;
    enquiryId: number;
    isEditMode: boolean = false;
    isAdd: boolean = false;
    isFormSubmitted: boolean;
    image: string;
    defaultImage: string = Images.user;
    uploadedImage: File;
    contactForm: FormGroup;
    imagePrimary: string;
    imageSecondary: string;
    imageType: string;
    primaryRowData: any = [];
    secondaryRowData: any = [];

    constructor(
        private enquiryContactService: EnquiryContactService,
        private uploadService: UploadService,
        private activatedRoute: ActivatedRoute,
        private formBuilder: FormBuilder,
        private toastr: ToastrService,
        private spinner: NgxSpinnerService,
        private admissionService: AdmissionService,
        private roleService: RoleService) {
        this.createForm();
    }

    ngOnInit() {
        this.getRouteParams();
        this.getEnquiryFormSetting();
    }

    private createForm() {
        this.contactForm = this.formBuilder.group({
            enquiryId: [0],
            primaryName: ['', [Validators.required]],
            primaryMobile: ['', [Validators.required, , ValidationService.phoneNoValidator]],
            primaryEmail: [''],
            primaryOccupation: [''],
            primaryRelation: [''],
            secondaryName: [''],
            secondaryMobile: ['', [ValidationService.phoneNoValidator]],
            secondaryEmail: [''],
            secondaryOccupation: [''],
            secondaryRelation: [''],
            addressLine1: [''],
            addressLine2: [''],
            city: [''],
            state: [''],
            district: [''],
            postalCd: [''],
            country: ['']
        });
    }

    private getRouteParams() {
        const contact: EnquiryContact = this.activatedRoute.parent.snapshot.data.admissionData;
        this.enquiryId = contact.enquiryId;
        this.isEditMode = false;
        this.get();
    }

    private setFormData() {
        this.contactForm.patchValue(this.contactData);
    }

    add() {
        this.contactForm.reset();
        this.isEditMode = true
    }

    private get() {
        this.spinner.show();
        this.enquiryContactService.getContactById(this.enquiryId).subscribe(result => {
            this.spinner.hide();
            if (result != null) {
                this.isAdd = false;
                this.contactData = result;
                console.log(this.contactData)
                this.setFormData();
                this.getPrimaryImage();
                this.getSecondaryImage();
            } else {
                this.isAdd = true;
                this.imagePrimary = this.defaultImage;
                this.imageSecondary = this.defaultImage;
            }
            // this.isAdd = false;
            // this.contactData = result;
            // this.setFormData();
            // this.getPrimaryImage();
            // this.getSecondaryImage();
        }, err => {
            if (err) {
                this.spinner.hide();
                if (err.status == 406) {
                    this.contactData = null;
                    this.isAdd = true;
                    this.imagePrimary = this.defaultImage;
                    this.imageSecondary = this.defaultImage;
                }
            }
        })
    }

    getEnquiryFormSetting() {
        this.primaryRowData = [];
        this.secondaryRowData = [];
        this.spinner.show();
        this.admissionService.getEnquiryFormSettings().subscribe((result) => {
            this.spinner.hide();
            if (result) {
                if (result && result.length > 0) {
                    result.forEach(item => {
                        if (item.attributeName === 'customizedField16'
                            || item.attributeName === 'customizedField17'
                            || item.attributeName === 'customizedField18'
                            || item.attributeName === 'customizedField19'
                            || item.attributeName === 'customizedField20') {

                            var numb = item.attributeName.match(/\d/g);
                            item['rowIndex'] = parseInt(numb[0]);
                            this.primaryRowData.push(item);
                            this.primaryRowData = this.primaryRowData.sort((a, b) => a.displayOrder - b.displayOrder);
                            this.contactForm.addControl(item.attributeName, new FormControl(''));
                            if (item.isRequired === 'Y') {
                                this.contactForm.get(item.attributeName).setValidators(Validators.required);
                                this.contactForm.updateValueAndValidity();
                            }
                        }
                        if (item.attributeName === 'customizedField21'
                            || item.attributeName === 'customizedField22'
                            || item.attributeName === 'customizedField23'
                            || item.attributeName === 'customizedField24'
                            || item.attributeName === 'customizedField25') {
                            var numb = item.attributeName.match(/\d/g);
                            item['rowIndex'] = parseInt(numb[0]);
                            this.secondaryRowData.push(item);
                            this.secondaryRowData = this.secondaryRowData.sort((a, b) => a.displayOrder - b.displayOrder);
                            this.contactForm.addControl(item.attributeName, new FormControl(''));
                            if (item.isRequired === 'Y') {
                                this.contactForm.get(item.attributeName).setValidators(Validators.required);
                                this.contactForm.updateValueAndValidity();
                            }
                        }
                    });
                    this.primaryRowData = this.primaryRowData.sort((a, b) => a.displayOrder > b.displayOrder);
                    this.secondaryRowData = this.secondaryRowData.sort((a, b) => a.displayOrder > b.displayOrder);
                }
            }
        }, (error) => {
            console.log(error);
            this.spinner.hide();
        });
    }

    cancel() {
        this.isEditMode = false;
    }

    getPrimaryImage() {
        const params = {
            module: 'Enquiries',
            fileName: this.enquiryId + '_Primary',
            contentType: 'image/jpeg'
        }
        this.uploadService.getDocument(params).subscribe((data) => {
            if (data.status != 406) {
                this.imagePrimary = data ? data.URL : this.defaultImage;
            } else {
                this.imagePrimary = this.defaultImage;
            }
        }, err => {
            this.imagePrimary = this.defaultImage;
        });
    }

    getSecondaryImage() {
        const params = {
            module: 'Enquiries',
            fileName: this.enquiryId + '_Secondary',
            contentType: 'image/jpeg'
        }
        this.uploadService.getDocument(params).subscribe((data) => {
            if (data.status != 406) {
                this.imageSecondary = data ? data.URL : this.defaultImage;
            } else {
                this.imageSecondary = this.defaultImage;
            }
        }, err => {
            this.imageSecondary = this.defaultImage;
        });
    }

    uploadedFile(file: File, type: string) {
        this.uploadedImage = file;
        this.imageType = type;
        this.upload();
    }

    private upload() {
        if (this.uploadedImage) {
            this.uploadService.uploadDocument('Enquiries', this.enquiryId, this.imageType, this.uploadedImage).subscribe(() => {
            })
        } else {
            this.cancel();
        }
    }

    private createOrUpdate(contact: EnquiryContact) {
        contact.enquiryId = this.enquiryId;
        this.enquiryContactService.addOrUpdateContact(contact).subscribe(x => {
            // this.upload();
            this.getRouteParams();
            this.spinner.hide();
            if (this.isAdd) {
                this.toastr.success('Contact added successfully');
            } else {
                this.toastr.success('Contact updated successfully');
            }
        })
    }

    save() {
        this.isFormSubmitted = true;
        if (this.contactForm.invalid) {
            return;
        }
        this.spinner.show();
        const formData = this.contactForm.value;
        if (formData.primaryEmail == null || formData.primaryEmail == '') {
            formData.primaryParentEmailsList = [];
        }
        const contact: EnquiryContact = Object.assign(this.contactData || {}, formData);
        this.createOrUpdate(contact);
    }

    delete() {
        this.spinner.show();
        this.enquiryContactService.deleteContact(this.enquiryId).subscribe(
            (deleteRes) => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
                this.get();
            },
            () => (this.spinner.hide())
        );
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
