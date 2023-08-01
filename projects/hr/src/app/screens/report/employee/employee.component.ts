import { Component, OnInit, ViewChild } from "@angular/core";
import { CommonConstant, CommonUtility, DateUtility, ExcelExportService, LookupService } from "projects/common/src/public-api";
import { Employee, LookupCategory } from "models";
import { EmployeeService } from "@hr-core";
import { FormGroup, FormBuilder } from "@angular/forms";
import { ActivatedRoute } from '@angular/router';
import { NgxSpinnerService } from "ngx-spinner";

@Component({
    templateUrl: "./employee.component.html",
    styleUrls: ["employee.component.scss"],
})
export class EmployeeReportComponent implements OnInit {
    employeeData: Employee[] = [];
    loading: boolean;
    search: { [key: string]: any } = {
        orderBy: "employeeId",
        direction: "desc",
        size: CommonConstant.defaultPageSize,
        page: 0,
    };
    total: number;
    employeeForm: FormGroup;
    designationOptions: any[] = [];
    departmentOptions: any[] = [];
    employeeStatusOptions: any[] = [];
    columnMetaInfo: any;
    departmentList: any = "";
    designationList: any = "";
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    @ViewChild('aksharTable') table: any;

    constructor(
        private formBuilder: FormBuilder,
        private employeeService: EmployeeService,
        private lookupService: LookupService,
        private activedRoute: ActivatedRoute, 
        private exportService: ExcelExportService,
        private spinner: NgxSpinnerService) {
        this.createForm();
    }

    ngOnInit() {
        this.getDesignationOptions();
        this.getDepartmentOptions();
        this.getQueryData();
    }

    selectAllForDropdownItems(items: any[]) {
        let allSelect = items => {
            items.forEach(element => {
                element['selectedAllGroup'] = 'selectedAllGroup';
            });
        };
        allSelect(items);
    }

    selectedPageChange = (): void => {
        this.employeeData = [];
        this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
        this.getAllEmployeeData();
    }

    private createForm() {
        this.employeeForm = this.formBuilder.group({
            designationList: [null],
            departmentList: [null]
        });
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(result => {
            if (result) {
                this.departmentList = result.departmentList;
                this.designationList = result.designationList;
                this.setFormData(result);
                this.getAllEmployeeData();
            }
        })
    }


    private setFormData(params) {
        let temp = {
            designationList: params.designationList,
            departmentList: params.departmentList
        }
        this.employeeForm.patchValue(temp);
    }

    getAllEmployeeData() {
        this.employeeData = [];
        this.loading = true;
        const formValue = this.employeeForm.value;
        this.employeeService.getEmployeeReport(this.search, formValue).subscribe(
            (result) => {
                this.loading = false;
                if (result.content.length > 0) {
                    this.total = result.totalElements;
                    this.employeeData = result.content.map((x) => {
                        const data: any = x;
                        data.dateOfBirth = DateUtility.dateToString(data.dateOfBirth);
                        data.dateOfJoining = DateUtility.dateToString(data.dateOfJoining);
                        return data;
                    });
                    const responseLength = result.content?.length;
                    if (responseLength) {
                        if (responseLength === (this.selectedPageSize ?? 10)) {
                            this.pageSizes = [10, 20, 50, 100];
                            this.selectedPageSize = responseLength;
                        } else {
                            this.pageSizes = [10, 20, 50, 100, responseLength];
                            this.selectedPageSize = responseLength;
                        }
                    }
                }
            },
            () => {
                this.loading = false;
            }
        );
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

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.getAllEmployeeData();
    }

    onSort(event) {
        const sort = event.sorts[0];
        this.search.orderBy = sort.prop;
        this.search.direction = sort.dir;
        this.setPage({ offset: 0 });
    }

    export() {
        this.search.page = 0;
        this.search.size = this.total;
        const formValue = this.employeeForm.value;
        this.spinner.show();
        this.employeeService.getEmployeeReport(this.search, formValue).subscribe((res) => {
            this.spinner.hide();
            const data = CommonUtility.exportExcelDataGenerator(res.content, this.columnMetaInfo);
            this.exportService.exportAsExcelFile(data, "Employee List Report");
            this.search.size = 10;
        });
    }

    setColumnConfig(column) {
        this.columnMetaInfo = column;
    }
}
