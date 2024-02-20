import { Component, OnInit } from "@angular/core";
import { Student, StudentContact } from 'models';
import { StudentService, Images } from '@student-core';
import { ActivatedRoute } from '@angular/router';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { RoleService, UploadService, ValidationService } from "projects/common/src/lib";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./contact-details.component.html",
    styleUrls: ["contact-details.component.scss"],
})
export class ContactDetailsComponent implements OnInit {
    studentData: StudentContact;
    studentId: number;
    isEditMode: boolean = false;
    isAdd: boolean = false;
    isFormSubmitted: boolean;
    image: string;
    defaultImage: string = Images.user;
    uploadedPrimaryImage: File;
    uploadedImage: File;
    contactForm: FormGroup;
    imagePrimary: string;
    imageSecondary: string;
    imageTypePrimary: string;
    imageType: string;

    constructor(
        private studentService: StudentService,
        private activatedRoute: ActivatedRoute,
        private formBuilder: FormBuilder,
        private spinner: NgxSpinnerService,
        private roleService: RoleService,
        private uploadService: UploadService,
        private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        this.getRouteParams();
    }

    private createForm() {
        this.contactForm = this.formBuilder.group({
            studentProfileId: [this.studentId],
            namePrimary: ['', [Validators.required]],
            mobilePrimary: ['', [Validators.required, ValidationService.phoneNoValidator]],
            emailPrimary: [''],
            relationshipPrimary: [''],
            aadharPrimary: [''],
            occupationPrimary: [''],
            nameSecondary: [''],
            mobileSecondary: ['', [ValidationService.phoneNoValidator]],
            emailSecondary: [''],
            relationshipSecondary: [''],
            aadharSecondary: [''],
            occupationSecondary: [''],
            address: this.formBuilder.group({
                addressLine1: [''],
                addressLine2: [''],
                city: [''],
                state: [''],
                district: [''],
                postalcode: [''],
                country: ['']
            })
        });
    }

    private getRouteParams() {

        const student: Student = this.activatedRoute.parent.snapshot.data.studentData;
        this.studentId = student.studentProfileId;
        this.isEditMode = false;
        this.getStudentContactData();

    }

    private setFormData() {
        this.contactForm.patchValue(this.studentData);
    }

    add() {
        this.contactForm.reset();
        this.isEditMode = true
    }

    private getStudentContactData() {
        this.spinner.show();
        this.studentService.getContactById(this.studentId).subscribe(result => {
            this.spinner.hide();
            if (result != null) {
                this.isAdd = false;
                this.studentData = result;
                this.setFormData();
                this.getPrimaryImage();
                this.getSecondaryImage();
                // this.imagePrimary = this.studentData.photoPrimary ? this.studentData.photoPrimary : this.defaultImage;
                // this.imageSecondary = this.studentData.photoSecondary ? this.studentData.photoSecondary : this.defaultImage;
            } else {
                this.isAdd = true;
                this.imagePrimary = this.defaultImage;
                this.imageSecondary = this.defaultImage;
            }
        }, err => {
            this.spinner.hide();
            if (err) {
                this.spinner.hide();
                if (err.status == 406) {
                    this.studentData = null;
                    this.isAdd = true;
                    this.imagePrimary = this.defaultImage;
                    this.imageSecondary = this.defaultImage;
                }
            }
        })
    }

    cancel() {
        this.isEditMode = false;
    }

    getPrimaryImage() {
        const params = {
            module: 'Students',
            fileName: this.studentId + '_Primary',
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
            module: 'Students',
            fileName: this.studentId + '_Secondary',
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
            this.uploadService.uploadDocument('Students', this.studentId, this.imageType, this.uploadedImage).subscribe(() => {
                // this.getRouteParams();
            })
        } else {
            this.cancel();
        }
    }

    private update(student: Student) {
        student.studentProfileId = this.studentId;
        if(student.emailPrimary == null || student.emailPrimary == '') {
            student['primaryParentEmailsList'] = [];
        }
        this.studentService.updateContact(student.studentProfileId, student).subscribe(x => {
            this.getRouteParams();
            // this.upload();
            this.spinner.hide();
        })
    }

    private create(student: Student) {
        student.studentProfileId = this.studentId;
        this.studentService.addContact(student).subscribe(x => {
            this.getRouteParams();
            // this.upload();
            this.spinner.hide();
        })
    }

    save() {
        this.isFormSubmitted = true;
        if (this.contactForm.invalid) {
            return;
        }
        this.spinner.show();
        const formData = this.contactForm.value;
        const student: Student = Object.assign(this.studentData || {}, formData);
        if (this.isEditMode && !this.isAdd) {
            this.update(student);
        } else {
            this.create(student);
        }
    }

    delete(){
        this.spinner.show();
        this.studentService.deleteContact(this.studentId).subscribe(
            (deleteRes) => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
                this.getStudentContactData();
            },
            () => (this.spinner.hide())
        );
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
