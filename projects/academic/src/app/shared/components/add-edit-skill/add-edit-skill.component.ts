import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { DefaultDateOption } from "projects/common/src/public-api";
import { AssessmentCategory, AssessmentSkill, AssessmentSubCategory } from "models";
import { AssessmentSkillService } from '@academic-core';
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./add-edit-skill.component.html",
})
export class AddEditSkillComponent implements OnInit {
    // classData: Course;
    categoryData: AssessmentCategory;
    subCategoryData: AssessmentSubCategory;
    skillData: AssessmentSkill;
    skillForm: FormGroup;
    onClose: Subject<boolean> = new Subject();
    isFormSubmitted: boolean;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };

    error: string;
    isEdit: boolean;

    constructor(private formBuilder: FormBuilder, private bsModalRef: BsModalRef,
        private assessmentSkillService: AssessmentSkillService,private toastr: ToastrService) {
        this.createForm();
    }

    ngOnInit() {
        this.isEdit = this.skillData.skillId ? true : false;
        if (this.isEdit) {
            this.setFormData();
        }
    }

    private getSectionData() {
        // this.schoolService.getSection(this.classData.courseId).subscribe((result) => {
        //     if (result) {
        //         this.sectionDataList = result;
        //     }
        // });
    }

    get isActive() {
        return this.skillForm.get("isActive").value;
    }

    private createForm() {
        this.skillForm = this.formBuilder.group({
            skillName: [null, [Validators.required]],
            isActive: [true],
        });
    }

    private setFormData() {
        const skillData: any = { ...this.skillData };
        this.skillForm.patchValue(skillData);
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        if (this.skillForm.invalid) {
            return;
        }
        const formValue: any = { ...this.skillForm.value };
        const data: any = { ...this.skillData };
        data.isActive = formValue.isActive ? "Y" : "N";
        data.categoryId = this.categoryData.categoryId;
        data.subCategoryId = this.subCategoryData.subCategoryId;
        data.skillName = formValue.skillName;
        const apiCall = this.isEdit
            ? this.assessmentSkillService.update(null, data)
            : this.assessmentSkillService.add(data);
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
