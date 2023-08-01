import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { CommonUtility, ExcelExportService } from 'projects/common/src/lib';
import { TransportService } from '../../../core';

@Component({
  selector: 'app-stopwise-student',
  templateUrl: './stopwise-student.component.html',
  styleUrls: ['./stopwise-student.component.scss']
})
export class StopwiseStudentReportComponent implements OnInit {
  busStopsList: any = [];
  studentData: any[] = [];
  busStopId: any;
  routeType: any;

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
    this.getQueryData();
    this.getAllBusStopsNoPage();
    this.getStopwiseStudentData();
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(result => {
      this.busStopId = parseInt(result['busStopId']);
      this.routeType = result['routeType'];
      this.getStopwiseStudentData();
    })
  }

  getAllBusStopsNoPage() {
    this.spinner.show();
    this.transportService.getAllBusStopsNoPage().subscribe((response) => {
      this.spinner.hide();
      this.busStopsList = response;

    }, error => {
      this.spinner.hide();
    });
  }

  selectedPageChange = (): void => {
    this.studentData = [];
    this.getStopwiseStudentData();
  }

  getStopwiseStudentData() {
    if (this.routeType == null || this.routeType == '') {
      this.toaster.error("Error", "Please select route type");
      return;
    }
    if (this.busStopId == null || this.busStopId == '') {
      this.toaster.error("Error", "Please select bus stop");
      return;
    }
    const params = {
      routeType: this.routeType,
      busStopId: this.busStopId
    }
    this.spinner.show();
    this.transportService.getAllStudentByStopReport(params).subscribe((result: any) => {
      this.spinner.hide();
      this.studentData = result;
      this.total = result.length;
    }, err => {
      this.spinner.hide();
      this.studentData = [];
      this.total = 0;
    });
  }

  export() {
    const params = {
      routeType: this.routeType,
      busStopId: this.busStopId
    }
    this.spinner.show();
    this.transportService.getAllStudentByStopReport(params).subscribe((result: any) => {
      this.spinner.hide();
      const data = CommonUtility.exportExcelDataGenerator(result, this.columnMetaInfo);
      this.exportService.exportAsExcelFile(data, "Stopwise Student Report");
    }, err => {
      this.spinner.hide();
    });
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }
}
