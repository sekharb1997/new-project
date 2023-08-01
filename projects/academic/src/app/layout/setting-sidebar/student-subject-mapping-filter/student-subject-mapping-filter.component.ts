import { AssessmentService } from "@academic-core";
import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup } from '@angular/forms';
import { LookupService } from "projects/common/src/lib";

@Component({
  selector: 'student-subject-mapping-filter',
  templateUrl: "./student-subject-mapping-filter.component.html",
  styleUrls: ["student-subject-mapping-filter.component.scss"],
})
export class StudentSubjectMappingFilterComponent implements OnInit {

  @Output()
  reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

  frmRequest: FormGroup;
  academicYears: string[] = [];
  subjectsList: any[];

  constructor(private formBuilder: FormBuilder,
    private lookupService: LookupService,
    private assessmentService: AssessmentService) {
    this.createForm();
  }



  ngOnInit() {
    this.getAcademicData();
  }

  private createForm() {
    this.frmRequest = this.formBuilder.group({
      classroomId: [null],
      academicYear: [null],
      subjectId: [null]
    });
  }

  classroomChangeEvent(item: number) {
    this.frmRequest.get("classroomId").setValue(item);
    this.getSubjects();
  }

  generateReport() {
    if (this.frmRequest.invalid) {
      return;
    }
    const formValue = this.frmRequest.value;
    this.reportClick.emit({
      classroomId: formValue.classroomId,
      academicYear: formValue.academicYear,
      subjectId: formValue.subjectId
    });
  }

  private getAcademicData() {
    const params = {
      includeFutureYears: true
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

  private getSubjects() {
    const data = {
      classroomId: this.frmRequest.value.classroomId,
      isOptionalSubject: true
    };
    this.assessmentService.getSubjectsByClassroomId(data).subscribe((res) => {
      if (res && res.length > 0) {
        this.subjectsList = res;
      } else {
        this.subjectsList = [];
      }
    }, err => {
      this.subjectsList = [];
    });
  }
}
