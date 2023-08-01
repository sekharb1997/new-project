import { Component, OnInit, ViewChild, ViewEncapsulation } from "@angular/core";
import { CommonConstant, CommonUtility, ExcelExportService, MessageService } from "projects/common/src/public-api";
import { Student } from "models";
import { NgxSpinnerService } from "ngx-spinner";
import { StudentService } from '@student-core';
import { ActivatedRoute } from '@angular/router';

@Component({
    templateUrl: "./contact.component.html",
    styleUrls: ["contact.component.scss"],
    encapsulation: ViewEncapsulation.None
})
export class ContactReportComponent implements OnInit {
    studentData: Student[] = [];
    loading: boolean;
    search: { [key: string]: any } = {
        "includeContactDetails": true,
        size: 10,
        page: 0,
    };
    total: number;
    size: number;
    page: number;
    columnsData: { [key: string]: string }[] = [
        { name: "S.No" },
        { name: "Roll Number" },
        { name: "Admission Number" },
        { name: "Student Name" },
        { name: "Primary Name" },
        { name: "Secondary Name" },
        { name: "Primary Phone" },
        { name: "Secondary Phone" },
        { name: "Primary Email" },
        { name: "Secondary Email" },
        { name: "Address" },
    ];
    selectedColumns: { [key: string]: string }[] = [
        { name: "S.No" },
        { name: "Roll Number" },
        { name: "Admission Number" },
        { name: "Student Name" },
        { name: "Primary Name" },
        { name: "Primary Phone" },
    ];
    classroomIdList: number[] = [];
    columnMetaInfo: any;
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    @ViewChild('aksharTable') table: any;

    constructor(
        private studentService: StudentService,
        private spinner: NgxSpinnerService,
        private toaster: MessageService,
        private activedRoute: ActivatedRoute,
        private exportService: ExcelExportService) { }

    ngOnInit() {
        this.getQueryData();
    }

    selectedPageChange = (): void => {
        this.studentData = [];
        this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
        this.getAllStudentContactData();
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(params => {
            this.classroomIdList = params.classroomIdList ? params.classroomIdList.split(',').map(x => +x) : [];
            this.getAllStudentContactData();
        })
    }

    setColumnConfig(column) {
        this.columnMetaInfo = column;
    }

    getAllStudentContactData() {
        if (CommonUtility.isEmpty(this.classroomIdList)) {
            this.toaster.error(400, "Error", "Please select filter");
            return;
        }
        this.loading = true;
        this.spinner.show();
        this.studentService.getContactDetailsReport(this.search, this.classroomIdList).subscribe((result) => {
            this.total = result.totalElements;
            this.studentData = result.content;
            this.size = result.size;
            this.page = result.number;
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
            this.loading = false;
            this.spinner.hide();
        }, (error) => {
            this.loading = false;
            this.spinner.hide();
            if (error['error'].status == '406') {
                this.studentData = [];
                this.total = 0;
                this.size = 0;
                this.page = 0;
            }
        });
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.getAllStudentContactData();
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

    classroomChanged(item: number[]) {
        this.classroomIdList = item;
    }

    export() {
        const search = {
            includeContactDetails: true,
            page: 0,
            size: this.total
        }
        this.studentService.getContactDetailsReport(search, this.classroomIdList).subscribe((result) => {
            const data = CommonUtility.exportExcelDataGenerator(result.content, this.columnMetaInfo);
            this.exportService.exportAsExcelFile(data, "Student Contact Report");
        }, (error) => {

        });
    }

    columnConfigClick(e) {
        e.stopPropagation();

    }

    reset() {
        console.log('reset');
    }
}
