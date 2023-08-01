import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { LookupService } from 'projects/common/src/lib';

@Component({
  selector: 'concession-report-filter',
  templateUrl: './concession-report-filter.component.html',
  styleUrls: ['./concession-report-filter.component.scss']
})
export class ConcessionReportFilterComponent implements OnInit {

  @Output() reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
  academicYears: string[] = [];
  filterForm = new FormGroup({
    academicYear: new FormControl(null, [Validators.required]),
  });

  constructor(
    private lookupService: LookupService) { }

  ngOnInit(): void {
    this.getAcademicYears();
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

  submit() {
    if (this.filterForm.valid) {
      this.reportClick.emit(this.filterForm.value);
    }
  }

}
