import { Component, OnInit, Output,EventEmitter } from '@angular/core';
import { FormGroup,FormBuilder } from '@angular/forms';
import { DefaultDateOption, LookupService } from 'projects/common/src/lib';
import { EmployeeService } from 'projects/hr/src/app/core/service/employee.service';

@Component({
  selector: 'app-gradewise-filter',
  templateUrl: './gradewise-filter.component.html',
  styleUrls: ['./gradewise-filter.component.scss']
})
export class GradewiseFilterComponent implements OnInit {

  academicYears: string[] = [];
  reportForm: FormGroup
  
  @Output()
  reportClick: EventEmitter<Record<string, any>> = new EventEmitter();
  constructor( private formBuilder: FormBuilder,
    private employeeService: EmployeeService,
    private lookupService: LookupService) {
      this.createForm();
     }

  ngOnInit(): void {
    this.getAcademicData();
  }

  private createForm() {
    this.reportForm = this.formBuilder.group({
      academicYear: null,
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
    const formValue = this.reportForm.value;
    const result: Record<string, string> = {
      academicYear: formValue?.academicYear,
    }
    this.reportClick.emit(result);
  }
  }

