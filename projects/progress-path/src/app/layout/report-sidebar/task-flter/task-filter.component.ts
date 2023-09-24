import { Component, OnInit, Output,EventEmitter } from '@angular/core';
import { FormGroup,FormControl,Validators } from '@angular/forms';
import { ProgressPathService } from '../../../core/service/progress-path.service';
import { Employee } from 'models';
import { EmployeeService } from '@hr-core';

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

  constructor(public progresspathService: ProgressPathService, 
    public hrService: EmployeeService) { 
   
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

  public changeEmployee(){
    const employeeProfileId = this.filterForm.value['employeeProfileId'];
   console.log("id " ,employeeProfileId);
    const filter=  this.allEmployees.filter( emp => {
      return emp.employeeProfileId == employeeProfileId });
      console.log('filter'+JSON.stringify(filter))
    this.empDept = filter[0]['department'];
    this.allNewSprints();
  }


  private allNewSprints(){
    this.progresspathService.getAllSprintsData(this.empDept).subscribe((res:any)=>{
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
