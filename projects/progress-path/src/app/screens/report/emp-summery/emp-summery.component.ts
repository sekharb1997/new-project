import { Component, OnInit } from '@angular/core';
import { ProgressPathService } from '../../../core/service/progress-path.service';
import { FormBuilder,FormGroup,FormControl,Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { NgxSpinnerService } from "ngx-spinner";
import { ExcelExportService, LookupService } from 'projects/common/src/lib';

@Component({
  selector: 'app-emp-summery',
  templateUrl: './emp-summery.component.html',
  styleUrls: ['./emp-summery.component.scss']
})
export class EmpSummeryComponent implements OnInit {

  getRowClass:any;
  academicYearData:any;
  loading:boolean;
  search:any;
  total:number;


  allEmployees:any;
  allSprints:any;
  columnMetaInfo: any[]=[];
    department: string;
    sprintId: number;
    empId:number;

  filterForm = new FormGroup({
    fullName: new FormControl(null, [Validators.required]),
    sprintName: new FormControl(null, [Validators.required]),
    department: new FormControl(null)
  });

  constructor(
    public api: ProgressPathService,
    private activedRoute: ActivatedRoute,
    private exportService: ExcelExportService,
    private spinner: NgxSpinnerService, 
    ) { }

  ngOnInit(): void {
    this.getEmpData()
    this.getQueryData()
    this.getALLEmp();
    this.allNewSprints()
    this.getAllEmpWithId()
  }

  private getQueryData(){
        //  this.loading = true;
        //  this.spinner.show();
        this.activedRoute.queryParams.subscribe((res:any)=>{
          console.log("Kotta",res)
        this.department=res.department
        this.empId=res.employeeProfileId
        this.sprintId=res.sprintId
        this.api.getAllEmpData(this.department,this.sprintId,this.empId).subscribe((result:any)=>{
         this.academicYearData=result
         this.total=result.length
         this.spinner.hide();
        }, () => {
            this.loading = false;
            this.spinner.hide();
          this.filterForm.patchValue({
           
          });
         })
    })
  }
 
   
  private getALLEmp(){
  
    this.api.getAllEmployees().subscribe(
      (result:any) => {
        this.allEmployees=result;
      },
      (error) => {
        this.allEmployees = [];
      }
    );
    }

    private getAllEmpWithId(){
        this.api.getEmployeeById(this.empId).subscribe((body:any)=>{
                console.log("Naveen",body)
        })
    }
  
    private allNewSprints(){
      this.api.getAllSprints().subscribe((res:any)=>{
        this.allSprints=res
      })
    }

  private getEmpData() {
    this.api.getAllEmployees().subscribe(
      (result:any) => {
        this.allEmployees=result;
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
    this.exportService.exportAsExcelFileUsingTableDOM('emp_summery', "Student Fee Summary Report");

}

viewSummaryReport(){
  if (this.filterForm.invalid) {
    return;
  }
  const filteredEmployees = this.allEmployees.filter((name: any) => {
    return name.employeeProfileId === this.filterForm.value.employeeProfileId;
  });
  this.filterForm.value['department']= filteredEmployees[0].department
  }
onGroupChange(){

}
setPage(data){

}
onSort(data){
  
}
onSelect(data){

}
}
