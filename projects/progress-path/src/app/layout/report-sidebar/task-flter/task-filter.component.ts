import { Component, OnInit, Output,EventEmitter } from '@angular/core';
import { FormGroup,FormControl,Validators } from '@angular/forms';
import { ProgressPathService } from '../../../core/service/progress-path.service';

@Component({
  selector: 'app-task-filter',
  templateUrl: './task-filter.component.html',
  styleUrls: ['./task-filter.component.scss']
})
export class TaskFilterComponent implements OnInit {
  @Output()reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
  allEmployees=[];
  allSprints:[]
  groupByList = [{
    value: 'CLASSROOM_WISE',
    label: 'Classroom Wise'
  }, {
    value: 'SCHOOL_WISE',
    label: 'School Wise'
  }];

  filterForm = new FormGroup({
    employeeProfileId: new FormControl(null, [Validators.required]),
    sprintId: new FormControl(null,  [Validators.required]),
    // classroomIdList: new FormControl(null)
  });

  constructor(public api: ProgressPathService) { 
   
  }

  ngOnInit(): void {
      this.getALLEmp()
      this.allNewSprints()
      console.log(this.filterForm.value)
  }


  
  private getALLEmp(){
  
  this.api.getAllEmployees().subscribe(
    (result:any) => {
      console.log(result)
      this.allEmployees=result;
    },
    (error) => {
      this.allEmployees = [];
    }
  );
  }

  private allNewSprints(){
    this.api.getAllSprints().subscribe((res:any)=>{
      console.log(res)
      this.allSprints=res
    })
  }

  viewSummaryReport() {
    console.log(this.filterForm)
    if (this.filterForm.invalid) {
      return;
    }
    this.reportClick.emit(this.filterForm.value);
  }
}
