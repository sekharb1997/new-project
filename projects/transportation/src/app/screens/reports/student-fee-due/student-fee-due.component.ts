import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { CommonUtility, ExcelExportService } from 'projects/common/src/lib';
import { TransportService } from '../../../core';

@Component({
  selector: 'app-student-fee-due',
  templateUrl: './student-fee-due.component.html',
  styleUrls: ['student-fee-due.component.scss']
})
export class StudentFeeDueReportComponent implements OnInit {
  busTrips: any = [];
  studentData: any[] = [];
  tripId: any;
  total: number;
  size: number;
  page: number;
  columnMetaInfo: any;
  pageSizes = [10, 20, 50, 100];
  @ViewChild('aksharTable') table: any;

  feeSummary = [];
  feeSummaryBack = [];
  feeTerms = [];
  feeYearTerms = {};
  totalAmounts = {
    paidAmount: 0,
    finalAmount: 0,
    dueAmount: 0,
    concessionAmount: 0
  };
  feeYears: any = [];  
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
    //this.getTripwiseStudentData();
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
    this.transportService.getFeeDue(this.tripId).subscribe((result: any) => {
      this.spinner.hide();
      this.feeSummary = result;
      if (Array.isArray(result)) {
          const feeTerm = [];
          const feeYear = [];
          for (const student of result) {
            student.combinationArr = {};
            student.combinationArr[student?.student?.studentProfileId] = [];
            if (Array.isArray(student?.yearWisefeeItemList)) {
              for (const year of student?.yearWisefeeItemList) {
                feeYear.push(year?.academicYear);
                // student.feeTermDetails = {};
                student.totalDueAmount = 0;
                if (Array.isArray(year?.feeItemList)) {
                  this.feeYearTerms[year?.academicYear] = [];
                  for (const term of year?.feeItemList) {
                    this.feeYearTerms[year?.academicYear].push({
                      id: term?.feeTerm?.feeTermSetupId,
                      name: `${term?.feeHead?.headName} - ${term?.feeTerm?.termName}`,
                      amount: term?.dueAmount,
                      year: year?.academicYear,
                      studentProfileId: student?.student?.studentProfileId
                    });
                    if(term?.feeTerm?.feeTermSetupId) {
                      feeTerm.push(term?.feeTerm?.feeTermSetupId);
                    }
                    student.totalDueAmount += term?.dueAmount;
                  }
                  student.combinationArr[student?.student?.studentProfileId].push({
                    year: year?.academicYear,
                    list: year?.feeItemList,
                    totalDueAmount: student.totalDueAmount,
                  });
                }
                this.totalAmounts.dueAmount += student.totalDueAmount;
              }
              this.feeYears = [... new Set(feeYear)];
            }
          }
          this.feeTerms = [... new Set(feeTerm)];
          this.feeSummary = result;
          this.feeSummaryBack = result;
        }
    }, err => {
      this.spinner.hide();
      this.feeSummary = [];
      this.total = 0;
    });
  }

  export() {
    this.spinner.show();
    this.transportService.getFeeDue(this.tripId).subscribe((result: any) => {
      this.spinner.hide();
      this.exportService.exportAsExcelFileUsingTableDOM('transport_fee_due', "Transport Fee Due Report");
    }, err => {
      this.spinner.hide();
    });
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }

  get visibleColumnCount() {
    if (this.columnMetaInfo?.length) {
      return this.columnMetaInfo.filter(column => column?.isVisible).length + 1;
    }
    return 1;
  }

}
