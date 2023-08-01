import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { LookupService } from 'projects/common/src/lib';

@Component({
  selector: 'app-student-fee-due-filter',
  templateUrl: './student-fee-due-filter.component.html',
  styleUrls: ['./student-fee-due-filter.component.scss']
})
export class StudentFeeDueFilterComponent implements OnInit {

  @Output() reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
  academicYears: string[] = [];
  groupByList = [{
    value: 'CLASSROOM_WISE_DUE_REPORT',
    label: 'Classroom Wise'
  }, {
    value: 'SCHOOL_WISE_DUE_REPORT',
    label: 'School Wise'
  }];
  classroomIdList: any[] = [];
  filterForm = new FormGroup({
    academicYear: new FormControl(null, [Validators.required]),
    requestType: new FormControl(null, [Validators.required]),
    classroomIdList: new FormControl(null)
  });

  constructor(
    private lookupService: LookupService,
    private toastr: ToastrService) { }

  ngOnInit(): void {
    this.getAcademicData();
  }

  private getAcademicData() {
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

  classroomChangedMultiple(event) {
    this.filterForm.patchValue({
      classroomIdList: event
    })
  }

  viewSummaryReport() {
    if (this.filterForm.invalid) {
      return;
    }
    this.reportClick.emit(this.filterForm.value);
  }

}
