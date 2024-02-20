import { AssessmentService } from '@academic-core';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AssessmentCategory, AssessmentSubCategory } from 'models';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-add-skill',
  templateUrl: './add-skill.component.html',
  styleUrls: ['./add-skill.component.scss']
})
export class AddSkillComponent implements OnInit {

  onClose: Subject<boolean> = new Subject();
  skillForm: FormGroup;
  isFormSubmitted: boolean;
  error: string;
  classroomId: number;
  subjectId: number;
  area: string;
  categoryList: AssessmentCategory[] = [];
  subCategoryList: AssessmentSubCategory[] = [];

  constructor(
    private formBuilder: FormBuilder,
    private bsModalRef: BsModalRef,
    private assessmentService: AssessmentService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) {

  }

  ngOnInit() {
    this.createForm();
    this.getCategories();
  }

  get isActive() {
    return this.skillForm.get("isActive").value;
  }

  private createForm() {
    this.skillForm = this.formBuilder.group({
      classroomId: [this.classroomId, [Validators.required]],
      subjectId: [this.subjectId],
      area: [this.area, [Validators.required]],
      categoryId: [null, [Validators.required]],
      subCategoryId: [null, [Validators.required]],
      skillName: [null, [Validators.required]],
      displayOrder: [null, [Validators.required]],
      isActive: [true],
    });
  }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    this.onClose.next(true);
    this.close();
  }

  save() {
    this.isFormSubmitted = true;
    if (this.skillForm.invalid) {
      return;
    }
    if (this.area === "Scholastic") {
      if (this.skillForm.value['subjectId'] == null || this.skillForm.value['subjectId'] == "") {
        this.toastr.error('Subject is required');
        return false;
      }
    }
    this.spinner.show();
    const formValue = this.skillForm.value;
    formValue.isActive = formValue.isActive ? "Y" : "N";
    this.assessmentService.addAssessmentSkill(formValue).subscribe(
      (res) => {
        
        this.toastr.success(`Skill has been added successfully`, 'Success');
        this.spinner.hide();
      },
      (error) => {
        this.spinner.hide();
      }
    );
  }

  private getCategories() {
    const data = {
      area: this.area
    };
    this.assessmentService.getAssessmentCategories(data).subscribe((res) => {
      this.categoryList = res;
    });
  }

  categoryChangeEvent() {
    const data = {
      categoryId: this.skillForm.value.categoryId
    };
    this.assessmentService.getAssessmentSubCategories(data).subscribe((res) => {
      this.subCategoryList = res;
      this.skillForm.get('subCategoryId').setValue(null);
    }, err => {
      this.subCategoryList = [];
      this.skillForm.get('subCategoryId').setValue(null);
    });
  }

}
