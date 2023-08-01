import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FeeCategory, LookupCategory, Student, StudentBasicInfo } from 'models';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { LookupService, MessageService } from 'projects/common/src/lib';
import { FeeCategoryMappingService } from 'projects/finance/src/app/core/service/fee-category-mapping.service';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-import-student-fee-popup',
  templateUrl: './import-student-fee-popup.component.html',
  styleUrls: ['./import-student-fee-popup.component.scss']
})
export class ImportStudentFeePopupComponent implements OnInit {

  student: StudentBasicInfo;
  // categoryMapping: FeeCategory = null;
  feeCategory: string;
  feeCategories: string[] = [];
  onClose: Subject<string> = new Subject();

  constructor(
    private bsModalRef: BsModalRef,
    private feeCategoryMappingService: FeeCategoryMappingService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private lookupService: LookupService
  ) { }

  ngOnInit(): void {
    this.initialize();
  }

  initialize() {
    if (this.student?.studentProfileId) {
      // this.getFeeCategory();
      this.feeCategory = this.student.feeCategory;
      this.getFeeCategoryLookup();
    }
  }

  // private getFeeCategory() {
  //   this.spinner.show();
  //   this.feeCategoryMappingService.getStudentFeeCategoryMappingByProfileId(this.student?.studentProfileId).subscribe((categoryMappings: FeeCategory) => {
  //     this.categoryMapping = categoryMappings;
  //     this.feeCategory = this.categoryMapping?.feeCategory
  //     this.spinner.hide();
  //   },
  //     error => {
  //       this.categoryMapping = new FeeCategory();
  //       this.spinner.hide();
  //       this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
  //     });
  // }

  private getFeeCategoryLookup() {
    this.lookupService.lookup(LookupCategory.FEE_CATEGORY).subscribe((x: string[]) => {
      this.feeCategories = x;
    });
  }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    // this.categoryMapping.feeCategory = this.feeCategory;
    this.onClose.next(this.feeCategory);
    this.close();
  }

  viewFees() {
    this.saveClose();
  }

}
