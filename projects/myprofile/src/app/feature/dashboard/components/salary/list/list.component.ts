import { Component, Output, EventEmitter, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { CommonConstant, ExcelExportService, LookupService } from "projects/common/src/public-api";
import { EmployeeService } from "@hr-core";
import { APIPagedResponse, Employee, LookupCategory } from "models";
import { NgxSpinnerService } from "ngx-spinner";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { RoleService } from "projects/common/src/lib";
@Component({
    templateUrl: "./list.component.html",
    styleUrls: ["list.component.scss"],
})
export class EmployeeSalaryListComponent {
    employeeData: Employee[] = [];
    loading: boolean;
    search: { [key: string]: any } = {
        orderBy: "employeeId",
        direction: "desc",
        size: CommonConstant.defaultPageSize,
        page: 0,
    };
    advanceSearch: { [key: string]: any } = {
        orderBy: "employeeId",
        size: CommonConstant.defaultPageSize,
        page: 0
    };
    total: number;
    employeeForm: FormGroup;
    designationOptions: any[] = [];
    departmentOptions: any[] = [];
    employeeStatusOptions: any[] = [];
    searchString: string;
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    @ViewChild('aksharTable') table: any;

    searchInput: any;
    isSearch = false;
    @Output()
    change: EventEmitter<any> = new EventEmitter();
    originalPageSize: number;

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private employeeService: EmployeeService,
        private spinner: NgxSpinnerService,
        private formBuilder: FormBuilder,
        private lookupService: LookupService,
        private exportService: ExcelExportService,
        private roleService: RoleService
    ) {
    }

    ngOnInit() {
        this.createForm();
        this.getAllEmployeeData();
        this.getDesignationOptions();
        this.getDepartmentOptions();
        this.getEmployeeStatus();
    }

    selectedPageChange = (size: number) => {
        this.originalPageSize = size;
        this.employeeData = [];
        const customPagination = { size: this.selectedPageSize ?? 10, page: 0 };
        this.search = { ...this.search, ...customPagination };
        this.advanceSearch = { ...this.advanceSearch, ...customPagination };
        if (this.isSearch) {
            this.searchData(this.searchInput);
        } else {
            this.getAllEmployeeData();
        }
    }

    private getAllEmployeeData() {
        this.loading = true;
        this.spinner.show();
        let searchParams = Object.assign(this.search);
        if (searchParams.isActive != "") {
            searchParams.isActive = this.employeeForm.value['isActive'] === "Active" ? "Y" : "N";
        }
        if (this.employeeForm.value['department'] != null) {
            searchParams.department = this.employeeForm.value['department'];
        }
        if (this.employeeForm.value['designation'] != null) {
            searchParams.designation = this.employeeForm.value['designation'];
        }
        this.employeeService.allEmployee(searchParams).subscribe(
            (result) => {
                this.total = result.totalElements;
                this.employeeData = result.content;
                this.adjustPagination(result);
                this.loading = false;
                this.spinner.hide();
            },
            () => {
                this.loading = false;
                this.spinner.hide();
            }
        );
    }

    adjustPagination = (result: APIPagedResponse<Employee>) => {
        const responseLength = result.content.length;
        if (responseLength <= (this.selectedPageSize ?? 10)) {
            this.pageSizes = [10, 20, 50, 100];
            this.selectedPageSize = responseLength;
        } else {
            this.pageSizes = [10, 20, 50, 100, responseLength];
            this.selectedPageSize = responseLength;
        }
    }

    private createForm() {
        this.employeeForm = this.formBuilder.group({
            designation: [null, [Validators.required]],
            department: [null, [Validators.required]],
            isActive: [null],
            pageSize: [null]
        });
    }

    private getDesignationOptions() {
        this.lookupService.lookup(LookupCategory.Designation).subscribe((x) => {
            this.designationOptions = x;
        });
    }

    private getDepartmentOptions() {
        this.lookupService.lookup(LookupCategory.Department).subscribe((x) => {
            this.departmentOptions = x;
        });
    }

    private getEmployeeStatus() {
        this.lookupService.lookup(LookupCategory.Employee_Status).subscribe((x) => {
            this.employeeStatusOptions = x;
        });
    }

    goToDashboard(item: any) {
        this.router.navigate(["..", "salary", item.employeeProfileId], {
            relativeTo: this.activatedRoute,
        });
    }

    onSelect({ selected }) {
        this.goToDashboard(selected[0]);
    }

    setPage(pageInfo) {
        if (this.isSearch) {
            this.advanceSearch.page = pageInfo.offset;
            this.searchData(this.searchInput);
        } else {
            this.search.page = pageInfo.offset;
            this.getAllEmployeeData();
        }
    }

    onEnterSearch(event) {
        if(event.keyCode === 13) {
            this.searchEmployee();
        }
    }

    searchData(event, triggerOrigin?: string) {
        if (triggerOrigin && triggerOrigin === 'html') this.selectedPageSize = 10;
        this.searchInput = event;
        this.isSearch = true;
        this.loading = true;
        this.spinner.show();
        this.advanceSearch = { ...this.advanceSearch, size: this.selectedPageSize ?? 10 };
        this.employeeService.studentSearchFilter(this.advanceSearch, event).subscribe((result) => {
            this.total = result.totalElements;
            this.employeeData = result.content;
            this.adjustPagination(result);
            this.loading = false;
            this.spinner.hide();
        }, (error) => {
            console.log(error);
            this.loading = false;
            this.spinner.hide();
            if (error['error'].status == '404') {
                this.employeeData = [];
                this.total = 0;
            }
        });
    }

    onSort(event) {
        const sort = event.sorts[0];
        this.advanceSearch.orderBy = sort.prop;
        this.advanceSearch.direction = sort.dir;
        this.setPage({ offset: 0 });
    }

    filterChanged() {
        this.setPage({ offset: 0 });
    }

    statusChanged() {
        this.employeeForm.updateValueAndValidity();
        this.getAllEmployeeData();
        this.change.emit();
    }

    download() {
        if (this.isSearch) {
            this.isSearch = true;
            this.spinner.show();
            const advSearchParams = this.advanceSearch;
            advSearchParams['size'] = this.total;
            advSearchParams['page'] = 0;
            this.employeeService.studentSearchFilter(this.advanceSearch, this.searchInput).subscribe((result) => {
                const data: any[] = result.content.map((x, index) => {
                    const temp = {
                        "S.No": index + 1,
                        "Employee Number": x.employeeId,
                        "Employee Name": x["firstName"] + " " + x["lastName"],
                        Designation: x["designation"],
                        Department: x["department"],
                        "Phone Number": x["phonePrimary"],
                    };
                    return temp;
                });
                this.exportService.exportAsExcelFile(data, "Employee Data");
                this.advanceSearch.page = 0;
                this.advanceSearch.size = 10;
                this.selectedPageSize = 10;
                this.spinner.hide();
            }, (error) => {
                this.loading = false;
                this.spinner.hide();
            });
        } else {
            const formValue = this.employeeForm.value;
            const searchParams = Object.assign(this.search, formValue, {
                size: this.total,
                page: 0,
            });
            this.employeeService.allEmployee(searchParams).subscribe((result) => {
                const data: any[] = result.content.map((x, index) => {
                    const temp = {
                        "S.No": index + 1,
                        "Employee Number": x.employeeId,
                        "Employee Name": x["firstName"] + " " + x["lastName"],
                        Designation: x["designation"],
                        Department: x["department"],
                        "Phone Number": x["phonePrimary"],
                    };
                    return temp;
                });
                this.exportService.exportAsExcelFile(data, "Employee Data");
            });
        }
    }

    getSearchString(event) {
        this.searchString = event;
    }

    searchEmployee() {
        if (this.searchString) {
            this.loading = true;
            this.spinner.show();
            this.search.searchString = this.searchString;
            this.employeeService.filter(this.search).subscribe(res => {
                if (res) {
                    this.total = res['totalElements'];
                    this.employeeData = res['content'];
                    this.loading = false;
                    this.spinner.hide();
                }
            }, (error) => {
                console.log(error);
                this.loading = false;
                this.spinner.hide();
                if (error['error'].status == '406') {
                    this.employeeData = [];
                    this.total = 0;
                }
            });
        }
    }

    securityRights(group: string) {
        return true;
        //return this.roleService.securityRights(group);
    }
}
