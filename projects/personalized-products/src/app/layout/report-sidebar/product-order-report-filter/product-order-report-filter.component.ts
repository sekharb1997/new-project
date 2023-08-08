import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LookupCategory } from 'models';
import { LookupService } from 'projects/common/src/lib';
import { PersonalizedProductsService } from '../../../core';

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
  profileTypes = ['Student', 'Employee'];
  products = [{ productName: 'ID Card', productType: 'IdCard' },
  { productName: 'Progress Report', productType: 'ProgressReport' },
  { productName: 'File', productType: 'File' },
  { productName: 'Calendar', productType: 'Calendar' }];
  departmentOptions: any = [];
  orderStatus = ['Pending', 'Processing', 'Completed'];
  profileType: any = 'Student';

  constructor(
    private formBuilder: FormBuilder,
    private lookupService: LookupService,
    private productService: PersonalizedProductsService
  ) {
    this.createForm();
  }

  ngOnInit(): void {
    this.getDepartmentOptions();
    this.getAcademicData();
  }

  onProfileTypeChanged() {
    if (this.productForm.value['profileType'] == 'Employee') {
      this.profileType = 'Employee';
      this.productForm.get('productType').setValue('IdCard');
      this.productForm.value['department'] = [];
    } else if (this.productForm.value['profileType'] == 'Student') {
      this.profileType = 'Student';
      this.newClassroomIdList = [];
    }
  }

  private createForm() {
    this.productForm = this.formBuilder.group({
      academicYear: [null, Validators.required],
      profileType: ['Student', Validators.required],
      productType: [null, Validators.required],
      department: [null],
      status: [null, Validators.required],
    });
  }


  getDepartmentOptions() {
    this.productService.getDepartments().subscribe((x) => {
      this.departmentOptions = x;
      // this.selectAllForDropdownItems(this.departmentOptions);
    });
  }

  selectAllForDropdownItems(items: any[]) {
    let allSelect = items => {
      items.forEach(element => {
        element['selectedAllGroup'] = 'selectedAllGroup';
      });
    };

    allSelect(items);
  }

  private getAcademicData() {
    const params = {
      includeFutureYears: false
    };
    this.lookupService.getAcademicYearsWithParam(params).subscribe(
      (result) => {
        this.academicYears = result;
        this.productForm.patchValue({ academicYear: result[0] });
      },
      (error) => {
        this.academicYears = [];
      }
    );
  }

  newClassroomChanged(event) {

  }

  generate() {
    if (this.productForm.invalid) {
      return;
    }
    const formValue = this.productForm.value;
    console.log(" formValue " + JSON.stringify(formValue))
    this.reportClick.emit({
      academicYear: formValue.academicYear,
      profileType: formValue.profileType,
      newClassroomIdList: this.newClassroomIdList,
      department: formValue.department,
      productType: formValue.productType,
      status: formValue.status,
    });
  }
}
