import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LookupService } from 'projects/common/src/lib';

@Component({
  selector: 'product-order-report-filter',
  templateUrl: './product-order-report-filter.component.html',
  styleUrls: ['./product-order-report-filter.component.scss']
})
export class ProductOrderReportFilterComponent implements OnInit {

    productForm: FormGroup;
    @Output() reportClick: EventEmitter<Record<string,
    any>> = new EventEmitter();
    academicYears: string[] = [];
    newClassroomIdList: [];
    products = [{productName:'ID Card',productType:'IdCard'},
                    {productName:'Progress Report',productType:'ProgressReport'},
                    {productName:'File',productType:'File'},
                    {productName:'Calendar',productType:'Calendar'}];

    orderStatus = ['Pending','Processing','Completed'];
                
    constructor(
        private formBuilder: FormBuilder,
        private lookupService: LookupService
      ) {
        this.createForm();
      }

    ngOnInit(): void {
        this.getAcademicData();
    }

    private createForm() {
        this.productForm = this.formBuilder.group({
          academicYear:[null, Validators.required],
          productType:[null, Validators.required],
          status:[null, Validators.required],
        });
    }

    private getAcademicData() {
        const params = {
          includeFutureYears: false
        };
        this.lookupService.getAcademicYearsWithParam(params).subscribe(
          (result) => {
            this.academicYears = result;
            this.productForm.patchValue({academicYear: result[0]});
          },
          (error) => {
            this.academicYears = [];
          }
        );
      }

      newClassroomChanged(event)
      {

      }

      generate()  {
        if (this.productForm.invalid) {
          return;
        }
        const formValue = this.productForm.value;
        console.log(" formValue "+JSON.stringify(formValue))
        this.reportClick.emit({
          academicYear: formValue.academicYear,
          newClassroomIdList: this.newClassroomIdList,
          productType: formValue.productType,
          status:formValue.status,
        });
      }
}
