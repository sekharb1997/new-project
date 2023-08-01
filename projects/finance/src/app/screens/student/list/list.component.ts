import { Component, Output, EventEmitter, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import {
    ExcelExportService,
    CommonConstant,
    CommonUtility
} from "projects/common/src/public-api";
import { NgxSpinnerService } from "ngx-spinner";
import { StudentService } from "@student-core";
import { APIPagedResponse, Employee, Student } from "models";
import { ToastrService } from "ngx-toastr";
import { RoleService } from "projects/common/src/lib";

@Component({
    templateUrl: "./list.component.html",
    styleUrls: ["list.component.scss"],
})
export class StudentListComponent {
    searchInput: any;
    isSearch = false;
    studentData: Student[] = [];
    loading: boolean;
    search: { [key: string]: any } = {
        direction: "desc",
        size: CommonConstant.defaultPageSize,
        page: 0
    };
    advanceSearch: { [key: string]: any } = {
        size: CommonConstant.defaultPageSize,
        page: 0
    };
    total: number;
    searchString: string;
    classroomIdList: number[] = [];
    columnMetaInfo: any;
    isDropped: boolean = false;
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    @ViewChild('aksharTable') table: any;
    @Output() change: EventEmitter<any> = new EventEmitter();
    originalPageSize: number;

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private exportService: ExcelExportService,
        private spinner: NgxSpinnerService,
        private studentService: StudentService,
        private toastr: ToastrService,
        private roleService: RoleService
    ) {
    }

    ngOnInit() {
        this.getAllStudentData();
    }

    selectedPageChange = (size: number): void => {
        this.originalPageSize = size;
        this.studentData = [];
        const customPagination = { size: this.selectedPageSize ?? 10, page: 0 };
        this.search = { ...this.search, ...customPagination };
        this.advanceSearch = { ...this.advanceSearch, ...customPagination };
        if (this.isSearch) {
            this.searchData(this.searchInput);
        } else {
            this.getAllStudentData();
        }
    }

    private getAllStudentData() {
        this.loading = true;
        this.spinner.show();
        this.search = Object.assign(this.search, {});
        this.search['includeDroppedStudents'] = this.isDropped == true ? true : false;
        this.studentService.allStudent(this.search).subscribe((result) => {
            this.total = result.totalElements;
            this.studentData = result.content;
            this.adjustPagination(result as any);
            this.loading = false;
            this.spinner.hide();
        }, (_error) => {
            this.loading = false;
            this.spinner.hide();
        });
    }

    goToDashboard(item: any) {
        this.router.navigate(["..", "student-fee", item.studentProfileId], {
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
            this.getAllStudentData();
        }
        //this.getAllEmployeeData();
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

    onEnterSearch(event) {
        if(event.keyCode === 13) {
            this.searchStudent();
        }
    }

    searchData(event, triggerOrigin?: string) {
        if (triggerOrigin && triggerOrigin === 'html') this.selectedPageSize = 10;
        this.searchInput = event;
        this.isSearch = true;
        this.loading = true;
        this.spinner.show();
        this.advanceSearch = { ...this.search, ...this.advanceSearch, size: this.selectedPageSize ?? 10 };

        this.studentService.studentSearchFilter(event, this.advanceSearch).subscribe((result) => {
            this.total = result.totalElements;
            this.studentData = result.content;
            this.adjustPagination(result);
            this.loading = false;
            this.spinner.hide();
        }, (error) => {
            console.log(error);
            this.loading = false;
            this.spinner.hide();
            if (error['error'].status == '406') {
                this.studentData = [];
                this.total = 0;
            }
        });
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

    // download() {
    //     const searchParams = Object.assign(this.search, {
    //         size: this.total,
    //         page: 0,
    //     });
    //     this.studentService.allStudent(searchParams).subscribe((result) => {
    //         const data: any[] = result.content.map((x, index) => {
    //             const temp = {
    //                 "S.No": index + 1,
    //             };
    //             return temp;
    //         });
    //         this.exportService.exportAsExcelFile(data, "Student Data");
    //     });
    // }

    getSearchString(event) {
        this.searchString = event;
    }

    searchStudent() {
        if (this.searchString) {
            this.loading = true;
            this.spinner.show();
            this.search.searchString = this.searchString;
            this.studentService.filter(this.search).subscribe(res => {
                if (res) {
                    this.total = res['totalElements'];
                    this.studentData = res['content'];
                    this.loading = false;
                    this.spinner.hide();
                }
            }, (error) => {
                console.log(error);
                this.loading = false;
                this.spinner.hide();
                if (error['error'].status == '406') {
                    this.studentData = [];
                    this.total = 0;
                }
            });
        }
    }

    classroomChanged(item: number[]) {
        this.classroomIdList = item;
    }

    filterStudent() {
        if (CommonUtility.isEmpty(this.classroomIdList)) {
            this.toastr.error("Please select at least one class/section", "Error");
            return;
        }

        this.loading = true;
        this.spinner.show();
        this.search['includeDroppedStudents'] = this.isDropped == true ? true : false;
        this.studentService.getContactDetailsReport(this.search, this.classroomIdList).subscribe((result) => {
            this.total = result.totalElements;
            this.studentData = result.content;
            this.loading = false;
            this.spinner.hide();
        }, (error) => {
            console.log(error);
            this.loading = false;
            this.spinner.hide();
            if (error['error'].status == '406') {
                this.studentData = [];
                this.total = 0;
            }
        });
    }

    download() {
        if (this.isSearch) {
            this.isSearch = true;
            this.spinner.show();
            const advSearchParams = this.advanceSearch;
            advSearchParams['size'] = this.total;
            advSearchParams['page'] = 0;
            this.studentService.studentSearchFilter(this.searchInput, this.advanceSearch).subscribe((result) => {
                const data = CommonUtility.exportExcelDataGenerator(result.content, this.columnMetaInfo);
                this.exportService.exportAsExcelFile(data, "Student Data");
                this.advanceSearch.page = 0;
                this.advanceSearch.size = 10;
                this.selectedPageSize = 10;
                this.spinner.hide();
            }, (error) => {
                console.log(error);
                this.loading = false;
                this.spinner.hide();
            });
        } else {
            if (CommonUtility.isEmpty(this.classroomIdList)) {
                const searchParams = Object.assign(this.search, {
                    size: this.total,
                    page: 0,
                });
                this.spinner.show();
                this.studentService.allStudent(searchParams).subscribe((result) => {
                    this.spinner.hide();
                    const data = CommonUtility.exportExcelDataGenerator(result.content, this.columnMetaInfo);
                    this.exportService.exportAsExcelFile(data, "Student Data");
                    this.search.size = 10;
                });
            } else {
                this.search.page = 0;
                this.spinner.show();
                this.studentService.getContactDetailsReport(this.search, this.classroomIdList).subscribe((result) => {
                    this.spinner.hide();
                    const data = CommonUtility.exportExcelDataGenerator(result.content, this.columnMetaInfo);
                    this.exportService.exportAsExcelFile(data, "Student Data");
                    this.search.size = 10;
                });
            }
        }
    }

    setColumnConfig(column) {
        this.columnMetaInfo = column;
    }

    getRowClass = (row) => {
        return {
            'row-color1': row.recordStatus == "DROPPED"
        };
    }

    dropped() {
        let pageInfo = { offset: 0 };
        this.search.page = pageInfo.offset;
        if (this.classroomIdList && this.classroomIdList.length > 0) {
            this.filterStudent();
        } else {
            this.getAllStudentData();
        }
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
