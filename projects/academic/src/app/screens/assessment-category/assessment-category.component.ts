import { AssessmentService } from '@academic-core';
import { AddEditCategoryComponent, AddEditSubCategoryComponent } from '@academic-shared';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AssessmentCategory, AssessmentSubCategory } from 'models';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { RoleService } from 'projects/common/src/lib';

@Component({
  selector: 'app-assessment-category',
  templateUrl: './assessment-category.component.html',
  styleUrls: ['./assessment-category.component.scss']
})
export class AssessmentCategoryComponent implements OnInit {

  areaList: any[] = [
    { id: "Scholastic", value: "Scholastic" },
    { id: "CoScholastic", value: "CoScholastic" },
    { id: "Discipline", value: "Discipline" },
  ];

  categoriesList: AssessmentCategory[] = [];
  selectedCategory: AssessmentCategory;

  subCategoriesList: AssessmentSubCategory[] = [];
  selectedSubCategory: AssessmentSubCategory;

  classModalRef: BsModalRef;
  assessmentForm: FormGroup;
  isSubmitted = false;
  showInactive = false;
  showInactiveSubCategory = false;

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
      area: [null]
    });
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(result => {
      this.setFormData(result);
      this.getCategories();
    })
  }

  get area() {
    return this.assessmentForm.get("area").value;
  }

  private setFormData(params) {
    let temp = {
      area: params.area
    }
    this.assessmentForm.patchValue(temp);
  }

  private resetPage() {
    this.selectedCategory = null;
    this.categoriesList = [];
    this.selectedSubCategory = null;
    this.subCategoriesList = [];
  }

  ngOnInit() {
    this.getQueryData();
  }

  selectCategoryEvent(data: any) {
    if (data.categoryId !== this.selectedCategory?.categoryId) {
      this.selectedCategory = { ...data };
      this.getSubCategories();
    }
  }

  addEditCategory(isAdd?: boolean) {
    const initialState = {
      categoryData: isAdd ? {} : { ...this.selectedCategory },
      area: this.area,
      isAdd: isAdd
    };
    this.classModalRef = this.modalService.show(AddEditCategoryComponent, { initialState });
    this.classModalRef.content.onClose.subscribe((result) => {
      if (result) {
        this.getCategories();
      }
    });
  }

  addEditSubCategory(isAdd?: boolean, item: AssessmentSubCategory | any = {}) {
    const initialState = {
      categoryData: isAdd ? {} : { ...this.selectedCategory },
      subCategoryData: item,
    };
    console.log(initialState);
    this.classModalRef = this.modalService.show(AddEditSubCategoryComponent, { initialState });
    this.classModalRef.content.onClose.subscribe((result) => {
      if (result) {
        this.getCategories();
      }
    });
  }

  filterChanged() {
    this.getCategories();
  }

  getCategories() {
    if (!this.area) {
      return;
    }
    this.showInactiveSubCategory = false;
    this.categoriesList = [];
    this.isSubmitted = true;
    this.spinner.show();
    this.resetPage();
    const data = {
      area: this.area,
      showInactive: this.showInactive
    };
    this.assessmentService.getAssessmentCategories(data).subscribe(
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

  getSubCategories() {
    this.subCategoriesList = [];
    const data = {
      categoryId: this.selectedCategory.categoryId,
      showInactive: this.showInactiveSubCategory
    };
    this.assessmentService.getAssessmentSubCategories(data).subscribe((res) => {
      this.subCategoriesList = res;
    });
  }
  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
