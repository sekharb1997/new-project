import { Component, OnInit, ViewChild } from "@angular/core";
import { CommonConstant } from "projects/common/src/public-api";
import { EmployeeBasicInfo } from "models";
import { EmployeeService } from "@hr-core";
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup } from "@angular/forms";

@Component({
    templateUrl: "./contact.component.html",
    styleUrls: ["contact.component.scss"],
})
export class ContactReportComponent implements OnInit {
    employeeData: EmployeeBasicInfo[] = [];
    employeeForm: FormGroup;

    loading: boolean;
    search: { [key: string]: any } = {
        orderBy: "employeeId",
        direction: "desc",
        size: CommonConstant.defaultPageSize,
        page: 0,
    };
    total: number;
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
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    @ViewChild('aksharTable') table: any;

    constructor(
        private employeeService: EmployeeService,
        private activedRoute: ActivatedRoute
    ) { }

    ngOnInit() {
        this.getQueryData();
        this.getAllEmployeeData();
    }

    selectedPageChange = (): void => {
        this.employeeData = [];
        this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
        this.getAllEmployeeData();
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(result => {
            this.setFormData(result);
            this.getAllEmployeeData();
        })
    }

    private setFormData(params) {
        const obj = JSON.parse(params.selectionString);
        this.selectedColumns = obj;
    }

    private getAllEmployeeData() {
        this.loading = true;
        this.employeeService.getContactDetailsReport(this.search).subscribe(
            (result) => {
                this.total = result.totalElements;
                this.employeeData = result.content;
                const responseLength = result.content?.length;
                if (responseLength) {
                    if (responseLength === (this.selectedPageSize ?? 10)) {
                        this.pageSizes = [10, 20, 50, 100];
                        this.selectedPageSize = responseLength;
                    } else {
                        this.pageSizes = [10, 20, 50, 100, result.totalElements];
                        this.selectedPageSize = result.totalElements;
                    }
                }
                this.loading = false;
            },
            () => {
                this.loading = false;
            }
        );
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

    checkColumns(column: string) {
        return this.selectedColumns.some((x) => x.name === column);
    }

}
