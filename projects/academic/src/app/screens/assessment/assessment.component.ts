import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Course, Classroom, Degree, Department, AssessmentCategory, AssessmentSubCategory, AssessmentSkill } from "models";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { NgxSpinnerService } from "ngx-spinner";
import { RoleService } from "projects/common/src/lib";
import { AssessmentService, AssessmentSkillService } from "../../core/service";
import { AddEditCategoryComponent, AddEditSkillComponent, AddEditSubCategoryComponent } from "../../shared/components";
import { AddSkillComponent } from "./add-skill/add-skill.component";

@Component({
    templateUrl: "./assessment.component.html",
    styleUrls: ["assessment.component.scss"],
})
export class AssessmentComponent implements OnInit {
    classroomId: number;
    areaList: any[] = [
        { id: "Scholastic", value: "Scholastic" },
        { id: "CoScholastic", value: "CoScholastic" },
        { id: "Discipline", value: "Discipline" },
    ];
    subjectsList: any[];

    categoriesList: AssessmentCategory[] = [];
    selectedCategory: AssessmentCategory;

    subCategoriesList: AssessmentSubCategory[] = [];
    selectedSubCategory: AssessmentSubCategory;

    selectedSkill: AssessmentSkill;
    skillsList: AssessmentSkill[] = [];

    classModalRef: BsModalRef;
    searchDegree: string;
    assessmentForm: FormGroup;
    showNote = true;
    isSubmitted = false;
    showInactive = false;

    constructor(
        private modalService: BsModalService,
        private assessmentService: AssessmentService,
        private formBuilder: FormBuilder,
        private activedRoute: ActivatedRoute,
        private spinner: NgxSpinnerService,
        private roleService: RoleService) {
        this.createForm();
    }

    private createForm() {
        this.assessmentForm = this.formBuilder.group({
            area: [null],
            subject: [null],
        });
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(result => {
            this.setFormData(result);
            this.getSkills();
        })
    }

    get area() {
        return this.assessmentForm.get("area").value;
    }

    get subject() {
        return this.assessmentForm.get("subject").value;
    }

    private setFormData(params) {
        let temp = {
            area: params.area,
            subject: params.subject ? Number(params.subject) : null
        }
        this.classroomId = params.classroomId;
        this.assessmentForm.patchValue(temp);
    }

    private getSubjects() {
        const data = {
            classroomId: this.classroomId,
        };
        this.assessmentService.getSubjectsByClassroomId(data).subscribe((res) => {
            if (res) {
                this.subjectsList = res;
            } else {
                this.subjectsList = [];
            }
        }, err => {
            this.subjectsList = [];
        });
    }

    getSkills() {
        if (!this.classroomId || !this.area) {
            return;
        }
        this.isSubmitted = true;
        this.spinner.show();
        this.resetPage();
        const data = {
            classroomId: this.classroomId,
            subjectId: this.subject,
            area: this.area,
            showInactive: this.showInactive
        };
        this.assessmentService.getSkills(data).subscribe(
            (res) => {
                this.categoriesList = res;
                this.spinner.hide();
            },
            (error) => {
                this.resetPage();
                this.spinner.hide();
            }
        );
    }

    private resetPage() {
        this.selectedCategory = null;
        this.categoriesList = [];
        this.selectedSubCategory = null;
        this.subCategoriesList = [];
        this.selectedSkill = null;
        this.skillsList = [];
    }

    ngOnInit() {
        this.getQueryData();
    }

    classroomChangeEvent(item: number) {
        this.classroomId = item;
        this.resetPage();
        if (this.area) {
            if (this.area === "Scholastic") {
                // this.assessmentForm.get('subject').setValue(null);
                this.getSubjects();
            }
        }
    }

    selectCategoryEvent(data: any) {
        if (data.subCategoriesList) {
            data.subCategoriesList.map((x) => (x.isActive = x.isActive === "Y"));
            this.selectedCategory = { ...data };
            this.subCategoriesList = [...data.subCategoriesList];
        } else {
            this.selectedCategory = { ...data };
        }
    }

    addEditCategory(isAdd?: boolean) {
        const initialState = {
            categoryData: isAdd ? {} : { ...this.selectedCategory },
        };
        this.classModalRef = this.modalService.show(AddEditCategoryComponent, { initialState });
        this.classModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getSkills();
            }
        });
    }

    selectSubCategoryEvent(data: any) {
        if (data.skillList && data.skillList.length) {
            data.skillList.map((x) => (x.isActive = x.isActive === "Y"));
            this.selectedSubCategory = { ...data };
            this.skillsList = [...data.skillList];
        } else {
            this.selectedSubCategory = { ...data };
        }
    }

    addEditSubCategory(isAdd?: boolean) {
        const initialState = {
            categoryData: isAdd ? {} : { ...this.selectedCategory },
            subCategoryData: isAdd ? {} : { ...this.selectedSubCategory },
        };
        this.classModalRef = this.modalService.show(AddEditSubCategoryComponent, { initialState });
        this.classModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getSkills();
            }
        });
    }

    addEditSkill(isAdd: boolean, data: any) {
        const initialState = {
            categoryData: isAdd ? {} : { ...this.selectedCategory },
            subCategoryData: isAdd ? {} : { ...this.selectedSubCategory },
            skillData: isAdd ? {} : { ...data },
        };
        this.classModalRef = this.modalService.show(AddEditSkillComponent, { initialState });
        this.classModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getSkills();
            }
        });
    }

    filterChanged() {
        this.getSkills();
    }

    addSkill() {
        const initialState = {
            area: this.area,
            classroomId: this.classroomId,
            subjectId: this.subject
        };
        this.classModalRef = this.modalService.show(AddSkillComponent, { initialState });
        this.classModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getSkills();
            }
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
