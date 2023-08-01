import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EmployeeService } from '@hr-core';
import { EmployeeField } from 'models';

@Component({
    selector: 'missing-information-report-filter',
    templateUrl: "./missing-information.component.html",
    styleUrls: ["missing-information.component.scss"],
})
export class MissingInformationReportFilterComponent implements OnInit {

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    frmMissingReport: FormGroup;
    missingFieldData: EmployeeField[];


    constructor(private formBuilder: FormBuilder, private employeeService: EmployeeService) {
        this.createForm();
    }

    ngOnInit() {
        this.getEmployeeMissingField();
    }

    private createForm() {
        this.frmMissingReport = this.formBuilder.group({
            fieldName: [null, Validators.required]
        })
    }

    private getEmployeeMissingField() {
        this.employeeService.getEmployeeMissingFields().subscribe((result) => {
            this.missingFieldData = result;
        });
    }

    generateReport() {
        if (this.frmMissingReport.invalid) {
            return;
        }
        const formValue = this.frmMissingReport.value;
        this.reportClick.emit({
            fieldName: formValue.fieldName
        });
    }
}
