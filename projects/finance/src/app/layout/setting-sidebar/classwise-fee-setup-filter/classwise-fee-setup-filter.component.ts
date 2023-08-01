import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LookupCategory } from 'models';
import { LookupService } from 'projects/common/src/lib';

@Component({
    selector: 'classwise-fee-setup-filter',
    templateUrl: "./classwise-fee-setup-filter.component.html",
    styleUrls: ["classwise-fee-setup-filter.component.scss"],
})
export class ClasswiseFeeSetupReportFilterComponent implements OnInit {

    @Output() reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
    frmClasswiseFee: FormGroup;
    academicYears: string[];
    categories: string[] = [];
    constructor(private formBuilder: FormBuilder, private lookupService: LookupService) {
        this.getAcademicData();
        this.getCategory();
        this.createForm();
    }

    ngOnInit() {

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

    classroomChangeEvent(item: number) {
        this.frmClasswiseFee.patchValue({ classroomId: item });
    }

    private createForm() {
        this.frmClasswiseFee = this.formBuilder.group({
            classroomId: [null, Validators.required],
            // academicYear: [null, [Validators.required]],
            feeCategory: [null, Validators.required]
        })
    }

    viewClasswiseFeeSetup() {
        if (this.frmClasswiseFee.invalid) {
            return;
        }

        this.reportClick.emit(this.frmClasswiseFee.value);
    }
}
