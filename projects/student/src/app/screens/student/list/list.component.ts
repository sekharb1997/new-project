import { Component, Output, EventEmitter, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import {
    ExcelExportService, CommonConstant, CommonUtility
} from "projects/common/src/public-api";
import { NgxSpinnerService } from "ngx-spinner";
import { StudentService } from "@student-core";
import { APIPagedResponse, Student } from "models";
import { ToastrService } from "ngx-toastr";
import { RoleService } from 'projects/common/src/lib';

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
    classroomIdList: number[] = [];
    isDisplaySearch: boolean = false;
    searchString: string;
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
    ) { }

    ngOnInit() {
        this.getAllStudentData();
    }

    selectedPageChange = (size) => {
        this.originalPageSize = size;
        this.studentData = [];
        this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
        this.advanceSearch = { ...this.advanceSearch, size: this.selectedPageSize ?? 10, page: 0 };
        if (this.isSearch) {
            this.searchData(this.searchInput);
        } else {
            this.getAllStudentData();
        }
    }

    private getAllStudentData() {
        this.loading = true;
        this.spinner.show();
        let searchParams = Object.assign(this.search, {});
        searchParams['includeDroppedStudents'] = this.isDropped == true ? true : false;
        searchParams = { ...searchParams, size: (this.originalPageSize ?? this.selectedPageSize) ?? 10 };
        this.studentService.allStudent(searchParams).subscribe((result) => {
            this.total = result.totalElements;
            this.studentData = result.content;
            this.adjustPagination(result);
            this.loading = false;
            this.spinner.hide();
        }, (error) => {
            this.loading = false;
            this.spinner.hide();
        });
    }

    goToDashboard(item: any) {
        this.router.navigate(["..", "dashboard", item.studentProfileId], {
            relativeTo: this.activatedRoute,
        }).then(() => {
            this.spinner.hide();
        }).catch((err) => {
            console.log(err);
        });
    }

    onSelect({ selected }) {
        this.spinner.show();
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

    searchData(event, triggerOrigin?: string) {
        if (triggerOrigin && triggerOrigin === 'html') this.selectedPageSize = 10;
        this.searchInput = event;
        this.isSearch = true;
        this.loading = true;
        this.spinner.show();
        this.advanceSearch = { ...this.advanceSearch, size: (this.originalPageSize ?? this.selectedPageSize) ?? 10 };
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

    adjustPagination = (result: APIPagedResponse<Student>) => {
        const responseLength = result.content.length;
        if (responseLength <= (this.selectedPageSize ?? 10)) {
            this.pageSizes = [10, 20, 50, 100];
            this.selectedPageSize = responseLength;
        } else {
            this.pageSizes = [10, 20, 50, 100, responseLength];
            this.selectedPageSize = responseLength;
        }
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
                const searchParams = this.search; 
                searchParams['size'] = this.total;
                searchParams['page'] = 0;
                this.studentService.allStudent(searchParams).subscribe((result) => {
                    const data = CommonUtility.exportExcelDataGenerator(result.content, this.columnMetaInfo);
                    this.exportService.exportAsExcelFile(data, "Student Data");
                    this.search.page = 0;
                    this.search.size = 10;
                    this.selectedPageSize = 10;
                });
            } else {
                this.studentService.getContactDetailsReport(this.search, this.classroomIdList).subscribe((result) => {
                    const data = CommonUtility.exportExcelDataGenerator(result.content, this.columnMetaInfo);
                    this.exportService.exportAsExcelFile(data, "Student Data");
                    this.search.page = 0;
                    this.search.size = 10;
                    this.selectedPageSize = 10;
                });
            }
        }
    }

    getSearchString(event) {
        this.searchString = event;
    }

    onEnterSearch(event) {
        if(event.keyCode === 13) {
            this.searchStudent();
        }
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

    setColumnConfig(column) {
        this.columnMetaInfo = column;
    }

    getRowClass = (row) => {
        return {
            'row-color1': row.recordStatus == "DROPPED"
        };
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
