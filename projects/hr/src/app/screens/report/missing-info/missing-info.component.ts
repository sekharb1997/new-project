import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { EmployeeService } from "@hr-core";
import { ActivatedRoute } from '@angular/router';
import { NgxSpinnerService } from "ngx-spinner";
import { ExcelExportService } from "projects/common/src/public-api";

@Component({
    templateUrl: "./missing-info.component.html",
    styleUrls: ["missing-info.component.scss"],
})
export class MissingInfoReportComponent implements OnInit {
    missingInfoData: any[] = [];
    selectedField: any;
    missingFieldData: any[];
    employeeForm: FormGroup;

    constructor(
        private formBuilder: FormBuilder,
        private employeeService: EmployeeService,
        private activedRoute: ActivatedRoute,
        private spinner: NgxSpinnerService,
        private exportService: ExcelExportService
    ) {
        this.createForm();
    }

    ngOnInit() {
        this.selectedField = "EMPLOYEE_ID";
        this.getQueryData();
        this.getEmployeeMissingField();
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(result => {
            this.setFormData(result);
            this.getEmployeeMissingData();
        })
    }

    private setFormData(params) {
        let temp = {
            fieldName: params.fieldName
        }
        this.employeeForm.patchValue(temp);
    }

    private createForm() {
        this.employeeForm = this.formBuilder.group({
            fieldName: [null, Validators.required],
        });
    }

    get fieldName() {
        return this.employeeForm.get("fieldName").value;
    }

    private getEmployeeMissingField() {
        this.missingFieldData = [];
        this.employeeService.getEmployeeMissingFields().subscribe((result: any) => {
            this.missingFieldData = result;
        });
    }

    private getEmployeeMissingData() {
        const pagination = { fieldName: this.fieldName };
        this.employeeService.getEmployeeMissingData(pagination).subscribe((result: any) => {
            this.missingInfoData = result;
        });
    }

    fieldChanged() {
        this.getEmployeeMissingData();
    }

    download() {
        const pagination = { fieldName: this.fieldName };
        this.spinner.show();
        this.employeeService.getEmployeeMissingData(pagination).subscribe((result: any) => {
            const data: any[] = result.map((x, index) => {
                const temp = {
                    "S.No": index + 1,
                    "Employee Id": x.employeeId,
                    "Department": x.department,
                    "Employee Name": x["firstName"] + " " + x["lastName"],
                };
                temp[x.fieldName] = x.value
                return temp;
            });
            this.exportService.exportAsExcelFile(data, "Employee Missing Info");
            this.spinner.hide();
        });
    }
}
