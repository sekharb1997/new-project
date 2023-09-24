import { Component, OnInit } from '@angular/core';
import { ProgressPathService } from '../../../core/service/progress-path.service';
import { FormBuilder,FormGroup,FormControl,Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { NgxSpinnerService } from "ngx-spinner";
import { CommonUtility, ExcelExportService, LookupService } from 'projects/common/src/lib';
import { EmployeeService } from '@hr-core';

@Component({
  selector: 'app-emp-summery',
  templateUrl: './emp-summery.component.html',
  styleUrls: ['./emp-summery.component.scss']
})
export class EmpSummeryComponent implements OnInit {
  empForm: FormGroup
  getRowClass:any;
  empTaskReport:any;
  loading:boolean;
  search:any;
  total:number;
  newSprints:any[]=[]

  allEmployees:any;
  allSprints:any;
  columnMetaInfo: any[]=[];

  department: string;
  sprintId: number;
  empId:number;



  constructor(
    public api: ProgressPathService,
    private activedRoute: ActivatedRoute,
    private exportService: ExcelExportService,
    private spinner: NgxSpinnerService, 
    private fb: FormBuilder,
    private hrService : EmployeeService
    ) {
      this.createForm()
     }

  ngOnInit(): void {
    this.getEmpData();
    this.getQueryData();
    this.allNewSprints();
    
  }


   private createForm(){
    this.empForm = this.fb.group({
      employeeProfileId:[null, Validators.required],
      sprintId: [null, Validators.required],
    });
   }


  private getQueryData(){
        this.loading = true;
        this.spinner.show();
        this.activedRoute.queryParams.subscribe((res:any)=>{
          console.log("paradata",res)
          
        this.department=res.department;
        this.empId=res.employeeProfileId;
        this.sprintId=res.sprintId;
        this.setFormData();
        this.sendSummaryReport();
    })
  }

  private setFormData(){
      const data = {
        
      }
      this.empForm.patchValue( {sprintId :parseInt(this.sprintId.toString(),10),
        employeeProfileId : parseInt(this.empId.toString(),10)});
        console.log("form value"+JSON.stringify(this.empForm.value))
  }
 

  
    private allNewSprints(){
      this.api.getAllSprintsData(this.department).subscribe((res:any)=>{
        this.allSprints=res;
      //  const newSprintId= this.newSprints[0].sprintName
      })
    }

    public changeEmployee(){
      const employeeProfileId = this.empForm.value['employeeProfileId'];
        this.hrService.get(employeeProfileId).subscribe((res) => {
          this.department = res['department']
        })
    }

  private getEmpData() {
    this.api.getAllEmployees().subscribe(
      (result:any) => {
        this.allEmployees=result;
        // this.empForm.get('fullName').setValue(+this.empId)
      },
      (error) => {
        this.allEmployees = [];
      }
    );
}

setColumnConfig(column) {
  this.columnMetaInfo = column;
}

download(){
  const data = CommonUtility.exportExcelDataGenerator(this.empTaskReport, this.columnMetaInfo);
  this.exportService.exportAsExcelFile(data, "Employee Taskwise Summary");
}

viewSummaryReport(){
  if (this.empForm.invalid) {
    return;
  }
  const filteredEmployees = this.allEmployees.filter((name: any) => {
    return name.employeeProfileId === this.empForm.value.employeeProfileId;
  });
  this.empForm.value['department']= filteredEmployees[0].department
  }


sendSummaryReport(){
  this.api.getAllEmpData(this.department,this.sprintId,this.empId).subscribe((result:any)=>{  
          
    this.empTaskReport=result
    this.total=result.length
    this.spinner.hide();
   }, () => {
       this.loading = false;
       this.spinner.hide();
    })
}

}
