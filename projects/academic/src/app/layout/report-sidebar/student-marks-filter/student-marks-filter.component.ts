import { Component, OnInit,Output,EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ExaminationService } from '../../../core/service/examination.service';
import { LookupService } from 'projects/common/src/lib';

@Component({
  selector: 'app-student-marks-filter',
  templateUrl: './student-marks-filter.component.html',
  styleUrls: ['./student-marks-filter.component.scss']
})
export class StudentMarksFilterComponent implements OnInit {

  progressForm: FormGroup;
  @Output() reportClick: EventEmitter<Record<string,
  any>> = new EventEmitter();
  academicYears: string[] = [];
  exams: any[] = [];


  constructor( private formBuilder: FormBuilder,
    private examinationService: ExaminationService,
    private lookupService: LookupService) {
      this.createForm();
     }

  ngOnInit(): void {
    this.getAcademicData();
  }

  private createForm() {
    this.progressForm = this.formBuilder.group({
      academicYear:[null, Validators.required],
      classroomId: [null, Validators.required],
      examId: [null, Validators.required],
      exam: [null],
    });
  }

  generateReport = () => {
    if (this.progressForm.invalid) {
      return;
    }
    const formValue = this.progressForm.value;
    this.reportClick.emit({
      academicYear: formValue.academicYear,
      classroomId: formValue.classroomId,
      examId: formValue.examId,
    });
  }

  classroomChangeEvent(item: number) {
    this.progressForm.get('classroomId').setValue(item);
    this.exams = [];
    this.progressForm.get('examId').setValue(null);
    this.examinationService.getExamByClassroomAcademicYear({ classroomId: item, academicYear: this.progressForm.value.academicYear }).subscribe((exams: any) => {
      this.exams = exams;
    });
  }
  examinationChanged(item: any) {
    this.progressForm.patchValue({
      examination: item,
    });
  }

  onYearChange() {
    this.progressForm.get('classroomId').setValue(null);
    this.progressForm.get('examId').setValue(null);
    this.progressForm.get('exam').setValue(null);
    this.exams = [];
  }
  private getAcademicData() {
    const params = {
      includeFutureYears: false
    };
    this.lookupService.getAcademicYearsWithParam(params).subscribe(
      (result) => {
        this.academicYears = result;
      },
      (error) => {
        this.academicYears = [];
      }
    );
  }
}
