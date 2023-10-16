import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { LookupService } from 'projects/common/src/lib';
import { EnquiryService } from '../../../core/service/enquiry.service';


@Component({
  selector: 'app-gradewise-enquiry',
  templateUrl: './gradewise-enquiry.component.html',
  styleUrls: ['./gradewise-enquiry.component.scss']
})
export class GradewiseEnquiryComponent implements OnInit {

  academicYear: string;
  academicYears: string[] = [];
  columnMetaInfo:any;
  gradewiseReport:any;
  getRowClass:any;
  elseBlock: boolean = false;

  loading:boolean;
  search:any;
  total:number;
  newSprints:any[]=[]

  constructor(
    private spinner: NgxSpinnerService,
    private enquiryService: EnquiryService,
    private lookupService: LookupService,
    private activedRoute: ActivatedRoute
  ) { }

  ngOnInit(): void {
   this.getAcademicData()
   this.getQueryData()
  }
  
  private getAcademicData() {
    const params = {
      includeFutureYears: true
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
    this.activedRoute.queryParams.subscribe(result => {
      this.academicYear=result.academicYear
       this.enquiryService.getGradeEnquiry(this.academicYear).subscribe((res:any)=>{
             this.gradewiseReport=res
             console.log(this.gradewiseReport)
       })
      // if (result?.academicYear) {
      //   this.academicYear = result?.academicYear;
      // }
    })
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }

  filterChanged(){
    this.enquiryService.getGradeEnquiry(this.academicYear).subscribe((res:any)=>{
      this.gradewiseReport=res
})
  }

  download(){

  }
}
