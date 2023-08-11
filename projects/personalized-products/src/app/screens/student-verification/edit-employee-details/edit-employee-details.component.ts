import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs/internal/Subject";
import { PersonalizedProductsService } from "../../../core";
import Swal from "sweetalert2";

@Component({
    templateUrl: "./edit-employee-details.component.html",
    styleUrls: ["edit-employee-details.component.scss"],
})
export class EditEmployeeDetails implements OnInit {
    editDetailsForm: FormGroup;
    studentData: any;
    departmentOptions: any = [];
    genderOptions: any = ['Male', 'Female'];
    onClose: Subject<boolean> = new Subject();
    isFormSubmitted: boolean;

    constructor(private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private productService: PersonalizedProductsService) {
        this.getDepartmentOptions();
    }

    ngOnInit(): void {
        this.createForm();
    }

    getDepartmentOptions() {
        this.productService.getDepartments().subscribe((x) => {
            this.departmentOptions = x;
        });
    }

    private createForm() {
        this.editDetailsForm = this.formBuilder.group({
            employeeProfileId: [null, Validators.required],
            firstName: ['', Validators.required],
            lastName: ['', Validators.required],
            department: [null, Validators.required],
            gender: [null, Validators.required],
            phonePrimary: ['', Validators.required],
            address: this.formBuilder.group({
                addressLine1: [''],
                addressLine2: [''],
                city: [''],
                district: [''],
                state: [''],
                postalcode: [''],
                country: [''],
            })
        });
        this.getEmployee();
    }

    getEmployee() {
        this.productService.getEmployeeDetails(this.studentData?.employeeProfileId).subscribe(res=> {
            this.editDetailsForm.patchValue(res);
        });
    }

    save() {
        this.isFormSubmitted = true;
        if (!this.editDetailsForm.valid) {
            return;
        }
        this.productService.updateEmployeeDetails(this.editDetailsForm.value['employeeProfileId'], this.editDetailsForm.value).subscribe((response) => {
            Swal.fire({
                title: 'Details are updated Successfully.',
                icon: 'success',
                focusConfirm: true,
                confirmButtonText: 'Ok',
                confirmButtonColor: '#3085d6',
            }).then((result) => {
                if (result.isConfirmed) {
                    this.bsModalRef.hide();
                    this.onClose.next(true);
                }
            });
        }, (error) => {
            this.bsModalRef.hide();
            this.onClose.next(true);
            if (error.status === 406) {
                Swal.fire({
                    title: 'Error!',
                    text: error.message,
                    icon: 'error',
                    allowOutsideClick: true
                });
            }
        });
    }

    close() {
        this.bsModalRef.hide();
    }

}