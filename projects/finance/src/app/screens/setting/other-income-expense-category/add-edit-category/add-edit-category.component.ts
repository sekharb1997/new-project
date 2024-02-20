import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { FinanceService } from "@finance-core";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-category.component.html",
    styleUrls: ["add-edit-category.component.scss"],
})
export class AddEditCategoryComponent implements OnInit {
    categoryData: any;
    categoryForm: FormGroup;
    onClose: Subject<boolean> = new Subject();
    isFormSubmitted: boolean;
    error: string;
    isEdit: boolean;

    constructor(private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private financeService: FinanceService,
        private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        this.isEdit = this.categoryData.id ? true : false;
        if (this.isEdit) {
            this.setFormData();
        }
    }

    private createForm() {
        this.categoryForm = this.formBuilder.group({
            categoryName: [null, [Validators.required]],
            isActive: [true],
        });
    }

    private setFormData() {
        const categoryData: any = { ...this.categoryData };
        if (categoryData.isActive == 'Y' || categoryData.isActive) {
            categoryData.isActive = true;
        } else {
            categoryData.isActive = false;
        }
        this.categoryForm.patchValue(categoryData);
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        if (this.categoryForm.invalid) {
            return;
        }
        const formValue = this.categoryForm.value;
        if (this.isEdit) {
            formValue['id'] = this.categoryData.id;
        }
        const data = Object.assign(this.categoryData || {}, formValue, {
            isActive: formValue.isActive ? "Y" : "N"
        });

        const categoryCall = this.isEdit ? this.financeService.updateOtherIncomeExpenseCategory(data) : this.financeService.addOtherIncomeExpenseCategory(data);
        categoryCall.subscribe(
            () => {
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                if (error.status === 400) {
                    this.error = error.message;
                }
            }
        );
    }
}
