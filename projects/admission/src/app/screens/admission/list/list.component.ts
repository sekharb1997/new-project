import { Component, Output, EventEmitter, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import {
    ExcelExportService,
    CommonConstant,
    CommonUtility
} from "projects/common/src/public-api";
import { NgxSpinnerService } from "ngx-spinner";
import { AdmissionService } from "@admission-core";
import { Admission } from "models";
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import * as moment from 'moment';
import { RoleService } from "projects/common/src/lib";
import { AdmissionSearchBoxComponent } from "../search-box/search-box.component";

@Component({
    templateUrl: "./list.component.html",
    styleUrls: ["list.component.scss"],
})
export class AdmissionListComponent {
    admissionData: Admission[] = [];
    loading: boolean;
    search: { [key: string]: any } = {
        orderBy: "enquiryId",
        direction: "desc",
        size: CommonConstant.defaultPageSize,
        page: 0,
    };
    advanceSearch: { [key: string]: any } = {
        orderBy: "enquiryId",
        direction: "desc",
        size: CommonConstant.defaultPageSize,
        page: 0
    };
    total: number;
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true,
    };
    fromDate: string;
    toDate: string;
    searchString: string;

    @Output() change: EventEmitter<any> = new EventEmitter();

    columnMetaInfo: any;
    pageSizes = [10, 20, 50, 100];
    selectedPageSize = 10;
    @ViewChild('aksharTable') table: any;
    isSearch = false;
    originalPageSize: number;
    maxDate: Date = new Date();
    bsRangeValue: any;


    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private exportService: ExcelExportService,
        private spinner: NgxSpinnerService,
        private admissionService: AdmissionService,
        private roleService: RoleService
    ) {
        this.bsRangeValue = [];
    }

    ngOnInit() {
        this.fromDate = moment().subtract(1, 'month').format('YYYY-MM-DD');
        this.toDate = moment().format('YYYY-MM-DD');
        this.get({ from: this.fromDate, to: this.toDate });
        this.bsRangeValue = [new Date(this.fromDate), new Date(this.toDate)];
    }

    selectedPageChange = (size: number): void => {
        this.originalPageSize = size;
        this.admissionData = [];
        this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
        this.advanceSearch = { ...this.advanceSearch, size: this.selectedPageSize ?? 10, page: 0 };
        if (this.isSearch) {
            this.searchEnquiry();
        } else {
            this.get();
        }
    }

    private get(date?: { from: string, to: string }) {
        this.loading = true;
        this.spinner.show();
        let searchParams = Object.assign(this.search);
        searchParams['fromDate'] = date?.from ? date?.from : moment(this.bsRangeValue[0]).format('YYYY-MM-DD');
        searchParams['toDate'] = date?.to ? date?.to : moment(this.bsRangeValue[1]).format('YYYY-MM-DD');
        this.admissionService.getEnquiries(searchParams).subscribe((result) => {
            this.total = result.totalElements;
            this.admissionData = result.content;
            const responseLength = result.content.length;
            if (responseLength === (this.selectedPageSize ?? 10)) {
                this.pageSizes = [10, 20, 50, 100];
                this.selectedPageSize = responseLength;
            } else {
                this.pageSizes = [10, 20, 50, 100, responseLength];
                this.selectedPageSize = responseLength;
            }
            this.loading = false;
            this.spinner.hide();
        }, (error) => {
            this.loading = false;
            this.spinner.hide();
            if (error.status == 406) {
                this.total = 0;
                this.admissionData = [];
            }
        });
    }

    goToDashboard(item: any) {
        this.router.navigate(["..", "dashboard"], {
            relativeTo: this.activatedRoute,
            queryParams: { id: item.enquiryId }
        });
    }

    goToEnquiry() {
        this.router.navigate(["..", "dashboard"], {
            relativeTo: this.activatedRoute,
            queryParams: { id: 0 }
        });
    }

    onSearch() {
        this.isSearch = false;
        AdmissionSearchBoxComponent.yourString.next(null)
        this.search.page = 0;
        this.get();
    }

    onSelect({ selected }) {
        this.goToDashboard(selected[0]);
    }

    setPage(pageInfo) {
        if (this.isSearch) {
            this.advanceSearch.page = pageInfo.offset;
            this.searchEnquiry();
        } else {
            this.search.page = pageInfo.offset;
            this.get();
        }
    }

    onSort(event) {
        const sort = event.sorts[0];
        this.search.orderBy = sort.prop;
        this.search.direction = sort.dir;
        this.setPage({ offset: 0 });
    }

    filterChanged() {
        this.setPage({ offset: 0 });
    }

    onEnterSearch(event) {
        if(event.keyCode === 13) {
            this.searchEnquiry();
        }
    }

    download() {
        const searchParams = Object.assign(this.search, {
            size: this.total,
            page: 0,
        });
        this.spinner.show();
        this.admissionService.getEnquiries(searchParams).subscribe((result) => {
            const data = CommonUtility.exportExcelDataGenerator(result.content, this.columnMetaInfo);
            this.exportService.exportAsExcelFile(data, "Enquiry Data");
            this.spinner.hide();
            this.search.page = 1;
            this.search.size = 10;
            this.selectedPageSize = 10;
        });
    }

    setColumnConfig(column) {
        this.columnMetaInfo = column;
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    getSearchString(event) {
        this.searchString = event;
    }

    searchEnquiry() {
        if (this.searchString) {
            this.isSearch = true;
            this.loading = true;
            this.spinner.show();
            this.advanceSearch.searchString = this.searchString;
            this.advanceSearch.requestForPaginatedData = true;
            let searchParams = Object.assign(this.advanceSearch);
            delete searchParams.fromDate;
            delete searchParams.toDate;
            this.admissionService.search(searchParams).subscribe((result) => {
                this.total = result.totalElements;
                this.admissionData = result.content;
                const responseLength = result.content.length;
                if (responseLength === (this.selectedPageSize ?? 10)) {
                    this.pageSizes = [10, 20, 50, 100];
                    this.selectedPageSize = responseLength;
                } else {
                    this.pageSizes = [10, 20, 50, 100, responseLength];
                    this.selectedPageSize = responseLength;
                }
                this.loading = false;
                this.spinner.hide();
            }, (error) => {
                this.loading = false;
                this.spinner.hide();
                if (error.status == 406) {
                    this.total = 0;
                    this.admissionData = [];
                }
            });
        }
    }
}
