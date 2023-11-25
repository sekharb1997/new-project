import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { CommonUtility, DefaultDateOption, ExcelExportService, LookupService } from 'projects/common/src/lib';
import { EmployeeService } from 'projects/hr/src/app/core/service/employee.service';
import { LookupCategory } from 'models';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-enquiry-report',
  templateUrl: './enquiry-report.component.html',
  styleUrls: ['./enquiry-report.component.scss']
})
export class EnquiryReportComponent implements OnInit {

  enquiryForm: FormGroup;
  academicYear: string;
  admittedClass: string
  academicYears: string[] = [];
  lookupCategory: any = LookupCategory;
  columnMetaInfo: any;
  classList: any[] = [];
  classroomId: number;
  elseBlock: boolean = false;
  isEditButton: boolean = true;
  isFormSubmitted: boolean;
  enquiryReport: any;
  getRowClass: any;
  loading: boolean;
  search: any;
  total: number;
  newSprints: any[] = []

  constructor(
    private formBuilder: FormBuilder,
    private employeeService: EmployeeService,
    private lookupService: LookupService,
    private activatedRoute: ActivatedRoute,
    private exportService: ExcelExportService
  ) { }

  ngOnInit(): void {
    this.getAcademicData()
    this.createForm()
    this.getQueryData()
  }

  private createForm() {
    this.enquiryForm = this.formBuilder.group({
      academicYear: null,
      admittedClass: null
    });
  }

  private getQueryData() {
    this.activatedRoute.queryParams.subscribe(result => {
      this.academicYear = result.academicYear;
      this.admittedClass = result.admittedClass
      if (this.academicYear) {
        this.sendData(this.academicYear);
      }
      this.enquiryForm.patchValue({
        academicYear: result.academicYear,
        admittedClass: result.admittedClass
      })
      this.employeeService.getEnquiryData(this.academicYear, this.admittedClass).subscribe((res: any) => {
        this.enquiryReport = res
      })
    })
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

  download() {
    const data: any[] = this.enquiryReport.map((x, index) => {
      const temp = {
        "S.No": index + 1,
        "Student Name": x['studentFullName'],
        "Admitted/Enquired Class": x["admittedClass"],
        'Enquiry Date': x["enquiryDate"],
        "Status": x["enquiryStatus"],
        "Next Followup Date": x["nextFollowUpDate"],
        "Primary Contact Name": x["contactDTO"]?.primaryName,
        "Primary Contact Mobile": x["contactDTO"]?.primaryMobile,
      };
      return temp;
    });
    this.exportService.exportAsExcelFile(data, "Year and Class Wise Enquiry Report");
  }

  sendEnquiryReport() {
    this.employeeService.getEnquiryData(this.enquiryForm.value.academicYear, this.enquiryForm.value.admittedClass).subscribe((res: any) => {
      this.enquiryReport = res
    })
  }

  sendData(data: any) {
    this.employeeService.getClassroomId(data).subscribe((res) => {
      this.classList = res
    })
  }
}
