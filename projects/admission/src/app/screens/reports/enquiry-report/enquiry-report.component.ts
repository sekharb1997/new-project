import { Component, OnInit } from '@angular/core';
import { FormGroup,FormBuilder } from '@angular/forms';
import { DefaultDateOption, LookupService } from 'projects/common/src/lib';
import { EmployeeService } from 'projects/hr/src/app/core/service/employee.service';
import { LookupCategory } from 'models';

@Component({
  selector: 'app-enquiry-report',
  templateUrl: './enquiry-report.component.html',
  styleUrls: ['./enquiry-report.component.scss']
})
export class EnquiryReportComponent implements OnInit {

  enquiryForm: FormGroup;
  academicYear: string;
  academicYears: string[] = [];
  lookupCategory: any = LookupCategory;
  columnMetaInfo:any;

  isEditButton: boolean = true;
  isFormSubmitted: boolean;


  gradewiseReport:any;
  getRowClass:any;
  loading:boolean;
  search:any;
  total:number;
  newSprints:any[]=[]

  constructor(
    private formBuilder: FormBuilder,
    private employeeService: EmployeeService,
    private lookupService: LookupService
  ) { }

  ngOnInit(): void {
    this.getAcademicData()
    this.createForm()
  }

  private createForm() {
    this.enquiryForm = this.formBuilder.group({
      academicYear: null,
      admittedClass: [""]
    });
  }
  sendEnquiryReport(){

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
  
  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }
  download(){

  }
}
