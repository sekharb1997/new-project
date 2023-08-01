import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import * as moment from 'moment';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { LookupService } from 'projects/common/src/lib';

@Component({
  selector: 'app-fee-collection-summary-filter',
  templateUrl: './fee-collection-summary-filter.component.html',
  styleUrls: ['./fee-collection-summary-filter.component.scss']
})
export class FeeCollectionSummaryFilterComponent implements OnInit {

  @Output() reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
  bsConfig: Partial<BsDatepickerConfig> = {
    containerClass: 'theme-dark-blue',
    dateInputFormat: 'DD-MMM-YYYY',
    rangeInputFormat: 'DD-MMM-YYYY',
    showWeekNumbers: false,
    adaptivePosition: true
};
  maxDate: Date = new Date();
  feeCollectionSummaryForm = new FormGroup({
    dateRange: new FormControl(null, [Validators.required]),
  });

  constructor(
    private lookupService: LookupService
  ) { }

  ngOnInit(): void {
  }

  submit() {
    if (this.feeCollectionSummaryForm.valid) {
      this.reportClick.emit({
        fromDate: this.feeCollectionSummaryForm.value?.dateRange ? moment(this.feeCollectionSummaryForm.value?.dateRange?.[0]).format('YYYY-MM-DD') : null,
        toDate: this.feeCollectionSummaryForm.value?.dateRange ? moment(this.feeCollectionSummaryForm.value?.dateRange?.[1]).format('YYYY-MM-DD') : null,
      });
    }
  }

}
