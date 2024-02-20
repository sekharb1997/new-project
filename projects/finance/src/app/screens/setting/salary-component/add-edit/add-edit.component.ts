import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { SalaryComponent } from "models";
import { NgxSpinnerService } from 'ngx-spinner';
import { SalaryComponentService } from '@finance-core';
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit.component.html",
    styleUrls: ["add-edit.component.scss"],
})
export class AddEditSalaryComponent implements OnInit {
    salaryComponentList: SalaryComponent[];
    financeData: SalaryComponent;
    onClose: Subject<boolean> = new Subject();

    salaryComponentForm: FormGroup;
    isFormSubmitted: boolean;
    isEdit: boolean;
    error: string;

    componentTypeOptions: string[] = ["Earning", "Deductable"];

    constructor(
        private salaryComponentService: SalaryComponentService,
        private bsModalRef: BsModalRef, private formBuilder: FormBuilder, private spinner: NgxSpinnerService,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.isEdit = this.financeData && this.financeData.componentId ? true : false;
        if (this.isEdit) {
            this.setFormData();
        }
    }

    private createForm() {
        this.salaryComponentForm = this.formBuilder.group({
            componentId: '',
            componentName: ['', [Validators.required]],
            componentType: ["Earning", [Validators.required]],
            isActive: [true]
        });
    }

    get isActive() {
        return this.salaryComponentForm.get("isActive").value;
    }

    private setFormData() {
        const salaryRequestData: any = { ...this.financeData };
        const data = {
            componentName: salaryRequestData.componentName,
            componentType: salaryRequestData.componentType,
            componentId: salaryRequestData.componentId,
            isActive: salaryRequestData.isActive == 'Y' ? true : false
        };
        this.salaryComponentForm.patchValue(data);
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
        if (this.salaryComponentForm.invalid) {
            return;
        }
        const formValue = this.salaryComponentForm.value;
        formValue['isActive'] = formValue['isActive'] ? 'Y' : 'N';
        this.spinner.show();
        const salaryRequestCall = this.isEdit
            ? this.salaryComponentService.update(null, formValue)
            : this.salaryComponentService.add(formValue);
        salaryRequestCall.subscribe(
            () => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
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
