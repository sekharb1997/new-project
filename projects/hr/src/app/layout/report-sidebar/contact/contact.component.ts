import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EmployeeService } from '@hr-core';
import { EmployeeField } from 'models';

@Component({
    selector: 'contact-report-filter',
    templateUrl: "./contact.component.html",
    styleUrls: ["contact.component.scss"],
})
export class ContactReportFilterComponent implements OnInit {

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    frmMissingReport: FormGroup;
    missingFieldData: EmployeeField[];
    columnsData: { [key: string]: string }[] = [
        { name: "Employee Number" },
        { name: "Employee Name" },
        { name: "Phone Number" },
        { name: "Phone Number 2" },
        { name: "Email" },
        { name: "Address" },
    ];
    selectedColumns: { [key: string]: string }[] = [
        { name: "Employee Number" },
        { name: "Employee Name" },
        { name: "Phone Number" },
        { name: "Phone Number 2" },
        { name: "Email" },
        { name: "Address" },
    ];

    constructor(private formBuilder: FormBuilder, private employeeService: EmployeeService) {
        this.createForm();
    }

    ngOnInit() {
        this.getEmployeeMissingField();
    }

    private createForm() {
        this.frmMissingReport = this.formBuilder.group({
            selectedColumns: [[{ name: "Employee Number" },
            { name: "Employee Name" },
            { name: "Phone Number" },
            { name: "Phone Number 2" },
            { name: "Email" },
            { name: "Address" }], [Validators.required]]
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
            selectionString: JSON.stringify(formValue.selectedColumns)
        });
    }
}
