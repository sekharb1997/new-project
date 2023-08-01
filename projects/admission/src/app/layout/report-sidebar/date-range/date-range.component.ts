import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DefaultDateOption, DateUtility } from 'projects/common/src/lib';

@Component({
  selector: 'app-date-range',
  templateUrl: './date-range.component.html',
  styleUrls: ['./date-range.component.scss']
})
export class DateRangeComponent {

  reportForm: FormGroup;
  maxDate = new Date();
  bsConfig = {
    ...DefaultDateOption,
  };

  @Output()
  reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

  constructor(private formBuilder: FormBuilder,) {
    this.createForm();
  }

  private createForm() {
    this.reportForm = this.formBuilder.group({
      bsRangeValue: [null, Validators.required],
    });
  }

  generateReport() {
    if (this.reportForm.invalid) {
      return;
    }
    const formValue = this.reportForm.value;
    const result: Record<string, string> = {
      fromDate: DateUtility.dateToString(formValue.bsRangeValue[0]),
      toDate: DateUtility.dateToString(formValue.bsRangeValue[1]),
    }
    this.reportClick.emit(result);
  }
}
