import { Component, OnInit } from "@angular/core";
import { ProgressPathService } from "../../../core/service/progress-path.service";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { ExcelExportService, LookupService,CommonUtility } from 'projects/common/src/lib';

@Component({
    selector:"allocation-report",    
    templateUrl: './allocation-report.component.html',
    styleUrls: ['./allocation-report.component.scss']
})
export class AllocationReportComponent implements OnInit
{
    allDepartments:any = [];
    allocationForm:FormGroup;
    allSprints:any = [];
    allocationData: any = [];
    columnMetaInfo: any[]=[];
    
    constructor(private progressPathService: ProgressPathService,
        private formBuilder : FormBuilder,
        private activatedRoute : ActivatedRoute,
        private exportService : ExcelExportService)
    {
        this.createForm();
    }
    ngOnInit(): void {
       this.getDepartments();
       this.getQueryData();
    }

    private getQueryData() {
        this.activatedRoute.queryParams.subscribe(result => {
            this.setFormData(result);
        })
    }

    private setFormData(params)
    {
        this.sendData(params.department);
        this.allocationForm.patchValue({department : params.department,
        sprintId: parseInt(params.sprintId.toString())});
    }
    getDepartments()
    {
        this.progressPathService.getDepartments().subscribe((response) => {
            this.allDepartments = response;
        });
    }

    createForm()
    {
        this.allocationForm = this.formBuilder.group({
            department : [null,Validators.required],
            sprintId : [null,Validators.required]
        })
    }
    sendData(data:any){
        this.progressPathService.getAllSprintsData(data).subscribe((res) => {
            this.allSprints = res;
        })

      }
      getAllocationReport()
      {
        const object = this.allocationForm.value;
        const department = this.allocationForm.get('department').toString();
        this.progressPathService.getAllocationReport(object.sprintId,object.department).subscribe((response) => {
                this.allocationData = response;
        })
      }
    
    setColumnConfig(column) {
        this.columnMetaInfo = column;
      }

      download(){
        const data = CommonUtility.exportExcelDataGenerator(this.allocationData, this.columnMetaInfo);
        this.exportService.exportAsExcelFile(data, "Completed Sprint Summary");
      }
 
}