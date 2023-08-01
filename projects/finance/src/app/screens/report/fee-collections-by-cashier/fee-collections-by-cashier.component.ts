import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CommonConstant, FinanceService } from '@finance-core';
import { CasierSummary } from 'models';
import * as moment from 'moment';
import { NgxSpinnerService } from 'ngx-spinner';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { CommonUtility, DefaultDateOption, ExcelExportService } from 'projects/common/src/lib';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-fee-collections-by-cashier',
  templateUrl: './fee-collections-by-cashier.component.html',
  styleUrls: ['./fee-collections-by-cashier.component.scss']
})
export class FeeCollectionsByCashierComponent implements OnInit {

  summary: any;
  casierList: string[] = [];
  columnMetaInfo: any[];
  filterForm = new FormGroup({
    selectedCasier: new FormControl(null, [Validators.required]),
    startDate: new FormControl(null),
    endDate: new FormControl(null)
  });
  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption,
  };
  list: any[] = [];
  loading: boolean;
  search: { [key: string]: any } = {
    orderBy: "paymentId",
    direction: "desc",
    size: CommonConstant.defaultPageSize,
    page: 0
  };
  total: number;
  selectedMethod: string = null;
  selectedPageSize = 10;
  pageSizes = [10, 20, 50, 100];
  @ViewChild('aksharTable') table: any;
  maxDate: Date = new Date();

  constructor(
    private financeService: FinanceService,
    private exportService: ExcelExportService,
    private spinner: NgxSpinnerService,
    private activedRoute: ActivatedRoute,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.getCasierList();
    this.getQueryData();
  }

  selectedPageChange = (): void => {
    this.list = [];
    this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
    if (this.selectedMethod) {
      this.getFeeCollectionCasier();
    } else {
      this.submit();
    }
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(params => {
      this.filterForm.patchValue({
        selectedCasier: params.selectedCasier,
        startDate: params.startDate ? new Date(params.startDate) : null,
        endDate: params.endDate ? new Date(params.endDate) : null
      });
      this.submit();
    });
  }

  private getCasierList() {
    this.spinner.show();
    this.financeService.getCasierList().subscribe(
      (result) => {
        this.casierList = result;
        this.spinner.hide();
      },
      (error) => {
        this.casierList = [];
        this.spinner.hide();
      }
    );
  }

  onItemSelect(event) {
    console.log(event);
  }

  submit() {
    if (this.filterForm.invalid) {
      return;
    }
    this.selectedMethod = null;
    if (this.filterForm.value.startDate == null) {
      this.toastr.error('Please select start date');
      return;
    }

    if (this.filterForm.value.endDate == null) {
      this.toastr.error('Please select end date');
      return;
    }

    if (this.filterForm.value.startDate != null && this.filterForm.value.endDate != null) {
      if (this.filterForm.value.startDate > this.filterForm.value.endDate) {
        this.toastr.error('Please Start Date should be less than End Date');
        return;
      }
    }
    this.spinner.show();
    const paginatioData = {
      receivedBy: this.filterForm.value.selectedCasier,
      startDate: this.filterForm.value.startDate ? moment(this.filterForm.value.startDate).format('YYYY-MM-DD') : null,
      endDate: this.filterForm.value.endDate ? moment(this.filterForm.value.endDate).format('YYYY-MM-DD') : null,
    };
    console.log(paginatioData)
    const searchParams = Object.assign(this.search, paginatioData);
    this.financeService.getFeeCollectionsByCasierSummary(searchParams).subscribe(
      (result: any) => {
        this.summary = result;
        if (this.summary && this.summary.length > 0) {
          this.summary.forEach(item => {
            let color = Math.floor(0x1000000 * Math.random()).toString(16);
            item['color'] = '#' + ('000000' + color).slice(-6);
            // item['color'] = "#" + ((1<<24)*Math.random() | 0).toString(16);
          });
        }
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
        this.spinner.hide();
        this.filter();
      },
      (error) => {
        this.summary = null;
        this.spinner.hide();
      }
    );
  }

  private getFeeCollectionCasier() {
    if (this.filterForm.invalid) {
      return;
    }
    if (this.filterForm.value.startDate == null) {
      this.toastr.error('Please select start date');
      return;
    }

    if (this.filterForm.value.endDate == null) {
      this.toastr.error('Please select end date');
      return;
    }

    if (this.filterForm.value.startDate != null && this.filterForm.value.endDate != null) {
      if (this.filterForm.value.startDate > this.filterForm.value.endDate) {
        this.toastr.error('Please Start Date should be less than End Date');
        return;
      }
    }
    this.spinner.show();
    const data = {
      receivedBy: this.filterForm.value.selectedCasier,
      paymentMethod: this.selectedMethod,
      startDate: this.filterForm.value.startDate ? moment(this.filterForm.value.startDate).format('YYYY-MM-DD') : null,
      endDate: this.filterForm.value.endDate ? moment(this.filterForm.value.endDate).format('YYYY-MM-DD') : null,
    };
    const searchParams = Object.assign(this.search, data);
    this.financeService.getFeeCollectionsByCasier(searchParams).subscribe(
      (result) => {
        this.total = result.totalElements;
        this.list = result.content;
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
        this.spinner.hide();
      },
      (error) => {
        this.list = [];
        this.loading = false;
        this.spinner.hide();
      }
    );
  }

  paymentMethodClicked(method: string) {
    this.selectedMethod = method;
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
      receivedBy: this.filterForm.value.selectedCasier,
      paymentMethod: this.selectedMethod,
      startDate: this.filterForm.value.startDate ? moment(this.filterForm.value.startDate).format('YYYY-MM-DD') : null,
      endDate: this.filterForm.value.endDate ? moment(this.filterForm.value.endDate).format('YYYY-MM-DD') : null,
    };
    this.spinner.show();
    this.financeService.getFeeCollectionsByCasier(searchParams).subscribe((result) => {
      const data = CommonUtility.exportExcelDataGenerator(result.content, this.columnMetaInfo);
      this.exportService.exportAsExcelFile(data, "Fee Collection By Casier");
      this.spinner.hide();
    });
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }

  setPage(pageInfo) {
    this.search.page = pageInfo.offset;
    this.getFeeCollectionCasier();
  }

  onSort(event) {
    const sort = event.sorts[0];
    this.search.orderBy = sort.prop;
    this.search.direction = sort.dir;
    this.setPage({ offset: 0 });
  }

}
