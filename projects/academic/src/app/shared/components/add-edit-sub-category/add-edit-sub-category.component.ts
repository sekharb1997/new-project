import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { DefaultDateOption } from "projects/common/src/public-api";
import { AssessmentCategory, AssessmentSubCategory } from "models";
import { AssessmentService } from "../../../core/service";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-sub-category.component.html",
})
export class AddEditSubCategoryComponent implements OnInit {
    categoryData: AssessmentCategory;
    subCategoryData: AssessmentSubCategory;
    subCategoryForm: FormGroup;
    onClose: Subject<boolean> = new Subject();
    isFormSubmitted: boolean;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };

    error: string;
    isEdit: boolean;

    constructor(private formBuilder: FormBuilder, private bsModalRef: BsModalRef, private assessmentService: AssessmentService,private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        this.isEdit = this.subCategoryData.subCategoryId ? true : false;
        // this.departmentDataList = this.degreeData.deptList;
        if (this.isEdit) {
            this.setFormData();
        }
    }

    get isActive() {
        return this.subCategoryForm.get("isActive").value;
    }

    private createForm() {
        this.subCategoryForm = this.formBuilder.group({
            subCategoryName: [null, [Validators.required]],
            isActive: [true],
        });
    }

    private setFormData() {
        const subCategoryData: any = { ...this.subCategoryData };
        console.log(subCategoryData)
        subCategoryData.isActive = subCategoryData.isActive == false ? "N" : "Y";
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
        const formValue: any = { ...this.subCategoryForm.value };
        const data: any = { ...this.subCategoryData };
        data.isActive = formValue.isActive ? "Y" : "N";
        data.categoryId = this.categoryData.categoryId;
        data.subCategoryName = formValue.subCategoryName;
        const apiCall = this.isEdit
            ? this.assessmentService.updateAssessmentSubCategories(data)
            : this.assessmentService.addAssessmentSubCategories(data);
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
