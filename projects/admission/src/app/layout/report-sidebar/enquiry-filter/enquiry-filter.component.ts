import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { FormGroup,FormBuilder } from '@angular/forms';
import { DefaultDateOption, LookupService } from 'projects/common/src/lib';
import { EmployeeService } from 'projects/hr/src/app/core/service/employee.service';
import { LookupCategory } from 'models';

@Component({
  selector: 'app-enquiry-filter',
  templateUrl: './enquiry-filter.component.html',
  styleUrls: ['./enquiry-filter.component.scss']
})
export class EnquiryFilterComponent implements OnInit {
  lookupCategory: any = LookupCategory;
  isCourse = false;
  isEditButton: boolean = true;
  isFormSubmitted: boolean;
  classList:any;
 
  academicYears: string[] = [];
  reportForm: FormGroup

  @Output()
  reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

  constructor(
    private formBuilder: FormBuilder,
    private employeeService: EmployeeService,
    private lookupService: LookupService
  ) { }

  ngOnInit(): void {
    this.getAcademicData();
    this.createForm()
  }

  private createForm() {
    this.reportForm = this.formBuilder.group({
      academicYear: null,
      admittedClass:null
    });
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

  generateReport(){
    if (this.reportForm.invalid) {
      return;
    }
    this.reportClick.emit(this.reportForm.value);
  }


  

  sendData(data:any){
    this.employeeService.getClassroomId(data).subscribe((res) => {
        this.classList=res
    })
  }
}
