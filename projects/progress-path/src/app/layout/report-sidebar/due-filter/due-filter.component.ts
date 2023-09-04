import { Component, OnInit } from '@angular/core';
import { FormGroup,Validators, FormControl } from '@angular/forms';


@Component({
  selector: 'app-due-filter',
  templateUrl: './due-filter.component.html',
  styleUrls: ['./due-filter.component.scss']
})
export class DueFilterComponent implements OnInit {
  academicYears: string[] = [];
  groupByList = [{
    value: 'CLASSROOM_WISE',
    label: 'Classroom Wise'
  }, {
    value: 'SCHOOL_WISE',
    label: 'School Wise'
  }];
  filterForm = new FormGroup({
    academicYear: new FormControl(null, [Validators.required]),
    requestType: new FormControl(null,  [Validators.required]),
    classroomIdList: new FormControl(null)
  });

  constructor() { 

  }

  ngOnInit(): void {

  }
  viewSummaryReport(){

  }
}
