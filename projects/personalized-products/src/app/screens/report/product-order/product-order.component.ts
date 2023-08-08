import { Component, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { PersonalizedProductsService } from "../../../core";
import { NgxSpinnerService } from 'ngx-spinner';
import { Images } from 'projects/personalized-products/src/app/core/constant';
import { LookupCategory } from "models";
import { LookupService } from "projects/common/src/public-api";


@Component({
  selector: 'product-order',
  templateUrl: './product-order.component.html',
  styleUrls: ['./product-order.component.scss']
})
export class ProductOrderComponent implements OnInit {
  profileTypes = ['Student', 'Employee'];
  profileType: any = 'Student';
  department: any;
  academicYear: any;
  isSubmitted: any = false;
  studentsData: any = [];
  newClassroomIdList: any = [];
  productType: any;
  status: any;
  productOrderForm: FormGroup;
  loading: boolean = false;
  @ViewChild('studentVerificationTable') table: any;
  academicYears: string[] = [];
  products = [{ productName: 'ID Card', productType: 'IdCard' },
  { productName: 'Progress Report', productType: 'ProgressReport' },
  { productName: 'File', productType: 'File' },
  { productName: 'Calendar', productType: 'Calendar' }];
  orderStatus = ['Pending', 'Processing', 'Completed'];
  departmentOptions: any = [];

  constructor(private activedRoute: ActivatedRoute,
    private spinner: NgxSpinnerService,
    private formBuilder: FormBuilder,
    private productService: PersonalizedProductsService,
    private lookupService: LookupService) {
    this.createForm();
  }
  ngOnInit() {
    this.getAcademicData();
    this.getDepartmentOptions();
    this.getQueryData();
  }

  onProfileTypeChanged() {
    if (this.productOrderForm.value['profileType'] == 'Employee') {
      this.profileType = 'Employee';
      this.productOrderForm.value['productType'] = 'IdCard';
      this.productOrderForm.value['department'] = [];
      this.studentsData = [];
    } else if (this.productOrderForm.value['profileType'] == 'Student') {
      this.profileType = 'Student';
      this.newClassroomIdList = [];
      this.studentsData = [];
    }
  }

  private getAcademicData() {
    const params = {
      includeFutureYears: false
    };
    this.lookupService.getAcademicYearsWithParam(params).subscribe(
      (result) => {
        this.academicYears = result;
      },
      (error) => {
        this.academicYears = [];
      }
    );
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(params => {
      console.log("params " + JSON.stringify(params))
      this.profileType = params.profileType;
      this.academicYear = params.academicYear;
      this.newClassroomIdList = params.newClassroomIdList;
      this.productType = params.productType;
      this.status = params.status;
      this.department = params.department;

      this.productOrderForm.patchValue(params);
      if (this.productOrderForm.value['profileType'] == 'Student') {
        this.getStudentOrdersByProductTypeAndOrderStatus();
      } else if (this.productOrderForm.value['profileType'] == 'Employee') {
        this.getEmployeeOrdersByProductTypeAndOrderStatus();
      }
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

  private createForm() {
    this.productOrderForm = this.formBuilder.group({
      profileType: ['Student', Validators.required],
      academicYear: [null, Validators.required],
      productType: [null, Validators.required],
      department: [null],
      status: [null, Validators.required],
    });
  }

  getStudentOrdersByProductTypeAndOrderStatus() {
    this.loading = true;
    this.spinner.show();
    this.productService.getStudentOrdersByProductTypeAndOrderStatus(this.newClassroomIdList, this.productOrderForm.value['productType'], this.productOrderForm.value['status']).subscribe((response) => {
      this.studentsData = response;
      this.mapStudentImage();
      this.loading = false;
      this.spinner.hide();
    }, (error) => {
      if (error.status == 406) {
        this.studentsData = [];
      }
      this.spinner.hide();
    });
  }

  getEmployeeOrdersByProductTypeAndOrderStatus() {
    this.productService.getEmployeeOrdersByProductTypeAndOrderStatus(this.productOrderForm.value['department'], this.productOrderForm.value['productType'], this.productOrderForm.value['status']).subscribe((response) => {
      this.studentsData = response;
      this.loading = false;
      this.spinner.hide();
    }, (error) => {
      this.spinner.hide();
      if (error.status == 406) {
        this.studentsData = [];
      }
    });
  }

  submit() {
    this.isSubmitted = true;
    console.log(this.productOrderForm.value);
    if (this.productOrderForm.value['profileType'] == 'Student') {
      this.getStudentOrdersByProductTypeAndOrderStatus();
    } else if (this.productOrderForm.value['profileType'] == 'Employee') {
      this.getEmployeeOrdersByProductTypeAndOrderStatus();
    }
  }

  onYearChange() {

  }
  newClassroomChanged(event) {

  }

  mapStudentImage() {
    const studentImages: any[] = JSON.parse(sessionStorage.getItem('studentImages'));
    console.log('studentImages get' + studentImages);
    if (this.studentsData && this.studentsData.length > 0) {
      this.studentsData.forEach((student) => {
        console.log('student ' + student.studentProfileId)
        if (studentImages) {
          const filter = studentImages.filter(image => image['name'].startsWith(student.studentProfileId));
          console.log('filtered list ' + JSON.stringify(filter))
          if (filter && filter.length > 0) {
            student['imageUrl'] = filter[0].url;
          }
          else {
            student['imageUrl'] = Images.user;
          }
        }
      });
    }
    console.log(' studentsData la ' + JSON.stringify(this.studentsData))
  }
}