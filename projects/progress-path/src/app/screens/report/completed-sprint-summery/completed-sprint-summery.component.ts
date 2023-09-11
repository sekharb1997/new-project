import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl,Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ProgressPathService } from '../../../core/service/progress-path.service';


@Component({
  selector: 'app-completed-sprint-summery',
  templateUrl: './completed-sprint-summery.component.html',
  styleUrls: ['./completed-sprint-summery.component.scss']
})
export class CompletedSprintSummeryComponent implements OnInit {

  getRowClass:any;
  sprintReport:any;
  loading:boolean;
  search:any;
  total:number;


  allDepts:any[]=[];
  allSprints:any[]=[];
   newSprintId:any;
   columnMetaInfo: any[]=[];

   sprintForm = new FormGroup({
    employeeDept: new FormControl(null, [Validators.required]),
    sprintId: new FormControl(null,  [Validators.required]),

  });

  constructor( private activedRoute: ActivatedRoute,
    private api: ProgressPathService
    ) { 

  }

  ngOnInit(): void {
    this.getQueryData()
  }

  download(){

  }

  private getQueryData(){
    this.activedRoute.queryParams.subscribe((params:any)=>{
      this.sprintForm.patchValue({
        employeeDept: params.employeeDept,
        sprintId: params.sprintId,
      });
      this.newSprintId=params.sprintId
      this.api.getALlTaskBySprint(this.newSprintId).subscribe((res:any)=>{
          this.sprintReport= res;
      })
    })
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }

  viewSummaryReport(){

  }
  onGroupChange(){
  
  }
  setPage(data){
  
  }
  onSort(data){
    
  }
  onSelect(data){
  
  }
  sendSummaryReport(){
    
  }
}
