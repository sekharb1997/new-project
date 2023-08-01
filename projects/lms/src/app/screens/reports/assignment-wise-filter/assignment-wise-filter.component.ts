import { EventEmitter, Output } from '@angular/core';
import { Component, OnInit, Input } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TeacherSubject, Assignment } from 'models';
import { MessageService } from 'projects/common/src/lib';
import { LookupService } from "projects/common/src/lib";
import { LmsChaptersClassroomSubjectService } from "projects/lms/src/app/core/service/lms-chapters-classroom-subject.service"
import { AssignmentService } from "projects/lms/src/app/core/service/assignment.service";
import { RoleService } from 'projects/common/src/lib';
import {AcademicSubjectsClassroomService} from  "projects/lms/src/app/core/service/academic-subject-classroom.service";
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'assignment-wise-filter',
  templateUrl: './assignment-wise-filter.component.html',
  styleUrls: ['./assignment-wise-filter.component.scss']
})
export class AssignmentWiseFilterComponent implements OnInit {

  group = new FormGroup({
    academicYear: new FormControl(null, Validators.required),
    classroomId: new FormControl(null, Validators.required),
    subjectId: new FormControl(null, Validators.required),
    chapterId: new FormControl(null, Validators.required),
    assignmentId: new FormControl(null, Validators.required),
  });

  academicYears: string[] = [];
  subjectsList: TeacherSubject[] = [];
  assignmentList: any[] = [];
  chapterList: any[] = [];
  error: string;
  
  @Output()
  reportClick: EventEmitter<Record<string, any>> = new EventEmitter();


  constructor(
    private lookupService: LookupService,
    private academicSubjectsClassroomService: AcademicSubjectsClassroomService,
    private messageService: MessageService,
    private chaptersService: LmsChaptersClassroomSubjectService,
    private spinner: NgxSpinnerService,
    private assignmentService: AssignmentService,
      private roleService: RoleService,

  ) { }

  ngOnInit(): void {
    this.getAcademicData();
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
        this.error = error;
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      }
    );
  }

  classroomChanged(item: number) {
    this.group.patchValue({
      classroomId: item,
      subjectId: null
    });
    this.subjectsList = [];
    if (this.group.value.classroomId) {
      this.getSubjects();
    }
  }

  private getSubjects() {
    const data = {
      classroomId: this.group.value.classroomId,
      academicYear: this.group.value.academicYear
      // isOptionalSubject: true
    };
    this.academicSubjectsClassroomService.getSubjectsByClassroomId(data).subscribe((res) => {
      if (res && res.length > 0) {
        this.subjectsList = res;
      } else {
        this.subjectsList = [];
      }
    }, error => {
      this.subjectsList = [];
      this.error = error;
      this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
    });
  }


  subjectChangeEvent() {
    this.group.patchValue({
      chapterId: null
    });
    this.chapterList = [];
    if (this.group.value.subjectId) {
        this.getChapters();
    }
  }

  getChapters() {
    const data = {
      classroomId: this.group.value.classroomId,
      subjectId: this.group.value.subjectId,
    };
    this.chaptersService.getChapters(data).subscribe((res) => {
        if (res && res.length > 0) {
          this.chapterList = res;
        } else {
          this.chapterList = [];
        }
      }, error => {
        this.chapterList = [];
        this.error = error;
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  chapterChangeEvent() {
    this.assignmentList = [];
    if (this.group.value.chapterId && this.group.value.academicYear) {
        this.getAssignments();
    }
  }

  academicYearChangeEvent() {
    this.assignmentList = [];
    if (this.group.value.chapterId && this.group.value.academicYear) {
        this.getAssignments();
    }
  }

  private getAssignments() {
     this.assignmentService.getAssignmentsByChapterIdForStudentWork(this.group.value.chapterId, this.group.value.academicYear).subscribe((assignments: Assignment[]) => {
        this.assignmentList = assignments;
        console.log("this.assignmentList", this.assignmentList)
    },
    error => {
        this.assignmentList = [];
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
   });
  }

  generateReport() {
    if (this.group.invalid) {
      return;
    }
    const formValue = this.group.value;
    const result: Record<string, string> = {
      academicYear: formValue?.academicYear,
      classroomId: formValue?.classroomId,
      subjectId: formValue?.subjectId,
      chapterId: formValue?.chapterId,
      assignmentId: formValue?.assignmentId
    }
    this.reportClick.emit(result);
  }

}
