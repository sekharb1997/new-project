import { Component, Output, EventEmitter, ViewChild } from "@angular/core";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { ExcelExportService, CommonConstant, employeeDepartments, LookupService, CommonUtility } from "projects/common/src/public-api";
import { Member, LookupCategory, APIPagedResponse } from "models";
import { EmployeeService } from "@hr-core";
import { Employee } from "models";
import { NgxSpinnerService } from "ngx-spinner";
import { RoleService } from 'projects/common/src/lib';
@Component({
    templateUrl: "./list.component.html",
    styleUrls: ["list.component.scss"],
})
export class EmployeeListComponent {
    memberData: Member[] = [];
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
    frmSearch: FormGroup;
    employeeForm: FormGroup;
    designationOptions: any[] = [];
    departmentOptions: any[] = [];
    employeeStatusOptions: any[] = [];
    columnMetaInfo: any;
    searchInput: any;
    isSearch = false;
    searchString: string;
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    @ViewChild('aksharTable') table: any;
    @Output() change: EventEmitter<any> = new EventEmitter();
    originalPageSize: number;

    constructor(
        private formBuilder: FormBuilder,
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private exportService: ExcelExportService,
        private employeeService: EmployeeService,
        private lookupService: LookupService,
        private spinner: NgxSpinnerService,
        private roleService: RoleService
    ) {
        this.createForm();
    }

    private createForm() {
        this.employeeForm = this.formBuilder.group({
            designation: [null, [Validators.required]],
            department: [null, [Validators.required]],
            isActive: [null],
        });
    }

    ngOnInit() {
        this.getAllEmployeeData();
        this.getDesignationOptions();
        this.getDepartmentOptions();
        this.getEmployeeStatus();
    }

    selectedPageChange = (size: number) => {
        this.originalPageSize = size;
        this.employeeData = [];
        const customPagination = { size: this.selectedPageSize ?? 10, page: 0 }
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
        const formValue = this.employeeForm.value;
        let searchParams = Object.assign(this.search, formValue);
        if (searchParams.isActive != "") {
            if (searchParams.isActive === "Active") searchParams.isActive = "Y";
            else searchParams.isActive = "N";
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

    private getDesignationOptions() {
        this.lookupService.lookup(LookupCategory.Designation).subscribe((x) => {
            this.designationOptions = x;
        });
    }

    private getDepartmentOptions() {
        this.lookupService.lookup(LookupCategory.Department).subscribe((x) => {
            //this.departmentOptions = x;
            this.departmentOptions = employeeDepartments;
        });
    }

    private getEmployeeStatus() {
        this.lookupService.lookup(LookupCategory.Employee_Status).subscribe((x) => {
            this.employeeStatusOptions = x;
        });
    }

    setColumnConfig(column) {
        this.columnMetaInfo = column;
    }

    goToDashboard(item: any) {
        this.router.navigate(["..", "dashboard", item.employeeProfileId], {
            relativeTo: this.activatedRoute,
        });
    }

    onSelect({ selected }) {
        this.goToDashboard(selected[0]);
    }

    setPage(pageInfo) {
        console.log(pageInfo)
        if (this.isSearch) {
            this.advanceSearch.page = pageInfo.offset;
            this.searchData(this.searchInput);
        } else {
            this.selectedPageSize = pageInfo.pageSize;
            this.search.page = pageInfo.offset;
            this.search.size = 10;
            this.getAllEmployeeData();
        }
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

    getSearchString(event) {
        this.searchString = event;
    }

    onEnterSearch(event) {
        if(event.keyCode === 13) {
            this.searchEmployee();
        }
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
            this.loading = false;
            this.spinner.hide();
            if (error['error'].status == '404') {
                this.employeeData = [];
                this.total = 0;
            }
        });
    }

    statusChanged() {
        this.employeeForm.updateValueAndValidity();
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
                const data = CommonUtility.exportExcelDataGenerator(result.content, this.columnMetaInfo);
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
            const searchParams = formValue;
            searchParams['size'] = this.total;
            searchParams['page'] = 0;
            this.spinner.show();
            if (searchParams.isActive != "") {
                if (searchParams.isActive === "Active") searchParams.isActive = "Y";
                else searchParams.isActive = "N";
            }
            this.employeeService.allEmployee(searchParams).subscribe((result) => {
                const data: any[] = result.content.map((x, index) => {
                    const temp = {
                        "S.No": index + 1,
                        "Employee Id": x.employeeId,
                        "Employee Name": x["firstName"] + " " + x["lastName"],
                        Designation: x["designation"],
                        Department: x["department"],
                        "Phone Number": x["phonePrimary"],
                    };
                    return temp;
                });
                this.exportService.exportAsExcelFile(data, "Employee Data");
                this.spinner.hide();
                this.search.page = 0;
                this.search.size = 10;
                this.selectedPageSize = 10;
                searchParams['size'] = 10;
                searchParams['page'] = this.search.page;
                this.statusChanged();
            });
        }
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
