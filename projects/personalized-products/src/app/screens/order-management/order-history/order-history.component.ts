import { Component, OnInit, ViewChild } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { LookupService, RoleService } from 'projects/common/src/lib';
import { PersonalizedProductsService } from '../../../core';

@Component({
  selector: 'order-history',
  templateUrl: './order-history.component.html',
  styleUrls: ['./order-history.component.scss']
})
export class OrderHistoryComponent implements OnInit {
  academicYears: string[] = [];
  orderDetails: any = [];
  academicYear: string;
  productType: any = "";
  loading: any = false;
  @ViewChild('orderHistoryTable') table: any;
  orderData: any = [];
  isSubmitted: any = false;
  profileTypes = ['Student', 'Employee'];
  profileType: any = 'Student';

  constructor(
    private spinner: NgxSpinnerService,
    private roleService: RoleService,
    private toastr: ToastrService,
    private lookupService: LookupService,
    private productService: PersonalizedProductsService,
  ) { }

  ngOnInit(): void {
    this.getAcademicData();
  }

  onProfileTypeChanged() {
    if (this.profileType == 'Employee') {
      this.productType = 'IdCard';
    }
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

  private getAcademicData() {
    const params = {
      includeFutureYears: false
    };
    this.lookupService.getAcademicYearsWithParam(params).subscribe(
      (result) => {
        this.academicYears = result;
        this.academicYear = result[0];
      },
      (error) => {
        this.academicYears = [];
      }
    );
  }

  submit() {
    this.isSubmitted = true;
    this.getOrdersByProductTypeAcademicYear();
    console.log("od " + JSON.stringify(this.orderData))
  }

  getOrdersByProductTypeAcademicYear() {
    this.loading = true;
    this.spinner.show();
    this.productService.getOrdersByProductTypeAcademicYear(this.productType, this.academicYear, this.profileType).subscribe((response) => {
      this.spinner.hide();
      this.loading = false;
      this.orderData = response;
    }, (error) => {
      if (error.status == 406) {
        this.orderData = [];
        this.spinner.hide();
      }
    });
  }

  onAccordianClick(order) {
    order.isOpen = !order.isOpen
    console.log('order ' + JSON.stringify(order));
    const schoolCode = window.sessionStorage.getItem('orgCode');
    if(this.profileType === 'Student') {
      this.getStudentOrdersByOrderId(order?.orderId, schoolCode);
    } else if (this.profileType === 'Employee') {
      this.getStationaryEmployeeOrdersByOrderId(order?.orderId, schoolCode);
    }
  }


  getStudentOrdersByOrderId(orderId, schoolCode) {
    this.spinner.show();
    this.productService.getStationaryStudentOrdersByOrderId(orderId, schoolCode).subscribe((response) => {

      this.orderDetails = response;
      this.spinner.hide();
    }, (error) => {
      this.orderDetails = [];
      this.spinner.hide();
    });
  }

  getStationaryEmployeeOrdersByOrderId(orderId, schoolCode) {
    this.spinner.show();
    this.productService.getStationaryEmployeeOrdersByOrderId(orderId, schoolCode).subscribe((response) => {
      this.orderDetails = response;
      this.spinner.hide();
    }, (error) => {
      this.orderDetails = [];
      this.spinner.hide();
    });
  }

}
