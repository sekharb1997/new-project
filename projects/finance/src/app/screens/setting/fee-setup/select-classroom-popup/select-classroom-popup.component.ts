import { Component, OnInit } from '@angular/core';
import { FeeSetupService } from '@finance-core';
import { DestinationType, Navigation } from 'models';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { MessageService } from 'projects/common/src/lib';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-select-classroom-popup',
  templateUrl: './select-classroom-popup.component.html',
  styleUrls: ['./select-classroom-popup.component.scss']
})
export class SelectClassroomPopupComponent implements OnInit {

  onClose: Subject<any> = new Subject();
  selection: string;
  list: any[];
  classroomIdList: number[];
  sourceAcademicYear: string;
  destinationType: DestinationType;
  feeCategory: string;
  sourceClassroomId: string;
  destinationClassroomList: number[];
  sourceFeeSetupIdList: number[];

  constructor(
    private bsModalRef: BsModalRef,
    private feeSetupService: FeeSetupService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void { }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    this.onClose.next();
    this.close();
  }

  save() {
    const selected = [];
    if (Array.isArray(this.list)) {
      for (const head of this.list) {
        if (Array.isArray(head.termList)) {
          for (const term of head.termList) {
            if (term.isSelected) {
              selected.push(term.feeSetupId);
            }
          }
        }
      }
    }
    if (selected.length > 0) {
      this.spinner.show();
      const reqBody = {
        sourceAcademicYear: this.sourceAcademicYear,
        destinationType: 'Classrooms',
        feeCategory: this.feeCategory,
        sourceClassroomId: this.sourceClassroomId,
        sourceFeeSetupIdList: selected,
        destinationClassroomList: this.classroomIdList
      };
      this.feeSetupService.copy(reqBody).subscribe(
        (result: any[]) => {
          this.toastr.success('Request has been submitted successfully.','Success');
          this.spinner.hide();
        },
        (error) => {
          this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
          this.spinner.hide();
        }
      );
    } else {
      return;
    }

  }

  prev() {
    const param = {
      selection: this.selection,
      list: this.list,
      nav: Navigation.PREV
    }
    this.onClose.next(param);
    this.close();
  }

  classroomChangedMultiple(event) {
    this.classroomIdList = event;
  }

}
