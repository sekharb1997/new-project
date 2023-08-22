import { Component, OnInit, ViewChild } from '@angular/core';
import { SelectionType } from '@swimlane/ngx-datatable';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { LookupService, RoleService } from 'projects/common/src/lib';
import Swal from 'sweetalert2';
import { PersonalizedProductsService } from '../../../core';
import { Images } from 'projects/personalized-products/src/app/core/constant';
import { LookupCategory } from 'models';

@Component({
  selector: 'new-order',
  templateUrl: './new-order.component.html',
  styleUrls: ['./new-order.component.scss']
})
export class NewOrderComponent implements OnInit {
  profileTypes = ['Student', 'Employee'];
  profileType: any = 'Student';
  productType: any = "";
  orderStatus: any = 'NotOrdered';
  departmentOptions: any = [];
  department: any;
  showNote = true;
  newClassroomIdList: any = [];
  @ViewChild('studentVerificationTable') table: any;
  studentsData: any = [];
  selected: any[] = [];
  loading: boolean;
  SelectionType = SelectionType;
  isSubmitted = false;
  constructor(
    private spinner: NgxSpinnerService,
    private roleService: RoleService,
    private toastr: ToastrService,
    private productService: PersonalizedProductsService,
    private lookupService: LookupService
  ) { }

  ngOnInit(): void {
    this.getDepartmentOptions();
  }

  onProfileTypeChanged() {
    if (this.profileType == 'Employee') {
      this.productType = 'IdCard';
      this.department = [];
    } else if (this.profileType == 'Student') {
      this.newClassroomIdList = [];
    }
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

  getDepartmentOptions() {
    this.productService.getDepartments().subscribe((x) => {
      // this.departmentOptions = x;
      if(x && x.length > 0) {
        x.forEach(element => {
          this.departmentOptions.push({
            value: element
          })
        });
      }
      this.selectAllForDropdownItems(this.departmentOptions);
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

  newClassroomChanged(event) {
  }

  submit() {
    this.isSubmitted = true;
    if (this.profileType === 'Student') {
      console.log(this.newClassroomIdList);
      this.spinner.show();
      if (this.orderStatus == 'NotOrdered') {
        this.getStudentOrdersByProductTypeAndOrderStatus();
      }
      if (this.orderStatus == 'all') {
        this.getStudentsByClassroomListAndVerificationStatus();
      }
    } else if (this.profileType === 'Employee') {
      this.spinner.show();
      if (this.orderStatus == 'NotOrdered') {
        this.getEmployeeOrdersByProductTypeAndOrderStatus();
      }
      if (this.orderStatus == 'all') {
        this.getEmployeeByDepartmentListAndVerificationStatus();
      }
    }
  }

  placeOrder() {
    let profileIds: any[] = [];
    if (this.profileType === 'Student') {
      profileIds = this.selected?.map(student => {
        return student.studentProfileId;
      });
    } else if (this.profileType === 'Employee') {
      profileIds = this.selected?.map(student => {
        return student.employeeProfileId;
      });
    }
    console.log('profileIds ' + JSON.stringify(profileIds))
    this.spinner.show();
    this.productService.placeOrder(profileIds, this.productType, this.profileType).subscribe((response) => {
      this.spinner.hide();
      Swal.fire({
        title: `Success`,
        text: "Order Placed successfully",
        icon: 'success',
        showCancelButton: false,
        confirmButtonColor: '#3085d6',
        confirmButtonText: 'Ok',
        allowOutsideClick: false
      }).then((result) => {
        if (result.isConfirmed) {
          if (this.productType === 'Student') {
            this.spinner.show();
            if (this.orderStatus == 'NotOrdered') {
              this.getStudentOrdersByProductTypeAndOrderStatus();
            }
            if (this.orderStatus == 'all') {
              this.getStudentsByClassroomListAndVerificationStatus();
            }
          } else if (this.productType === 'Employee') {
            this.spinner.show();
            if (this.orderStatus == 'NotOrdered') {
              this.getEmployeeOrdersByProductTypeAndOrderStatus();
            }
            if (this.orderStatus == 'all') {
              this.getEmployeeByDepartmentListAndVerificationStatus();
            }
          }
        }
        this.selected = [];
      });
    }, (error) => {
      this.spinner.hide();
      if (error.status == 406) {
        this.selected = [];
      }
    });
  }

  orderStatusChanged() {
    console.log('orderStatus ' + this.orderStatus)
  }
  onSelect({ selected }) {
    this.selected = selected;
    console.log('selected ' + JSON.stringify(this.selected))
  }


  getStudentsByClassroomListAndVerificationStatus() {
    this.productService.getStudentsByClassroomListAndVerificationStatus(this.newClassroomIdList, 'Y').subscribe((response) => {
      this.studentsData = response;
      this.mapStudentImage();
      this.spinner.hide();
      console.log('sd ' + JSON.stringify(this.studentsData))
    }, (error) => {
      this.spinner.hide();
      if (error.status == 406) {
        this.studentsData = [];
      }
    })
  }


  getStudentOrdersByProductTypeAndOrderStatus() {
    this.productService.getStudentOrdersByProductTypeAndOrderStatus(this.newClassroomIdList, this.productType, this.orderStatus).subscribe((response) => {
      this.studentsData = response;
      this.mapStudentImage();
      this.spinner.hide();
    }, (error) => {
      this.spinner.hide();
      if (error.status == 406) {
        this.studentsData = [];
      }
    });
  }

  getEmployeeByDepartmentListAndVerificationStatus() {
    this.productService.getEmployeeByDepartmentListAndVerificationStatus(this.department, 'Y').subscribe((response) => {
      this.studentsData = response;
      // this.mapStudentImage();
      this.spinner.hide();
      console.log('sd ' + JSON.stringify(this.studentsData))
    }, (error) => {
      this.spinner.hide();
      if (error.status == 406) {
        this.studentsData = [];
      }
    })
  }

  getEmployeeOrdersByProductTypeAndOrderStatus() {
    this.productService.getEmployeeOrdersByProductTypeAndOrderStatus(this.department, this.productType, this.orderStatus).subscribe((response) => {
      this.studentsData = response;
      // this.mapStudentImage();
      this.spinner.hide();
    }, (error) => {
      this.spinner.hide();
      if (error.status == 406) {
        this.studentsData = [];
      }
    });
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
