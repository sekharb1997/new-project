import { Component, OnInit } from "@angular/core";
import { CommonConstant } from "@hr-core";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { ValidationService, Genders, Prefixs, BloodGroups, DateUtility, DefaultDateOption } from "projects/common/src/public-api";
import { EmployeeService, EmployeeDashboardService } from "@hr-core";
import { Employee, LookupCategory } from "models";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { NgxSpinnerService } from 'ngx-spinner';
import { Images } from "@student-core";
import { ToastrService } from "ngx-toastr";
import { UploadService, UserAuthService } from "projects/common/src/lib";
@Component({
    templateUrl: "./add-edit.component.html",
    styleUrls: ["add-edit.component.scss"],
})
export class EmployeeAddEditComponent implements OnInit {
    employeeData: any;
    employeeProfileId: number;
    employeeForm: FormGroup | any;
    isFormSubmitted: boolean;
    isSubmitted: boolean;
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
        private toastr: ToastrService,
        private uploadService: UploadService,
        private _store: EmployeeDashboardService,
        private userService: UserAuthService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.getRouteParams();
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

    private getRouteParams() {
        this.activatedRoute.params.subscribe((param) => {
            if (param["id"]) {
                this.employeeProfileId = parseInt(param["id"], 10);
                this.isEditMode = true;
                this.getMemberData();
                this.getImage();
            } else {
                this.image = Images.user;
            }
        });
    }

    private getMemberData() {
        this.spinner.show();
        this.employeeService.get({ employeeProfileId: this.employeeProfileId }).subscribe((result) => {
            this.employeeData = result;
            // this.image = result['imageUrl'];
            this.setFormData();
            this.spinner.hide();
        });
    }

    private setFormData() {
        const employeeData: any = { ...this.employeeData };
        console.log(employeeData);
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
        if (this.isEditMode) {
            this.router.navigate(["../..", "dashboard", this.employeeProfileId], {
                relativeTo: this.activatedRoute,
            });
        } else {
            this.router.navigate(["..", "list"], {
                relativeTo: this.activatedRoute,
            });
        }
    }

    getImage() {
        const params = {
            module: 'Employees',
            fileName: this.employeeProfileId,
            // contentType: 'image/jpeg'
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
        this.isSubmitted = false;
        if (this.uploadedImage) {
            this.uploadService.uploadDocument('Employees', this.employeeProfileId, '', this.uploadedImage).subscribe(() => {
                // this.employeeService.uploadImage(this.employeeProfileId, this.uploadedImage).subscribe(() => {
                //this.cancel();
                // this.toastr.success('Employee has been added successfully');
                this.spinner.hide();
            });
        } else {
            this.spinner.hide();
            //this.cancel();
        }
    }

    private create(employee: Employee) {
        this.employeeService.add(employee).subscribe((x) => {
            this.employeeProfileId = x['employeeProfileId'];
            this.upload();
            this.toastr.success('Request has been submitted successfully.','Success');
        });
    }

    private update(employee: Employee) {
        this.employeeService.update(employee.employeeProfileId, employee).subscribe((x) => {
            this.userService.saveEmployeeName(employee.firstName + ' ' + employee.lastName);
            this._store.setEmployeeData(employee);
            this.upload();
            this.toastr.success('Request has been submitted successfully.','Success');
        });
    }

    save() {
        this.isFormSubmitted = true;
        console.log("Save Inside")
        if (this.employeeForm.invalid) {
            console.log("Form Invalid");
            console.log(this.employeeForm);
            return;
        }
        this.isSubmitted = true;
        if (this.isEditMode) {
            console.log("Edit mode Inside");
            if (this.employeeData.phonePrimary && this.employeeData.phonePrimary != this.employeeForm.value['phonePrimary']) {
                console.log("Phone Primary Validate");
                this.employeeService.validateMobile(this.employeeForm.value['phonePrimary']).subscribe(isMobile => {
                    if (isMobile && isMobile['isMobileAlreadyUsed']) {
                        this.toastr.error('Mobile Number already exists', 'Error');
                        this.isSubmitted = false;
                        return;
                    } else {
                        console.log("Email Validate");
                        if (this.employeeForm.value['email'] && this.employeeData.email && this.employeeData.email != this.employeeForm.value['email']) {
                            this.employeeService.validateEmail(this.employeeForm.value['email']).subscribe(isEmail => {
                                if (isEmail && isEmail['isEmailAlreadyUsed']) {
                                    this.toastr.error('Email already exists', 'Error');
                                    this.isSubmitted = false;
                                    return;
                                } else {
                                    this.spinner.show();
                                    this.saveOrUpdate();
                                }
                            });
                        } else {
                            this.spinner.show();
                            this.saveOrUpdate();
                        }
                    }
                });
            } else {
                console.log("else Email validation");
                if (this.employeeForm.value['email'] && this.employeeData.email && this.employeeData.email != this.employeeForm.value['email']) {
                    this.employeeService.validateEmail(this.employeeForm.value['email']).subscribe(isEmail => {
                        if (isEmail && isEmail['isEmailAlreadyUsed']) {
                            this.toastr.error('Email already exists', 'Error');
                            this.isSubmitted = false;
                            return;
                        } else {
                            this.spinner.show();
                            this.saveOrUpdate();
                        }
                    });
                } else {
                    this.spinner.show();
                    this.saveOrUpdate();
                }
            }
        } else {
            console.log("Edit mode else Inside");
            if (this.employeeForm.value['phonePrimary']) {
                console.log("Phone primary Validation else");
                this.employeeService.validateMobile(this.employeeForm.value['phonePrimary']).subscribe(isMobile => {
                    if (isMobile && isMobile['isMobileAlreadyUsed']) {
                        this.toastr.error('Mobile Number already exists', 'Error');
                        this.isSubmitted = false;
                        return false;
                    } else {
                        console.log("Else : Phone primary Validation else");
                        if (this.employeeForm.value['email']) {
                            this.employeeService.validateEmail(this.employeeForm.value['email']).subscribe(isEmail => {
                                if (isEmail && isEmail['isEmailAlreadyUsed']) {
                                    this.toastr.error('Email already exists', 'Error');
                                    this.isSubmitted = false;
                                    return false;
                                } else {
                                    this.spinner.show();
                                    this.saveOrUpdate();
                                }
                            });
                        } else {
                            this.spinner.show();
                            this.saveOrUpdate();
                        }
                    }
                });
            }
        }
    }

    saveOrUpdate() {
        const formData = this.employeeForm.value;
        formData.employeeProfileId = this.isEditMode ? this.employeeProfileId : 0;
        formData.dateOfBirth = DateUtility.dateToString(formData.dateOfBirth);
        formData.dateOfJoining = formData.dateOfJoining ? DateUtility.dateToString(formData.dateOfJoining) : null;
        formData.schoolCd = sessionStorage.getItem(CommonConstant.orgCode);

        const employee: Employee = Object.assign(this.employeeData || {}, formData);

        if (this.isEditMode) {
            this.update(employee);
        } else {
            this.create(employee);
        }
    }

    uploadedFile(file: File) {
        this.uploadedImage = file;
    }
}
