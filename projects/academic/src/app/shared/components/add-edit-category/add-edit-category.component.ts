import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { DefaultDateOption } from "projects/common/src/public-api";
import { AssessmentCategory, Degree } from "models";
import { AssessmentService } from "../../../core/service";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-category.component.html",
})
export class AddEditCategoryComponent implements OnInit {
    categoryData: AssessmentCategory;
    area: string;
    isAdd: boolean
    categoryForm: FormGroup;
    onClose: Subject<boolean> = new Subject();
    isFormSubmitted: boolean;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };

    error: string;
    isEdit: boolean;

    constructor(private formBuilder: FormBuilder, private bsModalRef: BsModalRef, 
        private assessmentService: AssessmentService,private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        this.isEdit = !this.isAdd ? true : false;
        if (this.isEdit) {
            this.setFormData();
        }
    }

    get isActive() {
        return this.categoryForm.get("isActive").value;
    }

    private createForm() {
        this.categoryForm = this.formBuilder.group({
            categoryName: [null, [Validators.required]],
            isActive: [true],
        });
    }

    private setFormData() {
        const categoryData: any = { ...this.categoryData };
        categoryData.isActive = categoryData.isActive == "Y" ? true : false;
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

        const formValue: any = { ...this.categoryForm.value };
        const data: any = { ...this.categoryData };
        data.isActive = formValue.isActive ? "Y" : "N";
        data.categoryName = formValue.categoryName;
        data.area = this.area
        const apiCall = this.isEdit
            ? this.assessmentService.updateAssessmentCategories(data)
            : this.assessmentService.addAssessmentCategories(data);
        apiCall.subscribe(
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
