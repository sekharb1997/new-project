import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { CommonConstant, CommonUtility, DateUtility, DefaultDateOption, ExcelExportService, LookupService } from 'projects/common/src/lib';
import { Enquiry } from 'projects/model/enquiry';
import { EnquiryService } from '../../../core/service/enquiry.service';

@Component({
  selector: 'app-enquiry-by-date-range',
  templateUrl: './enquiry-by-date-range.component.html',
  styleUrls: ['./enquiry-by-date-range.component.scss']
})
export class EnquiryByDateRangeComponent implements OnInit {

  enquiries: Enquiry[] = [];
  loading: boolean;
  search: { [key: string]: any } = {
    orderBy: "enquiryId",
    direction: "desc",
    size: CommonConstant.defaultPageSize,
    page: 0
  };
  total: number;
  filterForm = this.formBuilder.group({
    bsRangeValue: null,
  });
  bsConfig = {
    ...DefaultDateOption,
  };
  columnMetaInfo: any;
  pageSizes = [10, 20, 50, 100];
  selectedPageSize = 10;
  @ViewChild('aksharTable') table: any;
  maxDate: Date = new Date();

  constructor(
    private spinner: NgxSpinnerService,
    private enquiryService: EnquiryService,
    private formBuilder: FormBuilder,
    private activedRoute: ActivatedRoute,
    private exportService: ExcelExportService
  ) { }

  ngOnInit(): void {
    this.getQueryData();
  }

  selectedPageChange = (): void => {
    this.enquiries = [];
    this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
    this.getAllEnquiryData();
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(result => {
      this.filterForm.patchValue({
        bsRangeValue: [new Date(result.fromDate), new Date(result.toDate)]
      })
      this.getAllEnquiryData();
    })
  }

  private getAllEnquiryData() {
    this.loading = true;
    this.spinner.show();
    const filter = {
      fromDate: DateUtility.dateToString(this.filterForm.value.bsRangeValue[0]),
      toDate: DateUtility.dateToString(this.filterForm.value.bsRangeValue[1])
    }
    let searchParams = Object.assign(this.search, filter);
    this.enquiryService.getEnquiriesByDateRange(searchParams).subscribe((result: any) => {
      this.total = result.totalElements;
      this.enquiries = result.content;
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
    }, (error) => {
      this.total = 0;
      this.enquiries = [];
      this.loading = false;
      this.spinner.hide();
    });
  }

  setPage(pageInfo) {
    this.search.page = pageInfo.offset;
    this.getAllEnquiryData();
  }

  onSort(event) {
    const sort = event.sorts[0];
    this.search.orderBy = sort.prop;
    this.search.direction = sort.dir;
    this.setPage({ offset: 0 });
  }

  filterChanged() {
    this.setPage({ offset: 0 });
  }

  download() {
    const filter = {
      fromDate: DateUtility.dateToString(this.filterForm.value.bsRangeValue[0]),
      toDate: DateUtility.dateToString(this.filterForm.value.bsRangeValue[1]),
      size: this.total,
      page: 0,
    }
    let searchParams = Object.assign(this.search, filter);
    this.spinner.show();
    this.enquiryService.getEnquiriesByDateRange(searchParams).subscribe((result: any) => {
      const data = CommonUtility.exportExcelDataGenerator(result.content, this.columnMetaInfo);
      this.exportService.exportAsExcelFile(data, "Enquiry By Date Range Data");
      this.spinner.hide();
      this.search.size = 10;
      this.search.page = 0;
    });
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }

}
