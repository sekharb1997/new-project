import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Exam } from 'models';
import { LookupService, MessageService } from 'projects/common/src/lib';
import { CommonUtility } from 'projects/common/src/lib/utilities/common';

@Component({
  selector: 'app-evaluation-filter',
  templateUrl: './evaluation-filter.component.html',
  styleUrls: ['./evaluation-filter.component.scss']
})
export class EvaluationFilterComponent implements OnInit {

  group = new FormGroup({
    classroomId: new FormControl(null),
    examId: new FormControl(null)
  });
  @Input() queryParamObj: any;
  @Output() filter: EventEmitter<any> = new EventEmitter();
  error: string;
  examList: Exam[] = [];

  constructor(
    private lookupService: LookupService,
    private messageService: MessageService
  ) { }

  ngOnInit(): void {
    console.log('this.queryParamObj EvaluationFilterComponent', this.queryParamObj);
    if ((!CommonUtility.isEmpty(this.queryParamObj))) {
      this.setFormData(this.queryParamObj);
    }
  }


  private setFormData(params) {
    let temp = {
      classroomId: params.classroomId,
      examId: params.examId,
    }
    this.group.patchValue(temp);
    this.filterChanged();
  }

  classroomChanged(item: number) {
    this.group.patchValue({
      classroomId: item,
      examId: null
    });
    this.getExamination();
  }

  private getExamination() {
    this.lookupService.getExamination(this.group.value.classroomId).subscribe((result: Exam[]) => {
      this.examList = result;
    }, error => {
      this.examList = [];
      this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
    })
  }

  filterChanged() {
    this.filter.emit(this.group.value);
  }

}
