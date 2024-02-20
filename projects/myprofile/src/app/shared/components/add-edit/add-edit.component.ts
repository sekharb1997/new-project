import { Component, OnInit } from "@angular/core";
import { CommonConstant } from "../../../core/constant/common.constant";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { ValidationService, Genders, Prefixs, BloodGroups, DateUtility, DefaultDateOption, UploadService } from "projects/common/src/public-api";
import { EmployeeService } from "../../../core/service/employee.service";
import { Employee, LookupCategory } from "models";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { NgxSpinnerService } from 'ngx-spinner';
import { Images } from "@student-core";
import { EmployeeDashboardService } from "../../../core";
import { ToastrService } from "ngx-toastr";
@Component({
    selector: "app-employee-dashboard-edit",
    templateUrl: "./add-edit.component.html",
    styleUrls: ["add-edit.component.scss"],
})
export class EmployeeAddEditComponent implements OnInit {
    employeeData: any;
    employeeProfileId: number;
    employeeForm: FormGroup | any;
    isFormSubmitted: boolean;
    isEditMode: boolean;
    genderData: string[] = Genders;
    prefixData: string[] = Prefixs;
    bloodGroupData: string[] = BloodGroups;
    lookupCategory: any = LookupCategory;
    image: string;
    uploadedImage: File;

    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private formBuilder: FormBuilder,
        private employeeService: EmployeeService,
        private spinner: NgxSpinnerService,
        private uploadService: UploadService,
        private _store: EmployeeDashboardService,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this._store.employeeData.subscribe(profile => {
            this.employeeProfileId = profile.employeeProfileId;
            this.isEditMode = true;
            this.getMemberData();
            this.getImage();
            if (!this.employeeProfileId) {
                this.image = Images.user;
            }
        })
    }

    private createForm() {
        this.employeeForm = this.formBuilder.group({
            firstName: ["", [Validators.required]],
            lastName: ["", [Validators.required]],
            employeeId: ["", [Validators.required]],
            email: [""],
            phonePrimary: ["", [Validators.required, ValidationService.phoneNoValidator]],
            gender: ["", [Validators.required]],
            imageUrl: [""],
            department: [null, [Validators.required]],
            designation: [null, [Validators.required]],
            aadharNbr: [""],
            bloodGroup: [null],
            dateOfBirth: ["", [Validators.required]],
            dateOfJoining: [""],
            qualification: [null],
            caste: [""],
            experienceSummary: [""],
            address: this.formBuilder.group({
                addressLine1: [""],
                addressLine2: [""],
                city: [""],
                district: [""],
                state: [""],
                postalcode: ["", [ValidationService.zipcodeValidator]],
                country: [""],
            }),
            isActive: ["Y"],
        });
    }

    private getMemberData = () => {
        this.spinner.show();
        this.employeeService.get({ employeeProfileId: this.employeeProfileId }).subscribe((result) => {
            this.employeeData = result;
            this.setFormData();
            this.spinner.hide();
        });
    }

    private setFormData = () => {
        const employeeData: any = { ...this.employeeData };
        if (employeeData.dateOfBirth) {
            employeeData.dateOfBirth = DateUtility.stringToDate(employeeData.dateOfBirth);
        }
        if (employeeData.dateOfJoining) {
            employeeData.dateOfJoining = DateUtility.stringToDate(employeeData.dateOfJoining);
        }
        try {
            this.employeeForm.patchValue(employeeData);
        } catch (e) {
            console.warn(e);
        }
    }

    get address(): FormGroup {
        return this.employeeForm.get("address") as FormGroup;
    }

    cancel() {
        // if (this.isEditMode) {
            this.router.navigate(["/", "profile"], {
                relativeTo: this.activatedRoute,
            });
        // }
    }

    getImage() {
        const params = {
            module: 'Employees',
            fileName: this.employeeProfileId,
        }
        this.uploadService.getDocument(params).subscribe((data) => {
            if (data.status != 406) {
                this.image = data ? data.URL : Images.user;
            } else {
                this.image = Images.user;
            }
        }, err => {
            this.image = Images.user;
        });
    }

    private upload() {
        if (this.uploadedImage) {
            this.uploadService.uploadDocument('Employees', this.employeeProfileId, '', this.uploadedImage).subscribe(() => {
            });
        }
    }

    private create = (employee: Employee) => {
        this.employeeService.add(employee).subscribe((x) => {
            this.employeeProfileId = x['employeeProfileId'];
            this.upload();
        });
    }

    private update = (employee: Employee) => {
        this.employeeService.updateMyProfile(employee).subscribe(_ => {
            this.upload();
            this._store.setEmployeeData(employee);
        });
    }

    save = () => {
        this.isFormSubmitted = true;
        if (this.employeeForm.invalid) {
            return;
        }
        const formData = this.employeeForm.value;
        formData.employeeProfileId = this.isEditMode ? this.employeeProfileId : 0;
        formData.dateOfBirth = DateUtility.dateToString(formData.dateOfBirth);
        formData.dateOfJoining = formData.dateOfJoining ? DateUtility.dateToString(formData.dateOfJoining) : null;
        formData.schoolCd = sessionStorage.getItem(CommonConstant.orgCode);
        const employee: Employee = Object.assign(this.employeeData || {}, formData);
        if (this.isEditMode) {
            this.update(employee);
            this.toastr.success('Request has been submitted successfully.','Success');
            this.router.navigate(['/profile', 'edit']);
        } else {
            this.create(employee);
            this.toastr.success('Request has been submitted successfully.','Success');
        }
    }

    uploadedFile(file: File) {
        this.uploadedImage = file;
    }
}
