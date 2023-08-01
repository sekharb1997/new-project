import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { CommonUtility, ExcelExportService } from 'projects/common/src/lib';
import { TransportService } from '../../../core';

@Component({
  selector: 'app-tripwise-student',
  templateUrl: './tripwise-student.component.html',
  styleUrls: ['./tripwise-student.component.scss']
})
export class TripwiseStudentReportComponent implements OnInit {
  busTrips: any = [];
  studentData: any[] = [];
  tripId: any;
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
    this.getAllBusTrips();
    this.getTripwiseStudentData();
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(result => {
      this.tripId = parseInt(result['tripId']);
      this.getTripwiseStudentData();
    })
  }

  getAllBusTrips() {
    this.busTrips = [];
    this.spinner.show();
    this.transportService.getAllBustrip().subscribe((response) => {
      this.spinner.hide();
      this.busTrips = response;
    }, error => {
      this.spinner.hide();
    });
  }

  selectedPageChange = (): void => {
    this.studentData = [];
    this.getTripwiseStudentData();
  }

  getTripwiseStudentData() {
    if (this.tripId == null || this.tripId == '') {
      this.toaster.error("Error", "Please select trip");
      return;
    }
    this.spinner.show();
    this.transportService.getAllStudentByTripReport(this.tripId).subscribe((result: any) => {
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
    this.spinner.show();
    this.transportService.getAllStudentByTripReport(this.tripId).subscribe((result: any) => {
      this.spinner.hide();
      const data = CommonUtility.exportExcelDataGenerator(result, this.columnMetaInfo);
      this.exportService.exportAsExcelFile(data, "Tripwise Student Report");
    }, err => {
      this.spinner.hide();
    });
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }
}
