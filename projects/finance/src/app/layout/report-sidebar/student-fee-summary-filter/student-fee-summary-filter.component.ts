import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { LookupService } from 'projects/common/src/lib';

@Component({
  selector: 'app-student-fee-summary-filter',
  templateUrl: './student-fee-summary-filter.component.html',
  styleUrls: ['./student-fee-summary-filter.component.scss']
})
export class StudentFeeSummaryFilterComponent implements OnInit {

  @Output()reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
  academicYears: string[] = [];
  groupByList = [{
    value: 'CLASSROOM_WISE',
    label: 'Classroom Wise'
  }, {
    value: 'SCHOOL_WISE',
    label: 'School Wise'
  }];
  classroomIdList: any[] = [];
  filterForm = new FormGroup({
    academicYear: new FormControl(null, [Validators.required]),
    requestType: new FormControl(null,  [Validators.required]),
    classroomIdList: new FormControl(null)
  });

    constructor(
      private lookupService: LookupService,
      private toastr: ToastrService) {}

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
      console.log(this.filterForm)
      if (this.filterForm.invalid) {
        return;
      }
      this.reportClick.emit(this.filterForm.value);
    }

}
