import { Component, OnInit,ViewChild, TemplateRef } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ProgressPathService } from '../../../core/service/progress-path.service';
import * as moment from 'moment';
import { FormBuilder, FormGroup } from '@angular/forms';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { DefaultDateOption } from 'projects/common/src/lib';
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ExcelExportService, LookupService,CommonUtility } from 'projects/common/src/lib';
import { EmployeeService } from "@hr-core";



@Component({
  selector: 'app-compleated-task-report',
  templateUrl: './compleated-task-report.component.html',
  styleUrls: ['./compleated-task-report.component.scss']
})
export class CompleatedTaskReportComponent implements OnInit {
  searchStr:any;
  modalRef: BsModalRef;
  employees:any = [];
  isFormSubmitted: boolean;
  columnMetaInfo: any[]=[];
  getRowClass:any;
  reportData:any = [];
  loading:boolean;
  total:number;
  search:any;
  filterForm: FormGroup;
  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption,
};
  @ViewChild('filterModal') filterModal: TemplateRef<any>;
  constructor(private modalService: BsModalService,
    private progressService: ProgressPathService,
    private exportService: ExcelExportService,
    private employeeService : EmployeeService,
    private formBuilder : FormBuilder) { }

  ngOnInit(): void {
    this.allEmployees()
    this.filterForm = this.formBuilder.group({
      title: [null],
      assignedTo: [null],
      dueDate: [null],
      taskId: [null]
  });

  }
  
  openSearch() {
    const initialState = {};
    // this.filterForm.reset();
    this.modalRef = this.modalService.show(this.filterModal, { initialState, class: "modal-lg" });
}


    searchEmployee(){

    }
    getSearch(event) {
      if(event.keyCode === 13)

      {
          if (this.searchStr) {
            console.log(this.searchStr)
              this.progressService.searchData(this.searchStr).subscribe((result:any) => {
                 this.reportData = result;
              }, err => {
              });
          } 
      }
  }

  
  searchData() {
    this.searchStr = '';
    if (this.filterForm.value['dueDate']) {
        this.filterForm.get('dueDate').setValue(moment(this.filterForm.value['dueDate']).format('YYYY-MM-DD'));
    }
    this.progressService.searchPopup(this.filterForm.value).subscribe((res:any)=>{
      this.reportData=res;
    })
    this.modalRef.hide();
}


  download(){
    debugger;
    const data = CommonUtility.exportExcelDataGenerator(this.reportData, this.columnMetaInfo);
    this.exportService.exportAsExcelFile(data, "Completed Task Report");
  }

 
  allEmployees()
  {
      this.employeeService.getAllEmployees().subscribe((response) => {

          this.employees = response;
      })
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }
}
