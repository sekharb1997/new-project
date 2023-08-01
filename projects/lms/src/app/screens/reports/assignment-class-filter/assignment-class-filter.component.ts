import { EventEmitter, Output } from '@angular/core';
import { Component, OnInit, Input } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MessageService } from 'projects/common/src/lib';
import { LookupService } from "projects/common/src/lib";
import {TeacherAssignmentsReportsService} from "../../../core/service/teacher-assignments-reports.service";


@Component({
  selector: 'assignment-class-filter',
  templateUrl: './assignment-class-filter.component.html',
  styleUrls: ['./assignment-class-filter.component.scss']
})
export class AssignmentClassFilterComponent implements OnInit {
  group = new FormGroup({
    academicYear: new FormControl(null, Validators.required),
    classroomId: new FormControl(null, Validators.required),

  });

  academicYears: string[] = [];
  error: string;
  teacherData: any;

  @Output()
  reportClick: EventEmitter<Record<string, any>> = new EventEmitter();


  constructor(
    private lookupService: LookupService,
    private messageService: MessageService,
    private teacherAssignmentsReportsService: TeacherAssignmentsReportsService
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
    });

  }

  generateReport() {
    if (this.group.invalid) {
      return;
    }
    const formValue = this.group.value;
    const result: Record<string, string> = {
      academicYear: formValue?.academicYear,
      classroomId: formValue?.classroomId
    }
    this.reportClick.emit(result);
  }

}
