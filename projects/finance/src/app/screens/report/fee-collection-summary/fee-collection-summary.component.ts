import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DefaultDateOption, ExcelExportService, LookupService } from 'projects/common/src/lib';
import { FinanceService } from '../../../core/service';
import * as moment from 'moment';

@Component({
  selector: 'app-fee-collection-summary',
  templateUrl: './fee-collection-summary.component.html',
  styleUrls: ['./fee-collection-summary.component.scss']
})
export class FeeCollectionSummaryReportComponent implements OnInit {

  feeCollectionSummaryForm = new FormGroup({
    fromDate: new FormControl(null),
    toDate: new FormControl(null)
  });
  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption,
  };
  feeSummary = [];
  feeTerms = [];
  selectedColumn = [];
  columnMetaInfo: any[];
  paymentMethods: any = [];

  constructor(
    private lookupService: LookupService,
    private financeService: FinanceService,
    private spinner: NgxSpinnerService,
    private activedRoute: ActivatedRoute,
    private toastr: ToastrService,
    private exportService: ExcelExportService
  ) { }

  ngOnInit(): void {
    this.getQueryData();
  }

  get visibleColumnCount() {
    if (this.columnMetaInfo?.length) {
      return this.columnMetaInfo.filter(column => column?.isVisible).length + 1;
    }
    return 1;
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(params => {
      this.feeCollectionSummaryForm.patchValue({
        fromDate: params.fromDate ? new Date(params.fromDate) : null,
        toDate: params.toDate ? new Date(params.toDate) : null,
      });
      this.submit();
    });
  }

  submit() {
    if (this.feeCollectionSummaryForm.invalid) {
      return;
    }
    if (this.feeCollectionSummaryForm.value.fromDate == null) {
      this.toastr.error('Please select start date');
      return;
    }

    if (this.feeCollectionSummaryForm.value.toDate == null) {
      this.toastr.error('Please select end date');
      return;
    }

    if (this.feeCollectionSummaryForm.value.fromDate != null && this.feeCollectionSummaryForm.value.toDate != null) {
      if (this.feeCollectionSummaryForm.value.fromDate > this.feeCollectionSummaryForm.value.toDate) {
        this.toastr.error('Start Date should be less than End Date');
        return;
      }
    }
    const params = {
      fromDate: this.feeCollectionSummaryForm.value['fromDate'] ? moment(this.feeCollectionSummaryForm.value['fromDate']).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
      toDate: this.feeCollectionSummaryForm.value['toDate'] ? moment(this.feeCollectionSummaryForm.value['toDate']).format('YYYY-MM-DD') : moment(new Date()).format('YYYY-MM-DD'),
    }
    this.spinner.show();
    this.financeService.getFeeCollectionSummary(params).subscribe(
      (result) => {
        this.feeSummary = result;
        this.calculate(result);
        this.spinner.hide();
      },
      (error) => {
        this.spinner.hide();
        this.feeSummary = [];
      }
    );
  }

  calculate(result) {
    if (Array.isArray(result)) {
      const feeYears = [];
      this.paymentMethods = [];
      for (const student of result) {

        if (Array.isArray(student?.yearwisePaymentList)) {
          for (const term of student?.yearwisePaymentList) {
            feeYears.push(term?.academicYear);
            this.paymentMethods[term?.academicYear] = term.paymentList;
            if (term.paymentList && term.paymentList.length > 0) {
              term.total = 0;
              for (const fee of term?.paymentList) {
                term.total += fee.paymentAmount;
              }
            }
          }
        }
      }
      this.feeTerms = [... new Set(feeYears)];
    }
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }

  export() {
    this.exportService.exportAsExcelFileUsingTableDOM('fee_collection_summary', "Fee Collection Summary");
  }
}
