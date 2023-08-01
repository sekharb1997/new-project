import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CommonConstant, FinanceService } from '@finance-core';
import * as moment from 'moment';
import { NgxSpinnerService } from 'ngx-spinner';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { CommonUtility, DefaultDateOption, ExcelExportService, LookupService } from 'projects/common/src/lib';
import { ConcessionSummary } from 'projects/model/concession';

@Component({
  selector: 'app-concession-report',
  templateUrl: './concession-report.component.html',
  styleUrls: ['./concession-report.component.scss']
})
export class ConcessionReportComponent implements OnInit {

  summary: any;
  academicYears: string[] = [];
  columnMetaInfo: any[];
  filterForm = new FormGroup({
    academicYear: new FormControl(null, [Validators.required]),
  });
  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption,
  };
  list: any[] = [];
  loading: boolean;
  search: { [key: string]: any } = {
    // orderBy: "paymentId",
    direction: "desc",
    size: CommonConstant.defaultPageSize,
    page: 0
  };
  total: number;
  selectedCode: string = null;
  pageSizes = [10, 20, 50, 100];
  selectedPageSize = 10;
  @ViewChild('aksharTable') table: any;

  constructor(
    private financeService: FinanceService,
    private exportService: ExcelExportService,
    private spinner: NgxSpinnerService,
    private activedRoute: ActivatedRoute,
    private lookupService: LookupService
  ) { }

  ngOnInit(): void {
    this.getAcademicYears();
    this.getQueryData();
  }

  selectedPageChange = (): void => {
    this.list = [];
    this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
    this.getFeeDetailsByConcessionCode();
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(params => {
      this.filterForm.patchValue({
        academicYear: params.academicYear
      });
      this.getSummary();
    });
  }

  getAcademicYears() {
    const params = {
      includeFutureYears: false
    };
    this.lookupService.getAcademicYearsWithParam(params).subscribe(
      (result) => {
        this.academicYears = result;
      },
      (error) => {
        this.academicYears = [];
      }
    );
  }

  getSummary() {
    if (this.filterForm.invalid) {
      return;
    }

    this.spinner.show();
    this.financeService.getFeeConcessionSummary(this.filterForm.value.academicYear).subscribe(
      (result) => {
        this.summary = result;
        if(this.summary && this.summary.length > 0) {
          this.summary.forEach(item=> {
            let color = Math.floor(0x1000000 * Math.random()).toString(16);
            item['color'] = '#' + ('000000' + color).slice(-6);
            // item['color'] = "#" + ((1<<24)*Math.random() | 0).toString(16);
          });
        }
        this.spinner.hide();
        this.filter();
      },
      (error) => {
        this.summary = null;
        this.spinner.hide();
      }
    );
  }

  private getFeeDetailsByConcessionCode() {
    if (this.filterForm.invalid) {
      return;
    }

    this.spinner.show();
    const data = {
      academicYear: this.filterForm.value.academicYear
    };
    if (this.selectedCode) {
      data['concessionCode'] = this.selectedCode;
    }
    const searchParams = Object.assign(this.search, data);
    this.financeService.getFeeDetailsByConcessionCode(searchParams).subscribe(
      (result) => {
        this.total = result.totalElements;
        this.list = result.content;
        const responseLength = result.content.length;
        if (responseLength === (this.selectedPageSize ?? 10)) {
          this.pageSizes = [10, 20, 50, 100];
          this.selectedPageSize = responseLength;
        } else {
          this.pageSizes = [10, 20, 50, 100, responseLength];
          this.selectedPageSize = responseLength;
        }
        this.loading = false;
        this.spinner.hide();
      },
      (error) => {
        this.list = [];
        this.loading = false;
        this.spinner.hide();
      }
    );
  }

  summaryClicked(code) {
    this.selectedCode = code;
    this.filter();
  }

  private filter() {
    this.setPage({ offset: 0 });
  }

  download() {
    const searchParams = {
      size: this.total,
      page: 0,
      academicYear: this.filterForm.value.academicYear,
    };
    if (this.selectedCode) {
      searchParams['concessionCode'] = this.selectedCode;
    }
    this.financeService.getFeeDetailsByConcessionCode(searchParams).subscribe((result) => {
      const data: any[] = result['content'].map((x, index) => {
        const courseName = x["student"]["classroom"]["courseName"] ? x["student"]["classroom"]["courseName"] : '';
        const classroom = x["student"]["classroom"]["classroomName"] ? x["student"]["classroom"]["classroomName"] : '';
        const temp = {
          "S.No": index + 1,
          "Student Name": x["student"]["firstName"] + " " + x["student"]["lastName"],
          "Roll Number": x["student"]["rollNbr"],
          "Admission Number": x["student"]["admissionNumber"],
          "Class": courseName + " " + classroom,
          "Concession Code": x["concessionCode"],
          "Concession Amount": x["concessionAmount"],
        };
        return temp;
      });
      this.exportService.exportAsExcelFile(data, "Fee Detail By Concession");
    });
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }

  setPage(pageInfo) {
    this.search.page = pageInfo.offset;
    this.getFeeDetailsByConcessionCode();
  }

  onSort(event) {
    const sort = event.sorts[0];
    this.search.orderBy = sort.prop;
    this.search.direction = sort.dir;
    this.setPage({ offset: 0 });
  }

}
