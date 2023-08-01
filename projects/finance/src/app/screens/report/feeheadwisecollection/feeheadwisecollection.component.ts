import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { FinanceService } from '@finance-core';
import { DatatableComponent } from '@swimlane/ngx-datatable';
import * as moment from 'moment';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { LookupService, CommonUtility, ExcelExportService, CommonConstant, DefaultDateOption } from 'projects/common/src/lib';

@Component({
  selector: 'app-feeheadwisecollection',
  templateUrl: './feeheadwisecollection.component.html',
  styleUrls: ['./feeheadwisecollection.component.scss']
})
export class FeeheadwisecollectionComponent implements OnInit {

  colors = [];
  academicYears: string[] = [];
  tiles = [];
  feedHeadWisecollection = [];
  selectedPageSize = 10;
  pageSizes = [10, 20, 50, 100];
  headwiseForm = new FormGroup({
    fromDate: new FormControl(null),
    toDate: new FormControl(null)
  });
  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption,
  };
  @ViewChild('aksharTable') table: DatatableComponent;
  maxDate: Date = new Date();
  search: { [key: string]: any } = {
    size: CommonConstant.defaultPageSize,
    page: 0
  };
  selectedFeeHead: string = null;
  total: number;
  loading: boolean;
  columnMetaInfo: any;
  summary: any;

  constructor(
    private _finance: FinanceService,
    private _activedRoute: ActivatedRoute,
    private _spinner: NgxSpinnerService,
    private _export: ExcelExportService,
    private _lookupService: LookupService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
   // this.getAcademicYears();
    this.getHeadWiseCollectionFromQueryParams();
  }

  getAcademicYears() {
    const params = {
      includeFutureYears: false
    };
    this._lookupService.getAcademicYearsWithParam(params).subscribe(
      (result) => {
        this.academicYears = result;
      },
      () => {
        this.academicYears = [];
      }
    );
  }

  submit = () => {
    if (this.headwiseForm.invalid) {
      return;
    }
    if (this.headwiseForm.value.fromDate == null) {
      this.toastr.error('Please select start date');
      return;
    }

    if (this.headwiseForm.value.toDate == null) {
      this.toastr.error('Please select end date');
      return;
    }

    if (this.headwiseForm.value.fromDate != null && this.headwiseForm.value.toDate != null) {
      if (this.headwiseForm.value.fromDate > this.headwiseForm.value.toDate) {
        this.toastr.error('Start Date should be less than End Date');
        return;
      }
    }
    this.selectedFeeHead = null;
    this._spinner.show();
    const paginationData = {
      fromDate: this.headwiseForm.value.fromDate ? moment(this.headwiseForm.value.fromDate).format('YYYY-MM-DD') : null,
      toDate: this.headwiseForm.value.toDate ? moment(this.headwiseForm.value.toDate).format('YYYY-MM-DD') : null,
    };
    const searchParams = Object.assign(this.search, paginationData);
    this._finance.getFeeHeadSummary(searchParams).subscribe((result: any[]) => {
      if (Array.isArray(result) && result.length) {
        this.summary = result;
        this.summary.forEach(head => {
          let color = Math.floor(0x1000000 * Math.random()).toString(16);
          this.colors.push('#' + ('000000' + color).slice(-6));
        });

        this.filter();
        this.summary.forEach(head => {
          let color = Math.floor(0x1000000 * Math.random()).toString(16);
          this.colors.push('#' + ('000000' + color).slice(-6));
        });
      } else {
        this.summary = [];
        this.feedHeadWisecollection = [];
        this.total = 0;
      }
      this._spinner.hide();
    },
      () => {
        this.summary = null;
        this._spinner.hide();
      }
    );
  }

  selectedPageChange = (): void => {
    this.feedHeadWisecollection = [];
    this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
    this.getHeadWiseCollection();
  }


  private getHeadWiseCollectionFromQueryParams = () => {
    this._activedRoute.queryParams.subscribe(params => {
      this.headwiseForm.patchValue({
        fromDate: params.fromDate? new Date(params.fromDate) : null,
        toDate: params.toDate? new Date(params.toDate) : null,
      });
      this.submit();
    });
  }

  getHeadWiseCollection = () => {
    if (!this.headwiseForm.value.fromDate || !this.headwiseForm.value.toDate) {
      return;
    }

    this._spinner.show();
    const data = {
      fromDate: this.headwiseForm.value.fromDate ? moment(this.headwiseForm.value.fromDate).format('YYYY-MM-DD') : null,
      toDate: this.headwiseForm.value.toDate ? moment(this.headwiseForm.value.toDate).format('YYYY-MM-DD') : null,
      feeHeadSetupId: this.selectedFeeHead,
    };
    const searchParams = Object.assign(this.search, data);
    this._finance.getFeeHeadCollection(searchParams).subscribe(
      (result: any) => {
        this.total = result.totalElements;
        this.feedHeadWisecollection = result.content;
        const responseLength = result.content?.length;
        if (responseLength) {
          if (responseLength === (this.selectedPageSize ?? 10)) {
            this.pageSizes = [10, 20, 50, 100];
            this.selectedPageSize = responseLength;
          } else {
            this.pageSizes = [10, 20, 50, 100, responseLength];
            this.selectedPageSize = responseLength;
          }
        }
        this.loading = false;
        this._spinner.hide();
      },
      () => {
        this.feedHeadWisecollection = [];
        this.loading = false;
        this._spinner.hide();
      }
    );
  }

  feeHeadChange(feeHead: string) {
    this.selectedFeeHead = feeHead;
    this.selectedPageSize = 10;
    this.setPage({ offset: 0 });
  }

  private filter() {
    this.setPage({ offset: 0 });
  }

  download() {
    const searchParams = {
      size: this.total,
      page: 0,
      fromDate: this.headwiseForm.value.fromDate ? moment(this.headwiseForm.value.fromDate).format('YYYY-MM-DD') : null,
      toDate: this.headwiseForm.value.toDate ? moment(this.headwiseForm.value.toDate).format('YYYY-MM-DD') : null,
      feeHeadSetupId: this.selectedFeeHead
    };
    this._spinner.show();
    this._finance.getFeeHeadCollection(searchParams).subscribe((result: any) => {
      const data = CommonUtility.exportExcelDataGenerator(result.content, this.columnMetaInfo);
      this._export.exportAsExcelFile(data, "Fee Head Wise Collection");
      this._spinner.hide();
      // const data: any[] = result.content.map((x, index) => {
      //   const courseName = x["student"]["classroom"]["courseName"] ? x["student"]["classroom"]["courseName"] : '';
      //   const classroom = x["student"]["classroom"]["classroomName"] ? x["student"]["classroom"]["classroomName"] : '';
      //   const temp = {
      //     "S.No": index + 1,
      //     "Student Name": x["student"]["firstName"] + " " + x["student"]["lastName"],
      //     "Roll Number": x["student"]["rollNbr"],
      //     "Admission Number": x["student"]["admissionNumber"],
      //     "Class/Section": courseName + " " + classroom,
      //     "Fee Head": x?.headName,
      //     "Fee Term": x?.termName,
      //     "Payment Amount": x["paymentAmount"],
      //     "Payment Date": x["paymentDate"],
      //     "Payment Method": x["paymentMethod"],
      //     "Received By" : x['receivedBy']
      //   };
      //   return temp;
      // });
      // this._spinner.hide();
      // console.log("data "+data);
      // this._export.exportAsExcelFile(data, "Fee head wise collection");
    });
  }

  setPage(pageInfo) {
    this.search.page = pageInfo.offset;
    this.getHeadWiseCollection();
  }

  onSort(event) {
    const sort = event.sorts[0];
    this.search.orderBy = sort.prop;
    this.search.direction = sort.dir;
    this.setPage({ offset: 0 });
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }
}
