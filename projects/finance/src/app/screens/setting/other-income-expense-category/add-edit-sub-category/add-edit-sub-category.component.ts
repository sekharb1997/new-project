import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { FeeHead, TermsList } from "models";
import { FinanceService } from "@finance-core";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-sub-category.component.html",
    styleUrls: ["add-edit-sub-category.component.scss"],
})
export class AddEditSubCategoryComponent implements OnInit {
    categoryData: any;
    subCategoryData: any;
    subCategoryList: any[] = [];
    subCategoryForm: FormGroup;
    onClose: Subject<boolean> = new Subject();
    isFormSubmitted: boolean;

    error: string;
    isEdit: boolean;

    constructor(
        private formBuilder: FormBuilder, 
        private bsModalRef: BsModalRef,
        private financeService: FinanceService,
        private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        this.isEdit = this.subCategoryData.id ? true : false;
        this.subCategoryList = this.categoryData.subCategoryList;
        if (this.isEdit) {
            this.setFormData();
        }
    }

    private createForm() {
        this.subCategoryForm = this.formBuilder.group({
            categoryId: [null],
            subCategoryName: [null, [Validators.required]],
            isActive: [true],
        });
    }

    private setFormData() {
        const subCategoryData: any = { ...this.subCategoryData };
        subCategoryData.isActive = subCategoryData.isActive == 'Y' ? true : false;
        this.subCategoryForm.patchValue(subCategoryData);
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        if (this.subCategoryForm.invalid) {
            return;
        }
        const formValue = this.subCategoryForm.value;
        const data = Object.assign(this.subCategoryData || {}, formValue, {
            isActive: formValue.isActive ? "Y" : "N"
        });
        data.categoryId = this.categoryData.id;
        const subCategoryCall = this.isEdit ? this.financeService.updateOtherIncomeExpenseSubCategory(data) : this.financeService.addOtherIncomeExpenseSubCategory(data);
        subCategoryCall.subscribe(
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
