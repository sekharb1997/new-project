import { Component, OnInit } from "@angular/core";
import { SchoolService } from "@school-core";
import { FormGroup, FormBuilder } from "@angular/forms";
import { CommonConstant, Prefixs, BloodGroups, DefaultDateOption, LookupService } from "projects/common/src/public-api";
import { School, LookupCategory } from "models";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { RoleService, UploadService, ValidationService } from "projects/common/src/lib"; 
import { Images } from "@school-core";

@Component({
    templateUrl: "./profile.component.html",
    styleUrls: ["profile.component.scss"],
})
export class SchoolProfileComponent implements OnInit {
    schoolData: School;
    schoolForm: FormGroup;
    isFormSubmitted: boolean;
    academicYearData: string[];
    bloodGroupData: string[] = BloodGroups;
    instituteData: any[] = [
        { id: "School", value: "School" },
        { id: "College", value: "College" },
    ];
    lookupCategory: any = LookupCategory;
    image: string;
    uploadedImage: File;

    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };

    isEdit: boolean = false;
    isEditButton: boolean = true;

    constructor(
        private formBuilder: FormBuilder, 
        private schoolService: SchoolService, 
        private lookupService: LookupService,
        private roleService: RoleService,
        private uploadService: UploadService) {
        this.createForm();
    }

    ngOnInit() {
        this.getAcademicData();
        this.getSchoolData();
    }

    private createForm() {
        this.schoolForm = this.formBuilder.group({
            instituteType: [{ value: null, disabled: true }],
            schoolCd: [""],
            schoolName: [null],
            educationBoard: [null],
            emailAddress1: [""],
            emailAddress2: [""],
            phoneNumber1: ["", ValidationService.phoneNoValidator],
            phoneNumber2: ["", ValidationService.phoneNoValidator],
            streetAddress: [""],
            cityNm: [""],
            district: [""],
            state: [""],
            postalCd: [""],
        });
    }

    private getAcademicData() {
        this.lookupService.getAcademicYears().subscribe(
            (result) => {
                this.academicYearData = result;
            },
            (error) => {
                this.academicYearData = [];
            }
        );
    }

    private getSchoolData() {
        this.schoolService.getSchoolprofile().subscribe((result) => {
            this.schoolData = result;
            this.getImage();
            this.setFormData();
        });
    }

    private setFormData() {
        const schoolData: any = { ...this.schoolData };
        console.log(schoolData);
        this.schoolForm.patchValue(schoolData);
        this.disableEnableFormControl();
    }

    disableEnableFormControl() {
        for (const key in this.schoolForm.controls) {
            if (Object.prototype.hasOwnProperty.call(this.schoolForm.controls, key)) {
                const element = this.schoolForm.controls[key];
                if (this.isEdit) {
                    element.enable();
                } else {
                    element.disable();
                }
            }
        }
    }

    cancel() {
        this.isEdit = false;
        this.isEditButton = true;
        this.disableEnableFormControl();
    }

    save() {
        this.isFormSubmitted = true;
        if (this.schoolForm.invalid) {
            return;
        }
        const formData = this.schoolForm.value;
        formData.schoolCd = sessionStorage.getItem(CommonConstant.orgCode);
        const data: School = Object.assign(this.schoolData || {}, formData);
        this.schoolService.updateSchoolprofile(data).subscribe((x) => {
            this.upload();
        });
    }

    getImage() {
        const params = {
            module: 'School',
            fileName: 'logo' ?? this.schoolData['schoolId'],
            // contentType: 'image/jpeg'
        }
        this.uploadService.getDocument(params).subscribe((data) => {
            if(data.status != 406) {
                this.image = data ? data.URL : Images.school;
            } else {
                this.image = Images.school;
            }
        }, err => {
            this.image = Images.school;
        });
    }

    uploadedFile(file: File) {
        this.uploadedImage = file;
    }

    private upload() {
        if (this.uploadedImage) {
            this.uploadService.uploadDocument('School', 'logo', '', this.uploadedImage).subscribe(() => {
                this.cancel();
            });
        } else {
            this.cancel();
        }

        // if (this.uploadedImage) {
        //     this.schoolService.uploadImage(this.uploadedImage).subscribe(() => {
        //         this.cancel();
        //     });
        // } else {
        //     this.cancel();
        // }
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
