import { Component, OnInit, ViewChild } from '@angular/core';
import { SelectionType } from '@swimlane/ngx-datatable';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { RoleService, UploadService } from 'projects/common/src/lib';
import Swal from 'sweetalert2';
import { PersonalizedProductsService } from '../../../core';
import { Images } from 'projects/personalized-products/src/app/core/constant';

@Component({
  selector: 'pending-orders',
  templateUrl: './pending-orders.component.html',
  styleUrls: ['./pending-orders.component.scss']
})
export class PendingOrdersComponent implements OnInit {

  orderDetails: any = [];
  orderData: any = [];
  tempOrders: any = [];
  schoolColumns: any = [];
  @ViewChild('orderHistoryTable') table: any;
  isSubmitted: any = false;
  loading: any = false;
  school: any;
  profileTypes = ['Student', 'Employee'];
  profileType: any = 'Student';

  constructor(
    private spinner: NgxSpinnerService,
    private roleService: RoleService,
    private toastr: ToastrService,
    private uploadService: UploadService,
    private productService: PersonalizedProductsService
  ) { }

  ngOnInit(): void {
    this.getAllSchoolsOrdersByOrderStatusList();
  }

  submit() {
    this.getAllSchoolsOrdersByOrderStatusList();
  }

  getAllSchoolsOrdersByOrderStatusList() {
    this.loading = true;
    this.spinner.show();
    this.productService.getAllPendingSchoolsOrdersByOrderStatusList('Pending', this.profileType).subscribe((response) => {
      this.spinner.hide();
      this.loading = false;
      this.orderData = response;
      this.tempOrders = response;
      if (this.orderData && this.orderData?.length > 0) {
        this.schoolColumns = [];
        this.orderData.forEach((item) => {
          this.schoolColumns.push({
            id: item.schoolProfile?.schoolId,
            name: item.schoolProfile?.schoolName,
            isVisible: true
          });
        });
        const key = 'name';
        this.schoolColumns = [...new Map(this.schoolColumns.map(item =>
          [item[key], item])).values()];
        this.selectAllForDropdownItems(this.schoolColumns);
        this.school = [...new Set(this.schoolColumns.map(item => item.name))];
      }
    }, (error) => {
      if (error.status == 406) {
        this.orderData = [];
        this.spinner.hide();
      }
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

  filterChange() {
    if (this.tempOrders && this.tempOrders?.length > 0) {
      const list = [];
      this.tempOrders.forEach((item) => {
        if (this.school.includes(item.schoolProfile?.schoolName)) {
          list.push(item);
        }
      });
      this.orderData = list;
    }
  }

  onAccordianClick(order) {
    order.isOpen = !order.isOpen;
    if(this.profileType === 'Student') {
      this.getStudentOrdersByOrderId(order?.orderId, order.schoolProfile?.schoolCd);
    } else if (this.profileType === 'Employee') {
      this.getStationaryEmployeeOrdersByOrderId(order?.orderId, order.schoolProfile?.schoolCd);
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

  download(event, order) {
    event.stopPropagation();
    const params = {
      module: 'PersonalizedProducts',
      fileName: order.productType + '/' + order.orderId
    }
    this.uploadService.getDocument(params).subscribe((data) => {
      if (data.status != 406) {
        window.open(data.URL, '_blank');
      }
    }, err => {
      if (err.status === 406) {
        Swal.fire({
          title: 'Document has been generated',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#3085d6',
          cancelButtonColor: '#3085d6',
          confirmButtonText: 'Download',
          cancelButtonText: 'Regenerate New',
          allowOutsideClick: false
        }).then((result) => {
          if (result.isConfirmed) {
            this.spinner.show();
            this.productService.printDocument(order.productType, order.orderId, order.schoolProfile?.schoolCd, this.profileType).subscribe((link: any) => {
              window.open(link.value, '_blank');
              this.spinner.hide();
            },
              error => {
                this.spinner.hide();
                this.toastr.error(error?.error?.message, 'Error');
              });
          } else if (result.isDismissed) {
            this.spinner.show();
            this.productService.printDocument(order.productType, order.orderId, order.schoolProfile?.schoolCd, this.profileType).subscribe((link: any) => {
              window.open(link.value, '_blank');
              this.spinner.hide();
            },
              error => {
                this.spinner.hide();
                this.toastr.error(error?.error?.message, 'Error');
              });
          }
        });
      }
    });
  }

  updateOrderStatus(event, order) {
    event.stopPropagation();
    this.productService.updateOrderStatus(order.schoolProfile?.schoolCd, order.orderId, this.profileType).subscribe(res => {
      this.productService.printDocument(order.productType, order.orderId, order.schoolProfile?.schoolCd, this.profileType).subscribe((link: any) => {
        
        this.spinner.hide();
      },
        error => {
          this.spinner.hide();
          this.toastr.error(error?.error?.message, 'Error');
        });
      if (res) {
        this.toastr.success('Order status changed to in progress sucessfully', 'Success');
      }
    }, err => {
      this.toastr.error(err?.error?.message, 'Error');
    });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
