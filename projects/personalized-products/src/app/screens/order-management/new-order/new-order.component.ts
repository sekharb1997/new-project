import { Component, OnInit, ViewChild } from '@angular/core';
import { SelectionType } from '@swimlane/ngx-datatable';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { RoleService } from 'projects/common/src/lib';
import Swal from 'sweetalert2';
import { PersonalizedProductsService } from '../../../core';
import { Images } from 'projects/personalized-products/src/app/core/constant';

@Component({
  selector: 'new-order',
  templateUrl: './new-order.component.html',
  styleUrls: ['./new-order.component.scss']
})
export class NewOrderComponent implements OnInit {

  productType:any = "";
  orderStatus:any = 'NotOrdered';

  showNote=true;
  
  newClassroomIdList:any = [];
  @ViewChild('studentVerificationTable') table: any;
  studentsData: any = [];
  selected: any[] = [];
  loading: boolean;
  SelectionType = SelectionType;
  isSubmitted =false;
  constructor(
    private spinner: NgxSpinnerService,
    private roleService: RoleService,
    private toastr: ToastrService,
    private productService: PersonalizedProductsService
  ) { }

  ngOnInit(): void {
  }
  
  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

  newClassroomChanged(event)
  {


  }

  submit()
  {
    this.isSubmitted =true;
    console.log(this.newClassroomIdList);
    this.spinner.show();
    if(this.orderStatus == 'NotOrdered')
    {
      this.getStudentOrdersByProductTypeAndOrderStatus();
    }
    if(this.orderStatus == 'all')
    {
      this.getStudentsByClassroomListAndVerificationStatus();
    }

  }

  placeOrder(){
    const profileIds:any[] = this.selected?.map( student => {
      return student.studentProfileId;
    });
    console.log('profileIds '+JSON.stringify(profileIds))
    this.spinner.show();
    this.productService.placeOrder(profileIds,this.productType).subscribe((response) =>
    {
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
          this.spinner.show();
          if(this.orderStatus == 'NotOrdered')
          {
            this.getStudentOrdersByProductTypeAndOrderStatus();
          }
          if(this.orderStatus == 'all')
          {
            this.getStudentsByClassroomListAndVerificationStatus();
          }
        }
        this.selected = [];
      });
    },(error) => {
      this.spinner.hide();
      if(error.status == 406)
      {
        this.selected = [];
      }
    });
  }

  orderStatusChanged()
  {
    console.log('orderStatus '+this.orderStatus)
      }
  onSelect({ selected }) {
    this.selected = selected;
    console.log('selected '+JSON.stringify(this.selected))
  }


  getStudentsByClassroomListAndVerificationStatus()
  {
      this.productService.getStudentsByClassroomListAndVerificationStatus(this.newClassroomIdList,'Y').subscribe((response) => {
        this.studentsData = response;
        this.mapStudentImage();
        this.spinner.hide();
        console.log('sd '+JSON.stringify(this.studentsData))
      },(error) => {
        if(error.status == 406)
        {
          this.studentsData = [];
          
        }
        this.spinner.hide();
      })
  }


  getStudentOrdersByProductTypeAndOrderStatus()
  {
    this.productService.getStudentOrdersByProductTypeAndOrderStatus(this.newClassroomIdList,this.productType,this.orderStatus).subscribe((response) => {
      this.studentsData = response;
      this.mapStudentImage();
      this.spinner.hide();
    },(error) => {
      this.spinner.hide();
      if(error.status == 406)
      {
        this.studentsData = [];
        
      }
    });
  }

  
  mapStudentImage()
  {
    const studentImages :any[] = JSON.parse(sessionStorage.getItem('studentImages'));
    console.log('studentImages get'+studentImages);
      this.studentsData.forEach((student) => {
        console.log('student '+student.studentProfileId)
          const filter= studentImages.filter( image => image['name'].startsWith(student.studentProfileId));
          console.log('filtered list '+JSON.stringify(filter))
          if(filter && filter.length > 0)
          {
            student['imageUrl'] = filter[0].url;
          }
          else{
            student['imageUrl']  = Images.user;
          }
      });
      console.log(' studentsData la '+JSON.stringify(this.studentsData))
  }
}
