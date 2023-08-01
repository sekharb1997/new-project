import { Component, OnInit } from "@angular/core";
import { MessageService, DateUtility, LookupService, DefaultDateOption } from "projects/common/src/public-api";
import { NgxSpinnerService } from "ngx-spinner";
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { EmployeeService } from '@hr-core';
import { LookupCategory } from 'models';

@Component({
    templateUrl: "./bulk-update.component.html",
    styleUrls: ["bulk-update.component.scss"],
})
export class BulkUpdateComponent implements OnInit {
    employeeData: any = [];
    editing = {};
    filterlist: any = [];
    lookuplist: any = [];
    dropdownlist: any = [];
    loading: boolean;
    fieldName: any;
    displayValue: any;
    fieldType: any;
    lookupFieldName: any;
    lookupCategory: any = LookupCategory;
    search: { [key: string]: any } = {
        orderBy: "employeeProfileId",
        direction: "desc"
    };
    total: number;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };
    date: any;
    isEdit: boolean = true;
    missingFieldEvent: any;

    constructor(
        private employeeService: EmployeeService,
        private spinner: NgxSpinnerService,
        private messageService: MessageService,
        private lookupService: LookupService) { }

    ngOnInit() {
        this.getEmployeeMissingInformationFields();
    }

    getLookUpData(lookupFieldName) {
        this.lookupService.lookup(LookupCategory[lookupFieldName]).subscribe((x) => {
            this.lookuplist = x;
        });
    }

    getDropDownData(lookupFieldName) {
        this.lookupService.lookup(LookupCategory[lookupFieldName]).subscribe((x) => {
            this.dropdownlist = x;
        });
    }

    onChangeMissingFields() {
        this.isEdit = true;
        this.editing['-value'] = false;
        if (this.missingFieldEvent !== 'undefined') {
            this.loading = true;
            this.spinner.show();
            this.fieldName = this.missingFieldEvent['fieldName'];
            this.displayValue = this.missingFieldEvent['displayValue'];
            this.fieldType = this.missingFieldEvent['fieldType'];
            this.lookupFieldName = this.missingFieldEvent['lookupFieldName'];
            const pagination = {
                fieldName: this.missingFieldEvent['fieldName'],
            };
            this.employeeService.getEmployeeMissingData(pagination).subscribe((result) => {
                this.employeeData = result;
                this.total = this.employeeData.length;
                this.loading = false;
                this.spinner.hide();
            }, (error) => {
                this.loading = false;
                this.spinner.hide();
            });
        }
    }

    onSort(event) {
        const sort = event.sorts[0];
        this.search.orderBy = sort.prop;
        this.search.direction = sort.dir;
    }

    getEmployeeMissingInformationFields() {
        this.employeeService.getEmployeeMissingFields().subscribe((res) => {
            this.filterlist = res;
        });
    }

    updateValue(event, cell, rowIndex) {
        this.employeeData[rowIndex][cell] = event.target.value;
        this.employeeData = [...this.employeeData];
    }

    updateSelectValue(event, cell, rowIndex) {
        this.employeeData[rowIndex][cell] = event;
        this.employeeData = [...this.employeeData];
    }

    updateDateValue(event, cell, rowIndex) {
        if (event) {
            this.employeeData[rowIndex][cell] = DateUtility.dateToString(event, 'yyyy-MM-DD');
            this.employeeData = [...this.employeeData];
        }
    }

    cancel() {
        this.isEdit = true;
        this.editing['-value'] = false;
        this.onChangeMissingFields();
    }

    openInput() {
        this.isEdit = false;
        this.editing['-value'] = true;
        if(this.fieldType == 'Date') {
            if(this.employeeData && this.employeeData.length > 0) {
                this.employeeData.forEach(item => {
                    item['date'] = item['value'] ? new Date(item['value']) : ''
                })
            }
        }
    }

    openDate(event, cell, rowIndex) {
        this.editing['-value'] = true;
        this.employeeData[rowIndex][cell] = event.target.value;
    }

    openLookUp(cell, lookupFieldName) {
        this.editing['-value'] = true;
        this.isEdit = false
        this.getLookUpData(lookupFieldName);

    }

    openDropDown(cell, lookupFieldName) {
        this.editing['-value'] = true;
        this.isEdit = false
        this.getDropDownData(lookupFieldName);
    }

    updateEmployeeMissingReport() {
        if (this.employeeData && this.employeeData.length > 0) {
            this.loading = true;
            this.spinner.show();
            var params = {
                fieldName: this.fieldName,
            }
            this.employeeService.updateEmployeeMissingData(params, this.employeeData).subscribe((result) => {
                this.editing['-value'] = false;
                this.isEdit = true;
                this.employeeData = result;
                this.total = this.employeeData.length;
                this.loading = false;
                this.spinner.hide();
                this.messageService.success('Employee Missing Report', 'Data Updated Successfully',);
            }, (error) => {
                this.loading = false;
                this.spinner.hide();
            });
        } else {
            this.messageService.error(400, 'Error', 'Please select missing field.');
        }
    }
}
