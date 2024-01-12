import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormControl,Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ProgressPathService } from '../../../core/service/progress-path.service';
import { CommonUtility, ExcelExportService, LookupService } from 'projects/common/src/lib';



@Component({
  selector: 'app-completed-sprint-summery',
  templateUrl: './completed-sprint-summery.component.html',
  styleUrls: ['./completed-sprint-summery.component.scss']
})
export class CompletedSprintSummeryComponent implements OnInit {

  getRowClass:any;
  sprintReport:any = [];
  loading:boolean;
  search:any;
  total:number;
  empDeptName:any
  empSprintId:any;
  allEmployees:any;
  allDepts:any[]=[];
  allSprints:any[]=[];
   newSprintId:any;
   columnMetaInfo: any[]=[];

   @ViewChild('aksharTable') table: any;

   sprintForm = new FormGroup({
    employeeDept: new FormControl(null, [Validators.required]),
    sprintId: new FormControl(null,  [Validators.required]),

  });

  constructor( private activedRoute: ActivatedRoute,
    private api: ProgressPathService,
    private exportService: ExcelExportService
    ) { 

  }

  ngOnInit(): void {
    this.getQueryData();
    this.getAllDepartments();
  }

  private getAllDepartments(){
    this.api.getAllDepts().subscribe((res:any)=>{
      this.allEmployees=res;
    })
  }

  getSprintsByDepartment(departmentName: string){
    this.resetSprint();
    this.api.getAllSprintsbydept(departmentName).subscribe((res:any)=>{
      this.allSprints = res
    });
  }

  private resetSprint() {
    this.allSprints = [];
    this.sprintForm.get('sprintId').patchValue(null);
  }

  getSprintReport() {
    this.sprintReport = [];
    this.api.getALlTaskBySprint(this.sprintForm.value?.employeeDept, this.sprintForm.value?.sprintId).subscribe((res:any)=>{
      this.sprintReport= res;
    })
  }

  download(){
    const data = CommonUtility.exportExcelDataGenerator(this.sprintReport, this.columnMetaInfo);
    this.exportService.exportAsExcelFile(data, "Completed Sprint Report");
  }

  private getQueryData(){
    this.activedRoute.queryParams.subscribe((params:any)=>{
      this.empDeptName = params.employeeDept
      this.getSprintsByDepartment(this.empDeptName);
      this.empSprintId = params.sprintId
      this.sprintForm.patchValue({
        employeeDept: params.employeeDept,
        sprintId: +params.sprintId,
      });
      this.newSprintId=params.sprintId;
      this.getSprintReport();
    })
    
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }

}
