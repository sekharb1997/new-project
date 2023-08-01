import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { LookupCategory, Navigation } from 'models';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { LookupService } from 'projects/common/src/lib';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-copy-to-popup',
  templateUrl: './copy-to-popup.component.html',
  styleUrls: ['./copy-to-popup.component.scss']
})
export class CopyToPopupComponent implements OnInit {

  copyToForm = new FormGroup({
    academicYear: new FormControl(null, Validators.required),
    classroomId: new FormControl(null, Validators.required),
    feeCategory: new FormControl(null, Validators.required)
  });
  isFormSubmitted: boolean;
  classroomId: number;
  academicYears: string[];
  categories: string[] = [];
  year: string;
  section: number;
  category: string;
  onClose: Subject<any> = new Subject();

  constructor(
    private lookupService: LookupService,
    private bsModalRef: BsModalRef
  ) { }

  ngOnInit(): void {
    this.initializeData();
  }

  private initializeData() {
    this.copyToForm.patchValue({
      academicYear: this.year,
      classroomId: this.section,
      feeCategory: this.category,
    });
    this.classroomId = this.section;
    this.getAcademicData();
    this.getCategory();
  }

  close() {
    this.bsModalRef.hide();
  }

  saveClose(param) {
    this.onClose.next(param);
    this.close();
  }

  next() {
    this.isFormSubmitted = true;
    if (this.copyToForm.invalid) {
      return;
    }
    const param = {
      nav: Navigation.NEXT,
      copyTo: this.copyToForm.value
    }
    this.saveClose(param);
  }

  classroomChangeEvent(event) {
    this.copyToForm.patchValue({
      classroomId: event
    });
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

}
