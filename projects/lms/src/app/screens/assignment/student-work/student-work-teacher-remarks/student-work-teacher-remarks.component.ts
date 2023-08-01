import { Component, OnInit, Input } from '@angular/core';
import { EventEmitter, Output } from '@angular/core';
import { RoleService } from 'projects/common/src/lib';
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { AssignmentStudentMapping } from 'models';
import { NgxSpinnerService } from 'ngx-spinner';
import { AssignmentService } from "projects/lms/src/app/core/service/assignment.service";
import { MessageService, ThemeHelpersService } from 'projects/common/src/public-api';
import { Subject } from "rxjs";
import { BsModalRef } from "ngx-bootstrap/modal";
import Swal from 'sweetalert2';


@Component({
  selector: 'app-student-work-teacher-remarks',
  templateUrl: './student-work-teacher-remarks.component.html',
  styleUrls: ['./student-work-teacher-remarks.component.scss']
})
export class StudentWorkTeacherRemarksComponent implements OnInit {

  @Input()
  selectedStudent: AssignmentStudentMapping;
  @Output()
  feedBack: EventEmitter<any> = new EventEmitter();
  teacherRemarkForm: FormGroup;
  isEdit: boolean;
  isFormSubmitted: boolean;
  bsModalRef: BsModalRef;
  onClose: Subject<boolean> = new Subject();
  isMarkError = false;

  constructor(private formBuilder: FormBuilder,
    private assignmentService: AssignmentService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private roleService: RoleService,
    private themeHelper: ThemeHelpersService
  ) {
    this.themeHelper.listen().subscribe(data => {
      if (data[0] === 'select:studentwork') {
        this.isEdit = true;
        this.createForm();
        this.setFormData();
        this.isEdit = this.selectedStudent.status == 'REVIEWED' ? false : true;
      }
    });
  }

  ngOnInit(): void {
    console.log("teacher view", this.selectedStudent);
    this.isEdit = true;
    this.createForm();
    this.setFormData();
    this.isEdit = this.selectedStudent.status == 'REVIEWED' ? false : true;
  }

  get teacherRemarkField() {
    return this.teacherRemarkForm.get('teacherRemarks') as FormControl;
  }

  ngAfterContentChecked(): void {
    this.isEdit = this.selectedStudent.status == 'REVIEWED' ? false : true;
    this.isEdit ? this.teacherRemarkField.enable() : this.teacherRemarkField.disable();
  }

  private createForm() {
    this.teacherRemarkForm = this.formBuilder.group({
      teacherRemarks: [{ value: '', disabled: this.isEdit ? false : true }, Validators.required],
      score: [''],
      teacherStatus: [''],
    });

  }

  private setFormData() {

    if (this.selectedStudent) {
      this.teacherRemarkForm.patchValue({
        teacherRemarks: this.selectedStudent.teacherRemarks
      });
      this.teacherRemarkForm.patchValue({
        score: this.selectedStudent.score
      });
    }
  }

  unApproveStudentAssignment(modal: any) {
    this.spinner.show();
    let data = {
      studentAssignmentId: this.selectedStudent.studentAssignmentId
    }

    this.assignmentService.unApproveStudentAssignment(data).subscribe((studentResponse: AssignmentStudentMapping) => {
      this.spinner.hide();
      Swal.fire({
        title: `Un-Approved!`,
        text: "Assignment has been Un-Approved.",
        icon: 'success',
        showCancelButton: false,
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Ok',
        allowOutsideClick: false
      }).then((result) => {
        if (result.isConfirmed) {
          this.feedBack.emit({ updateStudentInfo: true });
        }
      });
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  updateStudentAssignment(modal: any) {
    this.isFormSubmitted = true;
    if (this.teacherRemarkForm.invalid) {
      return;
    }
    const formValue = this.teacherRemarkForm.value;
    this.selectedStudent.teacherRemarks = formValue.teacherRemarks;
    this.selectedStudent.score = formValue.score;
    if (formValue.teacherStatus) {
      this.selectedStudent.status = formValue.teacherStatus;
    }

    this.spinner.show();
    this.assignmentService.updateStudentAssignment(this.selectedStudent).subscribe((studentResponse: AssignmentStudentMapping) => {
      this.spinner.hide();
      Swal.fire({
        title: ``,
        text: "Assignment has been updated successfully.",
        icon: 'success',
        showCancelButton: false,
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Ok',
        allowOutsideClick: false
      }).then((result) => {
        if (result.isConfirmed) {
          this.feedBack.emit({ updateStudentInfo: true });
          if(formValue.teacherStatus === 'INPROGRESS') {
            this.themeHelper.updateListener('filter:student:work');
          }
          // this.saveClose()
        }
      });
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

  saveClose() {
    this.onClose.next(true);
    this.close();
  }

  close() {
    this.bsModalRef.hide();
  }

  onMarksChange(event) {
    if (this.selectedStudent.assignment?.maxScore) {
      if (event.target.value.match(/^[0-9]\d*$/)) {
        this.isMarkError = false;
      } else {
        this.isMarkError = true;
      }
    } else {
      this.isMarkError = false;
    }
  }

}
