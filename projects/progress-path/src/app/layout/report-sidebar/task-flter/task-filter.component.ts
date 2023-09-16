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
  @Output() close:EventEmitter<Record<string, any>> = new EventEmitter();

  allEmployees=[];
  allSprints:[]
  empDept: any;
 

  filterForm = new FormGroup({
    employeeProfileId: new FormControl(null, [Validators.required]),
    sprintId: new FormControl(null,  [Validators.required]),
    department: new FormControl(null)
  });

  constructor(public progresspathService: ProgressPathService, ) { 
   
  }

  ngOnInit(): void {
      this.getALLEmp()
      this.allNewSprints()
  }


  
  private getALLEmp(){
  this.progresspathService.getAllEmployees().subscribe(
    (result:any) => {
      this.allEmployees=result;
    },
    (error) => {
      this.allEmployees = [];
    }
  );
  }

  private allNewSprints(){
    this.progresspathService.getAllSprints().subscribe((res:any)=>{
      this.allSprints=res
    })
  }

  viewSummaryReport() {
    if (this.filterForm.invalid) {
      return;
    }
    const filteredEmployees = this.allEmployees.filter((name: any) => {
      return name.employeeProfileId === this.filterForm.value.employeeProfileId;
    });
    this.filterForm.value['department']= filteredEmployees[0].department
    this.reportClick.emit(this.filterForm.value);
    this.close.emit()
  }
}
