import { Component, OnInit } from '@angular/core';
import { ProgressPathService } from '../../../core/service/progress-path.service';
import { ExcelExportService, LookupService } from 'projects/common/src/lib';

@Component({
  selector: 'app-due-overdue-summery',
  templateUrl: './due-overdue-summery.component.html',
  styleUrls: ['./due-overdue-summery.component.scss']
})
export class DueOverdueSummeryComponent implements OnInit {

  allDue: any[]=[]

  

  constructor(private api: ProgressPathService,private exportService: ExcelExportService) { }

  ngOnInit(): void {
   this.getDueAndOverDue()
  }

  private getDueAndOverDue(){
    this.api.allDueandOverDue().subscribe((res:any)=>{
      this.allDue=res;
    })
  }

  
  download(){
    this.exportService.exportAsExcelFileUsingTableDOM('due_overdue_summary', "Department wise Due Report");
  }
  setColumnConfig($event){

  }
}
