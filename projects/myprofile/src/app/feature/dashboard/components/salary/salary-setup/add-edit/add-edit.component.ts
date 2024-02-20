import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SalaryComponentService, SalarySetupService } from '@finance-core';
import { SalaryComponent, SalarySetup } from 'models';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { DateUtility, DefaultDateOption } from "projects/common/src/public-api";
import { Subject } from 'rxjs';

@Component({
    templateUrl: './add-edit.component.html',
    styleUrls: ['add-edit.component.scss']
})
export class AddEditSalarySetupComponent implements OnInit {
    salarySetupForm: FormGroup;
    isFormSubmitted: boolean;
    employeeName: string;
    salarySetupData: SalarySetup;
    onClose: Subject<boolean> = new Subject();
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };
    isEdit: boolean;
    minDate: Date;
    error: string;
    componentData: SalaryComponent[];

    constructor(private salarySetupService: SalarySetupService, private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef, private salaryComponentService: SalaryComponentService,
        private toastr: ToastrService) {
        this.createForm();
        this.getSalaryComponent();
    }

    ngOnInit() {
        this.isEdit = this.salarySetupData.salarySetupId ? true : false;
        this.employeeName = this.salarySetupData.employeeName;
        if (this.isEdit) {
            this.setFormData();
        } else {
            this.setEmployeeProfile();
        }
        this.minDate = new Date();
    }

    getSalaryComponent() {
        let searchParams = {};
        this.salaryComponentService.get(searchParams).subscribe((result) => {
            this.componentData = result;
        });
    }

    private createForm() {
        this.salarySetupForm = this.formBuilder.group({
            amount: ["", [Validators.required]],
            effectiveFrom: [new Date(), [Validators.required]],
            effectiveTo: [new Date()],
            component: this.formBuilder.group({
                componentId: [null, [Validators.required]]
            }),
            employeeProfile: this.formBuilder.group({
                employeeProfileId: [null, [Validators.required]]
            }),
            salarySetupId: [""]
        });
    }

    private setFormData() {
        const salarySetupData: any = { ...this.salarySetupData };
        if (salarySetupData.effectiveFrom) {
            salarySetupData.effectiveFrom = DateUtility.stringToDate(salarySetupData.effectiveFrom);
        }
        if (salarySetupData.effectiveTo) {
            salarySetupData.effectiveTo = DateUtility.stringToDate(salarySetupData.effectiveTo);
        }
        this.salarySetupForm.patchValue(salarySetupData);
    }

    setEmployeeProfile() {
        const salarySetupData: any = { ...this.salarySetupData };
        if (salarySetupData.employeeProfileId) {
            salarySetupData.employeeProfile = {
                employeeProfileId: salarySetupData.employeeProfileId
            }
        }
        this.salarySetupForm.patchValue(salarySetupData);
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        this.isFormSubmitted = true;
        if (this.salarySetupForm.invalid) {
            return;
        }
        const formValue = this.salarySetupForm.value;
        const salarySetupData: SalarySetup = Object.assign(formValue, {
            effectiveFrom: DateUtility.dateToString(formValue.effectiveFrom),
            effectiveTo: formValue.effectiveTo != null ? DateUtility.dateToString(formValue.effectiveTo) : null
        });
        const salarySetupCall = this.isEdit
            ? this.salarySetupService.update(null, salarySetupData)
            : this.salarySetupService.add(salarySetupData);
        salarySetupCall.subscribe(
            () => {
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                if (error.status === 400) {
                    this.error = error['error'].message;
                } else if (error.status === 406) {
                    this.error = error['error'].message;
                }
            }
        );
    }
}
