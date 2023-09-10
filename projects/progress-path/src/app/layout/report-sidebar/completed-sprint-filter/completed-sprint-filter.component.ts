import { Component, OnInit,Output,EventEmitter } from '@angular/core';
import { FormGroup,FormControl, Validators } from '@angular/forms';
import { ProgressPathService } from '../../../core/service/progress-path.service';

@Component({
  selector: 'app-completed-sprint-filter',
  templateUrl: './completed-sprint-filter.component.html',
  styleUrls: ['./completed-sprint-filter.component.scss']
})
export class CompletedSprintFilterComponent implements OnInit {
  @Output()reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
  allSprints:any[]=[]
  allEmployees:any[]=[]
   sprintData:any[]=[]

  sprintForm = new FormGroup({
    employeeDept: new FormControl(null, [Validators.required]),
    sprintId: new FormControl(null,  [Validators.required]),

  });
  constructor(public api: ProgressPathService) { }

  ngOnInit(): void {
   this.getAllDepartments()
  //  this.allNewSprints()
  // this.allNewSprints()
  }
  viewSummaryReport(){
    if (this.sprintForm.invalid) {
      return;
    }
    this.reportClick.emit(this.sprintForm.value);
  }

  classroomChangedMultiple(data:any){

  }

  getAllDepartments(){
    this.api.getAllDepts().subscribe((res:any)=>{
      this.allEmployees=res
    })
  }

  sendData(data:any){
    this.api.getAllSprintsbydept(data).subscribe((res:any)=>{
      this.allSprints = res
    })
  }

  // private allNewSprints(){
  //   this.api.getAllSprints().subscribe((result:any)=>{
  //     this.allSprints=result
  //   })
  // }
  // private allNewSprints(data:any){
  //   console.log("naveen",data)
  //   this.api.getAllSprintsbydept(this.sprintForm.value.employeeDept).subscribe((res:any)=>{
  //        console.log("Ramesh",res)
  //   })
  // }

}
