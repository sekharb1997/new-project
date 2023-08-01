import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DefaultDateOption, LookupService } from 'projects/common/src/lib';
import { EmployeeService } from 'projects/hr/src/app/core/service/employee.service';
import { concat, Observable, of, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, filter, switchMap, tap } from 'rxjs/operators';

@Component({
  selector: 'app-assignee-filter',
  templateUrl: './assignee-filter.component.html',
  styleUrls: ['./assignee-filter.component.scss']
})
export class AssigneeFilterComponent implements OnInit {

  @Input() showEmployee = false;
  reportForm: FormGroup;
  academicYears: string[] = [];
  employees: any = [];
  employeeLoading = false;
  employeeInput$ = new Subject<string>();

  @Output()
  reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

  constructor(
    private formBuilder: FormBuilder,
    private employeeService: EmployeeService,
    private lookupService: LookupService) {
    this.createForm();
  }

  ngOnInit(): void {
    this.getAcademicData();
    this.loadEmployee();
  }

  private createForm() {
    this.reportForm = this.formBuilder.group({
      academicYear: null,
      employee: null
    });
  }

  generateReport() {
    if (this.reportForm.invalid) {
      return;
    }
    const formValue = this.reportForm.value;
    const result: Record<string, string> = {
      academicYear: formValue?.academicYear,
      employeeProfileId: formValue?.employee?.employeeProfileId,
      employeeId: formValue?.employee?.employeeId,
      firstName: formValue?.employee?.firstName,
      lastName: formValue?.employee?.lastName,
      // department: formValue?.employee?.department
    }
    this.reportClick.emit(result);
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

  private loadEmployee() {
    // this.spinner.show();
    this.employeeService.getAllEmployees().subscribe((data) => {
      this.employees = data;
      // this.spinner.hide();
    },
      error => {
        this.employees = [];
        // this.spinner.hide();
      });
  }

}
