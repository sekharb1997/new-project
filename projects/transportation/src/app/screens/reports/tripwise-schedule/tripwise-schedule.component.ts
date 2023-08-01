import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { CommonUtility, ExcelExportService } from 'projects/common/src/lib';
import { TransportService } from '../../../core';

@Component({
  selector: 'app-tripwise-schedule',
  templateUrl: './tripwise-schedule.component.html',
  styleUrls: ['./tripwise-schedule.component.scss']
})
export class TripwiseScheduleReportComponent implements OnInit {
  busTrips: any = [];
  scheduleData: any[] = [];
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
    this.getTripwiseScheduleData();
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(result => {
      this.tripId = parseInt(result['tripId']);
      this.getTripwiseScheduleData();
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
    this.scheduleData = [];
    this.getTripwiseScheduleData();
  }

  getTripwiseScheduleData() {
    if (this.tripId == null || this.tripId == '') {
      this.toaster.error("Error", "Please select trip");
      return;
    }
    this.spinner.show();
    this.transportService.getTripSchedule(this.tripId).subscribe((result: any) => {
      this.spinner.hide();
      this.scheduleData = result;
      this.total = result.length;
    }, err => {
      this.spinner.hide();
      this.scheduleData = [];
      this.total = 0;
    });
  }

  export() {
    this.spinner.show();
    this.transportService.getTripSchedule(this.tripId).subscribe((result: any) => {
      this.spinner.hide();
      this.exportService.exportAsExcelFileUsingTableDOM("tripwise-schedule","Bus Trip Schedule Report");
      
    }, err => {
      this.spinner.hide();
    });
  }
}
