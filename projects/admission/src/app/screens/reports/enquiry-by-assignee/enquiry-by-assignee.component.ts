import { CommonConstant } from '@admission-core';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { EmployeeService } from '@hr-core';
import { NgxSpinnerService } from 'ngx-spinner';
import { CommonUtility, ExcelExportService, LookupService, MessageService } from 'projects/common/src/lib';
import { Enquiry, Stats } from 'projects/model/enquiry';
import { Subject } from 'rxjs';
import { EnquiryService } from '../../../core/service/enquiry.service';

@Component({
  selector: 'app-enquiry-by-assignee',
  templateUrl: './enquiry-by-assignee.component.html',
  styleUrls: ['./enquiry-by-assignee.component.scss']
})
export class EnquiryByAssigneeComponent implements OnInit {

  enquiries: Enquiry[] = [];
  loading: boolean;
  search: { [key: string]: any } = {
    orderBy: "enquiryId",
    direction: "desc",
    size: CommonConstant.defaultPageSize,
    page: 0
  };
  total: number;
  academicYears: string[] = [];
  filterForm = this.formBuilder.group({
    academicYear: [null, [Validators.required]],
    employee: [null, Validators.required]
  })
  employees: any = [];
  employeeLoading = false;
  employeeInput$ = new Subject<string>();
  stats: Stats[] = null;
  columnMetaInfo: any;
  pageSizes = [10, 20, 50, 100];
  selectedPageSize = 10;
  @ViewChild('aksharTable') table: any;

  constructor(
    private spinner: NgxSpinnerService,
    private enquiryService: EnquiryService,
    private lookupService: LookupService,
    private employeeService: EmployeeService,
    private formBuilder: FormBuilder,
    private activedRoute: ActivatedRoute,
    private exportService: ExcelExportService
  ) { }

  ngOnInit(): void {
    this.getAcademicData();
    this.loadEmployee();
    this.getQueryData();
    this.getEnquiryStatsByAssignee();
  }

  selectedPageChange = (): void => {
    this.enquiries = [];
    this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
    this.getAllEnquiryData();
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(result => {
      console.log(result?.employeeId);
      this.filterForm.patchValue({
        academicYear: result?.academicYear,
        employee: result?.employeeId ? {
          employeeProfileId: result?.employeeProfileId,
          employeeId: result?.employeeId,
          firstName: result?.firstName,
          lastName: result?.lastName,
          fullName: result?.firstName + ' ' + result?.lastName,
          // department: result?.department
        } : null
      })
      this.filterChanged();
    })
  }

  private getAcademicData() {
    const params = {
      includeFutureYears: true
    };
    this.lookupService.getAcademicYearsWithParam(params).subscribe(
      (result) => {
        this.academicYears = result;
      },
      (error) => {
        this.academicYears = [];
      }
    );
  }

  private loadEmployee() {
    this.spinner.show();
    this.employeeService.getAllEmployees().subscribe((data) => {
      this.employees = data;
      this.spinner.hide();
    },
      error => {
        this.employees = [];
        this.spinner.hide();
      });
  }

  setPage(pageInfo) {
    this.search.page = pageInfo.offset;
    this.getAllEnquiryData();
    this.getEnquiryStatsByAssignee();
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

  private getEnquiryStatsByAssignee() {
    const query = {
      academicYear: this.filterForm?.value?.academicYear,
      employeeProfileId: this.filterForm?.value?.employee?.employeeProfileId
    }
    this.spinner.show();
    this.enquiryService.getEnquiryStatsByAssignee(query).subscribe((result: Stats[]) => {
      this.stats = result;
      this.stats?.length && this.stats.forEach(item => {
        let color = Math.floor(0x1000000 * Math.random()).toString(16);
        item['color'] = '#' + ('000000' + color).slice(-6);
      });
      this.spinner.hide();
    }, (error) => {
      this.stats = null;
      this.spinner.hide();
    });
  }

  private getAllEnquiryData() {
    this.loading = true;
    this.spinner.show();
    const query = {
      academicYear: this.filterForm?.value?.academicYear,
      employeeProfileId: this.filterForm?.value?.employee?.employeeProfileId
    }
    let searchParams = Object.assign(this.search, query);
    this.enquiryService.getEnquiries(searchParams).subscribe((result: any) => {
      this.total = result.totalElements;
      this.enquiries = result.content;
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
      this.total = 0;
      this.enquiries = [];
      this.loading = false;
      this.spinner.hide();
    });
  }

  download() {
    const searchParams = Object.assign(this.search, {
      size: this.total,
      page: 0,
    });
    this.spinner.show();
    this.enquiryService.getEnquiries(searchParams).subscribe((result: any) => {
      const data = CommonUtility.exportExcelDataGenerator(result.content, this.columnMetaInfo);
      this.exportService.exportAsExcelFile(data, "Enquiry By Assignee Data");
      this.spinner.hide();
      this.search.size = 10;
    });
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }

}
