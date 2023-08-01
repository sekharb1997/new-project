import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { CommonUtility, ExcelExportService } from 'projects/common/src/lib';
import { TransportService } from '../../../core';

@Component({
  selector: 'app-stopwise-student',
  templateUrl: './stopwise-student-count.component.html',
  styleUrls: ['./stopwise-student-count.component.scss']
})
export class StopwiseStudentCountReportComponent implements OnInit {
  data: any[] = [];

  total: number;
  size: number;
  page: number;
  columnMetaInfo: any;
  pageSizes = [10, 20, 50, 100];
  @ViewChild('aksharTable') table: any;

  constructor(
    private transportService: TransportService,
    private activedRoute: ActivatedRoute,
    private exportService: ExcelExportService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService
  ) {

  }

  ngOnInit() {
    this.getStopwiseStudentData();
  }
  getStopwiseStudentData() {
    this.spinner.show();
    this.transportService.getStopwiseStudentCount().subscribe((result: any) => {
      this.spinner.hide();
      this.data = result;
      this.total = result.length;
    }, err => {
      this.spinner.hide();
      this.data = [];
      this.total = 0;
    });
  }

  export() {
    this.spinner.show();
    this.transportService.getStopwiseStudentCount().subscribe((result: any) => {
      this.spinner.hide();
      this.exportService.exportAsExcelFileUsingTableDOM("stopwise-student-report","Stopwise Student Count Report");
    }, err => {
      this.spinner.hide();
    });
  }
}
