import { Component, OnInit, ViewChild } from '@angular/core';
import { StudentEvaluation } from 'projects/model/enum/StudentEvaluation';
import { MarksEntryComponent } from './marks-entry/marks-entry.component';
import { ResultEntryComponent } from './result-entry/result-entry.component';
import { TeacherRemarksComponent } from './teacher-remarks/teacher-remarks.component';
import { ActivatedRoute } from '@angular/router';
import { RoleService } from 'projects/common/src/lib';

@Component({
  selector: 'app-student-evaluation',
  templateUrl: './student-evaluation.component.html',
  styleUrls: ['./student-evaluation.component.scss']
})
export class StudentEvaluationComponent implements OnInit {

  @ViewChild('marksEntryComponent') public marksEntry: MarksEntryComponent;
  @ViewChild('teacherRemarksComponent') public teacherRemarks: TeacherRemarksComponent;
  @ViewChild('resultEntryComponent') public resultEntry: ResultEntryComponent;
  //studentEvaluation: StudentEvaluation = StudentEvaluation.MarksEntry;
  studentEvaluation: string = '';
  editable: boolean = false;
  isFilledTable: boolean = false;
  queryParamObj: any;

  constructor(private activedRoute: ActivatedRoute, private roleService: RoleService) { }

  ngOnInit() {
    this.getQueryData();
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(result => {
      this.setFormData(result);
    })
  }

  private setFormData(params) {
    console.log('params.value', params.value);
    this.studentEvaluation = params.value;
    this.queryParamObj = params;
  }
  saveAll() {
    if (this.studentEvaluation === StudentEvaluation.MarksEntry) {
      this.marksEntry.save();
    } else if (this.studentEvaluation === StudentEvaluation.TeacherRemarks) {
      this.teacherRemarks.save();
    } else if (this.studentEvaluation === StudentEvaluation.ResultEntry) {
      this.resultEntry.save();
    }
  }

  makeEditable() {
    this.editable = true;
  }

  makeDisabled() {
    this.editable = false;
  }

  filledTableChanged(length) {
    if (length > 0) {
      this.isFilledTable = true;
    } else {
      this.makeDisabled();
      this.isFilledTable = false;
    }
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
