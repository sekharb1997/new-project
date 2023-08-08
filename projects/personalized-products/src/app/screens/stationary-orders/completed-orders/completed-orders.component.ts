import { Component, OnInit, ViewChild } from '@angular/core';
import { SelectionType } from '@swimlane/ngx-datatable';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { LookupService, RoleService, UploadService } from 'projects/common/src/lib';
import { PersonalizedProductsService } from '../../../core';

@Component({
  selector: 'completed-orders',
  templateUrl: './completed-orders.component.html',
  styleUrls: ['./completed-orders.component.scss']
})
export class CompletedOrdersComponent implements OnInit {
  orderDetails: any = [];
  orderData: any = [];
  tempOrders: any = [];
  schoolColumns: any = [];
  @ViewChild('orderHistoryTable') table: any;
  isSubmitted: any = false;
  loading: any = false;
  school: any;
  selected = [];
  SelectionType = SelectionType;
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

  onProfileTypeChanged() {
    this.getAllSchoolsOrdersByOrderStatusList();
  }

  getAllSchoolsOrdersByOrderStatusList() {
    this.loading = true;
    this.spinner.show();
    this.productService.getAllSchoolsOrdersByOrderStatusList('Completed', 'Processing', this.profileType).subscribe((response) => {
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
    console.log(' onAccordianClick '+JSON.stringify(order));
    order.isOpen = !order.isOpen;
    if(this.profileType === 'Student') {
      this.getStudentOrdersByOrderId(order?.orderId, order.schoolProfile?.schoolCd);
    } else if (this.profileType === 'Employee') {
      this.getStationaryEmployeeOrdersByOrderId(order?.orderId, order.schoolProfile?.schoolCd);
    }
  }

  getStudentOrdersByOrderId(orderId, schoolCode) {
    console.log(" getStudentOrdersByOrderId "+orderId+" schoolCode "+schoolCode)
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

  changeStudentOrder(event, row, order) {
    event.stopPropagation();
    this.spinner.show();
    row['orderStatus'] = 'Completed';
    row['profileType'] = this.profileType;
    this.productService.updateStudentOrder(row, order.schoolProfile?.schoolCd).subscribe(res => {
      this.spinner.hide();
      this.toastr.success('Order changed successfully', 'Success');
      if(this.profileType === 'Student') {
        this.getStudentOrdersByOrderId(order.orderId,order.schoolProfile?.schoolCd);
      } else if (this.profileType === 'Employee') {
        this.getStationaryEmployeeOrdersByOrderId(order.orderId,order.schoolProfile?.schoolCd);
      }
    }, err => {
      this.spinner.hide();
      this.toastr.error(err?.error?.message, 'Error');
    })
  }

  download(event, order) {
    event.stopPropagation();
    const params = {
      module: 'PersonalizedProducts',
      fileName: order.productType + '/' + order.orderId,
      selectedSchool : order.schoolProfile.schoolId,
    }
    console.log(" order "+JSON.stringify(order));
    this.productService.getDocument(params).subscribe((data) => {
      if (data.status != 406) {
        window.open(data.URL, '_blank');
      }
    }, err => {
      if (err.status === 406) {
        this.spinner.hide();
        this.toastr.error(err?.error?.message, 'Error');
      }
    });
  }

  reOrder(event, row) {
    console.log(row)
    event.stopPropagation();
    const params = [];
    if(this.selected && this.selected.length > 0) {
      this.selected.forEach(item => {
        params.push(item.student?.studentProfileId);
      });
    }
    this.spinner.show();
    this.productService.reOrder(row.orderId, row.productType, params, row.schoolProfile?.schoolCd, this.profileType).subscribe(res => {
      this.spinner.hide();
      this.toastr.success('Order placed successfully', 'Success');
    }, err => {
      this.spinner.hide();
      this.toastr.error(err?.error?.message, 'Error');
    })
  }

  onSelect({ selected }) {
    this.selected.splice(0, this.selected.length);
    this.selected.push(...selected);
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
