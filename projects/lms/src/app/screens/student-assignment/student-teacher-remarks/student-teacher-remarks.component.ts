import { Component, OnInit, Input } from '@angular/core';

import { FormGroup, FormBuilder, } from '@angular/forms';
import { AssignmentStudentMapping } from 'models';
import { ThemeHelpersService } from 'projects/common/src/public-api';


@Component({
  selector: 'app-student-teacher-remarks',
  templateUrl: './student-teacher-remarks.component.html',
  styleUrls: ['./student-teacher-remarks.component.scss']
})
export class StudentTeacherRemarksComponent implements OnInit {

  @Input()
  selectedAssignment: AssignmentStudentMapping;
  teacherRemarkForm: FormGroup;

  constructor(
    private formBuilder: FormBuilder,
    private themeHelper: ThemeHelpersService
  ) {
    this.themeHelper.listen().subscribe(data => {
      if (data[0] === 'select:assignment') {
        this.selectedAssignment = data[1];
        this.createForm();
        this.setFormData();
      }
    });
  }

  ngOnInit(): void {
    console.log("teacher view", this.selectedAssignment);
    this.createForm();
    this.setFormData();
  }

  private createForm() {
    this.teacherRemarkForm = this.formBuilder.group({
      teacherRemarks: [{ value: '', disabled: true }],
      score: [{ value: '', disabled: true }],
    });

  }

  private setFormData() {

    if (this.selectedAssignment) {
      this.teacherRemarkForm.patchValue({
        teacherRemarks: this.selectedAssignment.teacherRemarks,
        score: this.selectedAssignment.score
      });
    }
  }


}
