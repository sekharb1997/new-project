import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import * as moment from 'moment';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { LookupService } from 'projects/common/src/lib';

@Component({
  selector: 'app-feeheadwisefilter',
  templateUrl: './feeheadwisefilter.component.html',
  styleUrls: ['./feeheadwisefilter.component.scss']
})
export class FeeheadwisefilterComponent implements OnInit {

  @Output() reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
  academicYears: string[] = [];
  bsConfig: Partial<BsDatepickerConfig> = {
    containerClass: 'theme-dark-blue',
    dateInputFormat: 'DD-MMM-YYYY',
    rangeInputFormat: 'DD-MMM-YYYY',
    showWeekNumbers: false,
    adaptivePosition: true
};
  maxDate: Date = new Date();
  feeHeadwiseForm = new FormGroup({
   // academicYear: new FormControl(null, [Validators.required]),
    dateRange: new FormControl(null, [Validators.required]),
  });

  constructor(
    private lookupService: LookupService
  ) { }

  ngOnInit(): void {
    //this.getAcademicYears();
  }

  getAcademicYears() {
    const params = {
      includeFutureYears: false
    };
    this.lookupService.getAcademicYearsWithParam(params).subscribe(
      (result) => {
        this.academicYears = result;
      },
      () => {
        this.academicYears = [];
     }
   );
  }

  submit() {
    if (this.feeHeadwiseForm.valid) {
      this.reportClick.emit({
        //academicYear: this.feeHeadwiseForm.value.academicYear,
        fromDate: this.feeHeadwiseForm.value?.dateRange ? moment(this.feeHeadwiseForm.value?.dateRange?.[0]).format('YYYY-MM-DD') : null,
        toDate: this.feeHeadwiseForm.value?.dateRange ? moment(this.feeHeadwiseForm.value?.dateRange?.[1]).format('YYYY-MM-DD') : null,
      });
    }
  }

}
