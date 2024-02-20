import { Component, OnInit } from '@angular/core';
import { FeeSetupService, FinanceService } from '@finance-core';
import { SelectionType } from '@swimlane/ngx-datatable';
import { CopyTo, DestinationType, FeeSetup, Navigation } from 'models';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { MessageService } from 'projects/common/src/lib';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-select-fees-copied-popup',
  templateUrl: './select-fees-copied-popup.component.html',
  styleUrls: ['./select-fees-copied-popup.component.scss']
})
export class SelectFeesCopiedPopupComponent implements OnInit {

  onClose: Subject<any> = new Subject();
  selection: string;
  list: FeeSetup[];
  sourceAcademicYear: string;
  destinationType: DestinationType;s
  feeCategory: string;
  sourceClassroomId: string;
  sourceFeeSetupIdList: number[];
  selected: number[] = [];
  SelectionType = SelectionType;
  error: string = null;
  studentProfileId: number;

  constructor(
    private bsModalRef: BsModalRef,
    private feeSetupService: FeeSetupService,
    private financeService: FinanceService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.initializeData();
  }

  get isSaveForm() {
    if (this.selection === CopyTo.ToOtherClass) {
      return false;
    }
    return true;
  }

  private initializeData() {
    if (this.selection === 'CopyAcademicYear' || this.selection === 'Import') {
      this.getFeeSetupList();
    }
  }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    this.onClose.next();
    this.close();
  }

  next() {
    const selected = this.getSelectedRows();
    if (selected.length > 0) {
      const param = {
        selection: this.selection,
        list: this.list,
        nav: Navigation.NEXT
      }
      this.onClose.next(param);
      this.close();
    } else {
      this.error = 'Select atleast one row';
    }
  }

  prev() {
    const param = {
      selection: this.selection,
      list: this.list,
      nav: Navigation.PREV,
      sourceAcademicYear: this.sourceAcademicYear,
      feeCategory: this.feeCategory,
      sourceClassroomId: this.sourceClassroomId
    }
    this.onClose.next(param);
    this.close();
  }

  save() {
    if (this.selection === 'Import') {
      this.handleImport();
    } else {
      this.handleCopy();
    }
  }

  handleImport() {
    const selected = this.getSelectedRows();
    if (selected.length > 0) {
      this.spinner.show();
      for (const s of selected) {
        s.student = {
          studentProfileId: this.studentProfileId
        }
      }
      this.financeService.importStudentFee(this.studentProfileId, selected).subscribe(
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
      this.error = 'Select atleast one row';
      return;
    }
  }

  handleCopy() {
    const selected = this.getSelectedRowIds();
    if (selected.length > 0) {
      this.spinner.show();
      const reqBody = {
        sourceAcademicYear: this.sourceAcademicYear,
        destinationType: 'Students',
        feeCategory: this.feeCategory,
        sourceClassroomId: this.sourceClassroomId,
        sourceFeeSetupIdList: selected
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
      this.error = 'Select atleast one row';
      return;
    }
  }

  private getSelectedRowIds() {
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
    return selected
  }

  private getSelectedRows() {
    const selected = [];
    if (Array.isArray(this.list)) {
      for (const head of this.list) {
        if (Array.isArray(head.termList)) {
          for (const term of head.termList) {
            if (term.isSelected) {
              selected.push(term);
            }
          }
        }
      }
    }
    return selected
  }

  allRowsSelect(index) {
    this.error = null;
    if (Array.isArray(this.list) && this.list[index]) {
      if (Array.isArray(this.list[index].termList)) {
        for (const term of this.list[index].termList) {
          term.isSelected = this.list[index].allRowsSelected;
        }
      }
    }
  }

  private getFeeSetupList() {
    const reqParams = {
      academicYear: this.sourceAcademicYear,
      classroomId: this.sourceClassroomId,
      feeCategory: this.feeCategory
    };
    this.spinner.show();
    this.feeSetupService.get(reqParams).subscribe(
      (result: FeeSetup[]) => {
        this.list = result;
        this.spinner.hide();
      },
      (error) => {
        this.list = [];
        this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
        this.spinner.hide();
      }
    );
  }

  onCheckboxChange(index) {
    this.error = null;
    if (Array.isArray(this.list) && this.list[index]) {
      if (Array.isArray(this.list[index].termList)) {
        let allSelected = true;
        for (const term of this.list[index].termList) {
          if (!term.isSelected) {
            allSelected = false;
          }
        }
        this.list[index].allRowsSelected = allSelected;
      }
    }
  }
}
