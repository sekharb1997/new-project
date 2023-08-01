import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { FinanceService } from '@finance-core';
import * as moment from 'moment';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { NgxSpinnerService } from 'ngx-spinner';
import { DefaultDateOption } from 'projects/common/src/lib';

@Component({
  selector: 'fee-collection-by-casier-filter',
  templateUrl: './fee-collection-by-casier-filter.component.html',
  styleUrls: ['./fee-collection-by-casier-filter.component.scss']
})
export class FeeCollectionByCasierFilterComponent implements OnInit {

  @Output() reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
  casierList: string[] = [];
  filterForm = new FormGroup({
    selectedCasier: new FormControl(null, [Validators.required]),
    dateRange: new FormControl(),
  });

  maxDate: Date = new Date();
  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption
  };

  constructor(
    private financeService: FinanceService,
    private spinner: NgxSpinnerService
  ) { }

  ngOnInit(): void {
    this.getCasierList();
  }

  getCasierList() {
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

  submit() {
    if (this.filterForm.valid) {
      this.reportClick.emit({
        selectedCasier: this.filterForm.value.selectedCasier,
        startDate: this.filterForm.value?.dateRange ? moment(this.filterForm.value?.dateRange?.[0]).format('YYYY-MM-DD') : null,
        endDate: this.filterForm.value?.dateRange ? moment(this.filterForm.value?.dateRange?.[1]).format('YYYY-MM-DD') : null,
      });
    }
  }

}
