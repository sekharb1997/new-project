import { Component, OnInit, ViewChild } from "@angular/core";
import { CommonConstant, CommonUtility, ExcelExportService, LookupService, MessageService } from "projects/common/src/public-api";
import { Student, LookupCategory } from "models";
import { NgxSpinnerService } from "ngx-spinner";
import { StudentService } from '@student-core';
import { ActivatedRoute } from '@angular/router';
import { DatatableComponent } from "@swimlane/ngx-datatable";

@Component({
    templateUrl: "./view-all-student.component.html",
    styleUrls: ["view-all-student.component.scss"],
})
export class ViewAllStudentComponent implements OnInit {

    studentData: Student[] = [];
    boardingTypeList: any = [];
    loading: boolean;
    classroomId: number[] = [];
    search: { [key: string]: any } = {
        orderBy: "studentProfileId",
        direction: "desc",
        size: CommonConstant.defaultPageSize,
        page: 0,
        boardingType: null,
        showDropoutStudents: true
    };
    total: number;
    offset: number;
    typeList: string[] = ["General Information", "By Boarding Type"];
    type: string;
    columnMetaInfo: any;
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    @ViewChild('aksharTable') table: any;
    @ViewChild(DatatableComponent) datatable: DatatableComponent;


    constructor(
        private studentService: StudentService,
        private spinner: NgxSpinnerService,
        private lookupService: LookupService,
        private activedRoute: ActivatedRoute,
        private messageService: MessageService,
        private exportService: ExcelExportService
    ) { }

    ngOnInit() {
        this.getLookUpData();
        this.getQueryData();
    }

    selectedPageChange = (): void => {
        this.studentData = [];
        this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
        this.getStudentData();
    }

    private getQueryData() {
        this.spinner.show();
        this.activedRoute.queryParams.subscribe(params => {
            this.spinner.hide();
            this.classroomId = params.classroomId ? params.classroomId.split(',').map(x => +x) : [];
            this.search.boardingType = params.boardingType ? params.boardingType.split(',').map(x => x) : [];
            this.type = params.type;
            this.getStudentData();
        })
    }

    getLookUpData() {
        this.lookupService.lookup(LookupCategory.BoardingType).subscribe((x) => {
            this.boardingTypeList = x;
        });
    }

    filterStudent() {
        if(this.datatable) {
            this.datatable.offset = 0;
        }
        this.search.page = 0;
        this.offset = 0;
        this.getStudentData();
    }

    getStudentData() {
        if (CommonUtility.isEmpty(this.classroomId)) {
            this.messageService.error(400, "Error", "Please select filter");
            return;
        }
        if (this.type == 'General Information') {
            this.search.boardingType = null;
        }
        this.search.includeContactDetails = true;
        this.spinner.show();
        this.studentService.getStudentReport(this.search, this.classroomId).subscribe((res) => {
            this.studentData = res.content;
            this.total = res.totalElements;
            const responseLength = res.content?.length;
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
            this.messageService.error(400, "Error", "Error while fetching data");
            this.loading = false;
            this.spinner.hide();
        });

    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        if (pageInfo.offset != 0) {
            this.getStudentData();
        }
    }

    onSort(event) {
        const sort = event.sorts[0];
        this.search.orderBy = sort.prop;
        this.search.direction = sort.dir;
        this.setPage({ offset: 0 });
    }

    classroomChanged(item: number[]) {
        this.classroomId = item;
    }

    export() {
        this.search.size = this.total;
        this.search.page = 0;
        this.spinner.show();
        this.studentService.getStudentReport(this.search, this.classroomId).subscribe((result) => {
            this.spinner.hide();
            const data = CommonUtility.exportExcelDataGenerator(result.content, this.columnMetaInfo);
            this.exportService.exportAsExcelFile(data, "Student Information Report");
            this.search.size = 10;
        }, (error) => {
            this.spinner.hide();
        });
    }

    setColumnConfig(column) {
        this.columnMetaInfo = column;
    }
}
