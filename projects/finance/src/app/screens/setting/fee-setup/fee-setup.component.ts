import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { FeeSetupService } from '@finance-core';
import { CopyTo, DestinationType, FeeSetup, LookupCategory, Navigation } from 'models';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { LookupService, MessageService, RoleService } from 'projects/common/src/lib';
import { AddEditFeeSetupPopupComponent } from './add-edit-fee-setup-popup/add-edit-fee-setup-popup.component';
import { AddFeeSetupPopupComponent } from './add-fee-setup-popup/add-fee-setup-popup.component';
import { CopyFeeSetupComponent } from './copy-fee-setup/copy-fee-setup.component';
import { CopyToPopupComponent } from './copy-to-popup/copy-to-popup.component';
import { SelectClassroomPopupComponent } from './select-classroom-popup/select-classroom-popup.component';
import { SelectFeesCopiedPopupComponent } from './select-fees-copied-popup/select-fees-copied-popup.component';

@Component({
  selector: 'app-fee-setup',
  templateUrl: './fee-setup.component.html',
  styleUrls: ['./fee-setup.component.scss']
})
export class FeeSetupComponent implements OnInit {

  academicYears: string[];
  group = new FormGroup({
    // academicYear: new FormControl(null),
    classroomId: new FormControl(null),
    feeCategory: new FormControl(null)
  });
  feeSetup: FeeSetup[] = null;
  copyFromYearModalRef: BsModalRef;
  copyFeeSetupModalRef: BsModalRef;
  categories: string[] = [];

  constructor(
    private lookupService: LookupService,
    private feeSetupService: FeeSetupService,
    private modalService: BsModalService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private activedRoute: ActivatedRoute,
    private roleService: RoleService
  ) { }

  ngOnInit(): void {
    this.initialize()
    this.getQueryData();
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(params => {
      this.group.patchValue(params);
      this.filter();
    });
  }

  private initialize(): void {
    this.getAcademicData();
    this.getCategory();
  }

  private getAcademicData() {
    this.lookupService.getAcademicYears().subscribe(
      (result) => {
        this.academicYears = result;
      },
      (error) => {
        this.academicYears = [];
      }
    );
  }

  private getCategory() {
    this.lookupService.lookup(LookupCategory.FEE_CATEGORY).subscribe((result: string[]) => {
      this.categories = result;
    }, error => {
      this.categories = [];
    })
  }

  add() {
    const initialState = {
      feeSetup : {
        // academicYear: this.group.value['academicYear'],
        feeCategory: this.group.value['feeCategory'],
        classroomId: this.group.value['classroomId']
      }
    };
    this.copyFeeSetupModalRef = this.modalService.show(AddFeeSetupPopupComponent, { initialState, class: "modal-lg" });
    this.copyFeeSetupModalRef.content.onClose.subscribe(result => {
      this.filter();
    });
  }

  edit(row) {
    const initialState = {
      feeSetup: row
    };
    this.copyFeeSetupModalRef = this.modalService.show(AddEditFeeSetupPopupComponent, { initialState, class: "modal-lg" });
    this.copyFeeSetupModalRef.content.onClose.subscribe(result => {
      this.filter();
    });
  }

  delete(row) {
    this.spinner.show();
    this.feeSetupService.deleteFeeSetup(row?.feeSetupId).subscribe((studentFee: any) => {
      this.filter();
      this.spinner.hide();
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  classroomChanged(item: number) {
    this.group.patchValue({ classroomId: item });
  }

  filter() {
    this.spinner.show();
    this.feeSetupService.get(this.group.value).subscribe(
      (result: FeeSetup[]) => {
        this.feeSetup = result;
        this.spinner.hide();
      },
      (error) => {
        this.feeSetup = [];
        this.spinner.hide();
      }
    );
  }

  copyFeeSetup(copyTo: CopyTo = CopyTo.ToAllStudent) {
    const initialState = {
      copyTo,
      feeCategory: this.group.value.feeCategory
    };

    this.copyFeeSetupModalRef = this.modalService.show(CopyFeeSetupComponent, { initialState, class: "modal-lg" });
    this.copyFeeSetupModalRef.content.onClose.subscribe(result => {
      if (result) {
        this.selectFees(result);
      }
    });
  }

  private selectFees(result: string) {
    let initialState: any = {
      destinationType: DestinationType.Students,
      sourceFeeSetupIdList: [],
      selection: result
    };
    if (result === CopyTo.ToAllStudent) {
      initialState.sourceAcademicYear = this.group.value.academicYear;
      initialState.feeCategory = this.group.value.feeCategory;
      initialState.sourceClassroomId = this.group.value.classroomId;
      initialState.list = this.feeSetup;
    } else if (result === CopyTo.ToOtherClass) {
      initialState.list = this.feeSetup;
    }
    this.copyFeeSetupModalRef = this.modalService.show(SelectFeesCopiedPopupComponent, { initialState, class: "modal-xl" });
    this.copyFeeSetupModalRef.content.onClose.subscribe(result => {
      if (result?.nav === Navigation.NEXT) {
        this.selectClassroom(result);
      } else if (result?.nav === Navigation.PREV) {
        this.copyFeeSetup(result?.selection);
      } else {
        this.filter();
      }
    });
  }

  private selectClassroom(result) {
    const initialState = {
      sourceAcademicYear: this.group.value.academicYear,
      destinationType: DestinationType.Students,
      feeCategory: this.group.value.feeCategory,
      sourceClassroomId: this.group.value.classroomId,
      destinationClassroomList: null,
      sourceFeeSetupIdList: [],
      selection: result.selection,
      list: result.list
    };
    this.copyFeeSetupModalRef = this.modalService.show(SelectClassroomPopupComponent, { initialState, class: "modal-lg" });
    this.copyFeeSetupModalRef.content.onClose.subscribe(result => {
      if (result?.nav === Navigation.PREV) {
        this.selectFees(result.selection);
      } else {
        this.filter();
      }
    });
  }

  copyFromYear(year = this.group.value.academicYear, section = this.group.value.classroomId, category = this.group.value.feeCategory) {
    const initialState = {
      year,
      section,
      category
    };
    this.copyFromYearModalRef = this.modalService.show(CopyToPopupComponent, { initialState, class: "modal-lg" });
    this.copyFromYearModalRef.content.onClose.subscribe(result => {
      if (result) {
        if (result.nav === Navigation.NEXT) {
          this.selectFeesForCopyTo(result.copyTo);
        }
      }
    });
  }

  private selectFeesForCopyTo(copyTo: any) {
    const initialState = {
      sourceAcademicYear: copyTo.academicYear,
      destinationType: DestinationType.Students,
      feeCategory: copyTo.feeCategory,
      sourceClassroomId: copyTo.classroomId,
      sourceFeeSetupIdList: [],
      selection: 'CopyAcademicYear'
    };
    this.copyFeeSetupModalRef = this.modalService.show(SelectFeesCopiedPopupComponent, { initialState, class: "modal-xl" });
    this.copyFeeSetupModalRef.content.onClose.subscribe(result => {
      if (result?.nav === Navigation.PREV) {
        this.copyFromYear(result?.sourceAcademicYear, result?.sourceClassroomId, result?.feeCategory);
      } else {
        this.filter();
      }
    });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
