import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'projects/common/src/lib';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-add-new-period',
  templateUrl: './add-new-period.component.html',
  styleUrls: ['./add-new-period.component.scss']
})
export class AddNewPeriodComponent implements OnInit {

  onClose: Subject<boolean> = new Subject();
  periodNumber: number;

  periodForm = new FormGroup({
    periodNumber: new FormControl(null),
    startTime: new FormControl(''),
    endTime: new FormControl('')
  });
  isFormSubmitted: boolean;

  constructor(
    private bsModalRef: BsModalRef,
    private spinner: NgxSpinnerService,
    private messageService: MessageService) { }

  ngOnInit(): void {
    this.initializeShift();
  }

  private initializeShift() {
    this.periodForm.patchValue({
      periodNumber: this.periodNumber
    });
  }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    this.onClose.next(this.periodForm.value);
    this.close();
  }

  addPeriod() {
    this.isFormSubmitted = true;
    if (this.periodForm.invalid) {
      return;
    }
    this.saveClose();
  }

}
