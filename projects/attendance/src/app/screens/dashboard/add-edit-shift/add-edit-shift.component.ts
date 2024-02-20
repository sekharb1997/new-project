import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Subject } from 'rxjs';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Shift } from 'models';
import { FormGroup, FormControl } from '@angular/forms';
import { ProfileType } from 'projects/model/enum/ProfileType';
import { NgxSpinnerService } from 'ngx-spinner';
import { AttendanceService } from '@attendance-core';
import { MessageService } from 'projects/common/src/public-api';
import { IsActive } from 'projects/model/enum/isActive';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
@Component({
  selector: 'app-add-edit-shift',
  templateUrl: './add-edit-shift.component.html',
  styleUrls: ['./add-edit-shift.component.scss']
})
export class AddEditShiftComponent implements OnInit {
  @ViewChild('customInput', {static: false}) inputEl: ElementRef;
  @ViewChild('customInput1', {static: false}) inputEl1: ElementRef;
  @ViewChild('customInput2', {static: false}) inputEl2: ElementRef;
  onClose: Subject<boolean> = new Subject();
  shift: Shift = new Shift();

  shiftForm = new FormGroup({
    shiftId: new FormControl(null),
    name: new FormControl(''),
    startTime: new FormControl(''),
    endTime: new FormControl(''),
    graceTime: new FormControl(null),
    punchStartTime: new FormControl(''),
    profileType: new FormControl(ProfileType.Student),
    isActive: new FormControl(IsActive.Active),
  });
  isFormSubmitted: boolean;
  error: string;

  constructor(
    private bsModalRef: BsModalRef,
    private attendanceService: AttendanceService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private toastr: ToastrService) { }

  ngOnInit(): void {
    this.initializeShift();
  }

  private initializeShift() {
    const shift = Object.assign(this.shift, {});
    this.shiftForm.patchValue(shift);
  }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    this.onClose.next(true);
    this.close();
  }

  save() {
    this.isFormSubmitted = true;
    if (this.shiftForm.invalid) {
      return;
    }
    const formValue = this.shiftForm.value;
    this.spinner.show();
    if (this.shift?.shiftId) {
      this.updateShiftSetup(formValue);
    } else {
      this.addShiftSetup(formValue);
    }
  }

  private updateShiftSetup(formValue) {
    formValue.startTime = this.inputEl.nativeElement.value;
    formValue.endTime = this.inputEl1.nativeElement.value;
    formValue.punchStartTime = this.inputEl2.nativeElement.value;    
    const startTime = `${formValue.startTime}:00`;
    const endTime = `${formValue.endTime}:00`;
    const punchStartTime = `${formValue.punchStartTime}:00`;
    formValue = { ...formValue, startTime, endTime, punchStartTime };
    this.attendanceService.updateShiftSetup(formValue).subscribe((shifts: Shift) => {
      this.spinner.hide();
      this.toastr.success('Request has been submitted successfully.','Success');
    },
      error => {
        this.handleError(error);
        this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
      });
  }

  private addShiftSetup(formValue) {
    formValue.startTime = this.inputEl.nativeElement.value;
    formValue.endTime = this.inputEl1.nativeElement.value;
    formValue.punchStartTime = this.inputEl2.nativeElement.value;    
    const startTime = `${formValue.startTime}:00`;
    const endTime = `${formValue.endTime}:00`;
    const punchStartTime = `${formValue.punchStartTime}:00`;

    formValue = { ...formValue, startTime, endTime, punchStartTime };
    this.attendanceService.addShiftSetup(formValue).subscribe((shifts: Shift) => {
      this.spinner.hide();
      this.toastr.success('Request has been submitted successfully.','Success');
    },
      error => {
        this.handleError(error);
        this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
      });
  }

  private handleError(error) {
    this.spinner.hide();
    if (error.status === 400) {
      this.error = error.message;
    }
  }

}
