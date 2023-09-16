import { Component, OnInit,ViewChild, TemplateRef } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ProgressPathService } from '../../../core/service/progress-path.service';
import * as moment from 'moment';
import { FormBuilder, FormGroup } from '@angular/forms';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { DefaultDateOption } from 'projects/common/src/lib';
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ExcelExportService, LookupService } from 'projects/common/src/lib';



@Component({
  selector: 'app-compleated-task-report',
  templateUrl: './compleated-task-report.component.html',
  styleUrls: ['./compleated-task-report.component.scss']
})
export class CompleatedTaskReportComponent implements OnInit {
  searchStr:any;
  modalRef: BsModalRef;
  columnMetaInfo: any[]=[];
  getRowClass:any;
  reportData:any;
  loading:boolean;
  search:any;
  total:number;
  filterForm: FormGroup;
  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption,
};
  @ViewChild('filterModal') filterModal: TemplateRef<any>;
  constructor(private modalService: BsModalService,
    private progressService: ProgressPathService,
    private exportService: ExcelExportService,
    private formBuilder : FormBuilder) { }

  ngOnInit(): void {
    this.filterForm = this.formBuilder.group({
      title: [null],
      assignedTo: [null],
      dueDate: [null]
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
      console.log('ji')
      if (true) {
          if (this.searchStr) {
              this.progressService.searchData(this.searchStr).subscribe((result:any) => {
                 this.reportData = result;
                 console.log(this.reportData)
              }, err => {
                 
              });
          } else {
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
    this.exportService.exportAsExcelFileUsingTableDOM('emp_summery', "due_overdue_summary");
  }
 

  setColumnConfig(column) {
    this.columnMetaInfo = column;
    console.log(this.columnMetaInfo)
  }
}
