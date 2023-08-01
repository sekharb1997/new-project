import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EmployeeService } from '@hr-core';
import { EmployeeField, LookupCategory } from 'models';
import { LookupService } from "projects/common/src/public-api";

@Component({
    selector: 'employee-report-filter',
    templateUrl: "./employee.component.html",
    styleUrls: ["employee.component.scss"],
})
export class EmployeeReportFilterComponent implements OnInit {

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    employeeForm: FormGroup;
    missingFieldData: EmployeeField[];
    employeeStatusOptions: any[];
    designationOptions: any[];
    departmentOptions: any[];
    departmentList: any = "";
    designationList: any = "";

    constructor(private formBuilder: FormBuilder, private employeeService: EmployeeService,
        private lookupService: LookupService) {
        this.createForm();
    }

    ngOnInit() {
        this.getDesignationOptions();
        this.getDepartmentOptions();
    }

    private createForm() {
        this.employeeForm = this.formBuilder.group({
            designationList: [null],
            departmentList: [null]
        });
    }

    private getDesignationOptions() {
        this.lookupService.lookup(LookupCategory.Designation).subscribe((x) => {
            this.designationOptions = x;
            this.selectAllForDropdownItems(this.designationOptions);
        });
    }

    private getDepartmentOptions() {
        this.lookupService.lookup(LookupCategory.Department).subscribe((x) => {
            this.departmentOptions = x;
            this.selectAllForDropdownItems(this.departmentOptions);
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

    generateReport() {
        if (this.employeeForm.invalid) {
            return;
        }
        const formValue = this.employeeForm.value;
        this.reportClick.emit({
            designationList: formValue.designationList,
            departmentList: formValue.departmentList
        });
    }
}
