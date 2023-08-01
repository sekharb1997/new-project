import { Component, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { PersonalizedProductsService } from "../../../core";
import { NgxSpinnerService } from 'ngx-spinner';
import { Images } from 'projects/personalized-products/src/app/core/constant';


@Component({
    selector: 'product-order',
  templateUrl: './product-order.component.html',
  styleUrls: ['./product-order.component.scss']
})
export class ProductOrderComponent implements OnInit {

    academicYear:any;
    isSubmitted:any =  false;
    studentsData:any = [];
    newClassroomIdList:any = [];
    productType:any;
    status:any;
    productOrderForm:FormGroup;
    loading:boolean = false;
    @ViewChild('studentVerificationTable') table: any;
    academicYears: string[] = [];
    products = [{productName:'ID Card',productType:'IdCard'},
                    {productName:'Progress Report',productType:'ProgressReport'},
                    {productName:'File',productType:'File'},
                    {productName:'Calendar',productType:'Calendar'}];

    orderStatus = ['Pending','Processing','Completed'];
                

    constructor(private activedRoute: ActivatedRoute,
        private spinner: NgxSpinnerService,
        private formBuilder: FormBuilder,
        private productService: PersonalizedProductsService){
            this.createForm();
    }
    ngOnInit() {
        this.getQueryData();
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(params => {
            console.log("params "+JSON.stringify(params))
            this.academicYear = params.academicYear;
            this.newClassroomIdList = params.newClassroomIdList;
            this.productType = params.productType;
            this.status = params.status;

            this.productOrderForm.patchValue(params);
            this.getStudentOrdersByProductTypeAndOrderStatus();
        });        
    }

    private createForm()
    {
        this.productOrderForm = this.formBuilder.group({
            academicYear:[null, Validators.required],
            productType:[null, Validators.required],
            status:[null, Validators.required],
          });
    }

    getStudentOrdersByProductTypeAndOrderStatus()
    {
        this.loading = true;
        this.spinner.show();
        this.productService.getStudentOrdersByProductTypeAndOrderStatus(this.newClassroomIdList,this.productOrderForm.value['productType'],this.productOrderForm.value['status']).subscribe((response) => {
        this.studentsData = response;
        this.mapStudentImage();
        this.loading = false;
        this.spinner.hide();
        },(error) => {
        if(error.status == 406)
        {
            this.studentsData = [];
        }
        this.spinner.hide();
        });
    }

    submit()
    {   
        this.isSubmitted = true;
        console.log(this.productOrderForm.value);
        this.getStudentOrdersByProductTypeAndOrderStatus();
    }

    onYearChange()
    {

    }
    newClassroomChanged(event)
    {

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