import { CommonConstant } from '@admission-core';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { EmployeeService } from '@hr-core';
import { SelectionType } from '@swimlane/ngx-datatable';
import { EmployeeBasicInfo } from 'models';
import { NgxSpinnerService } from 'ngx-spinner';
import { LookupService, MessageService, RoleService } from 'projects/common/src/lib';
import { Enquiry } from 'projects/model/enquiry';
import { Subject } from 'rxjs';
import { EnquiryService } from '../../core/service/enquiry.service';

@Component({
  selector: 'app-bulk-assignment',
  templateUrl: './bulk-assignment.component.html',
  styleUrls: ['./bulk-assignment.component.scss']
})
export class BulkAssignmentComponent implements OnInit {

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
  enquiryStatus: string[] = [];
  filterForm = this.formBuilder.group({
    academicYear: [null, [Validators.required]],
    status: [null, Validators.required]
  })
  actions: string[] = ['Assign'];
  action: string = '';
  SelectionType = SelectionType;
  selected: any[] = [];
  employee: any;
  employees: any = [];
  employeeLoading = false;
  employeeInput$ = new Subject<string>();
  pageSizes = [10, 20, 50, 100];
  selectedPageSize = 10;
  @ViewChild('bulkAssignmentTable') table: any;


  constructor(
    private spinner: NgxSpinnerService,
    private enquiryService: EnquiryService,
    private lookupService: LookupService,
    private formBuilder: FormBuilder,
    private employeeService: EmployeeService,
    private messageService: MessageService,
    private roleService: RoleService
  ) {
  }

  ngOnInit() {
    // this.preLoadSearch();
    this.loadEmployee();
    this.getAcademicData();
    this.getEnquiryStatus();
    // this.getAllEnquiryData();
  }

  // public preLoadSearch(){
  //   this.employeeService.search(``).subscribe((result:any)=>{
  //     this.employee$ = result;
  //   })
  // }

  selectedPageChange = (): void => {
    this.enquiries = [];
    this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
    this.getAllEnquiryData();
  }

  public getAllEnquiryData() {
    this.resetBulk();
    this.loading = true;
    this.spinner.show();
    let searchParams = Object.assign(this.search, this.filterForm.value);
    this.enquiryService.getUnAssignedEnquiries(searchParams).subscribe((result: any) => {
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

  private getEnquiryStatus() {
    this.lookupService.getEnquiryStatus().subscribe((x) => {
      this.enquiryStatus = x;
    });
  }

  onSelect({ selected }) {
    this.selected = selected;
  }

  setPage(pageInfo: { offset: number; }) {
    this.search.page = pageInfo.offset;
    this.getAllEnquiryData();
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

  apply() {
    if (this.selected?.length > 0 && this.employee?.employeeProfileId) {
      const enquiryIds = this.selected.map(e => e.enquiryId)
      this.spinner.show();
      this.enquiryService.assignEnquiries(this.employee?.employeeProfileId, enquiryIds).subscribe((result: any) => {
        this.filterChanged();
        this.spinner.hide();
        this.messageService.success('Enquiry has been assigned', 'Success');
      }, (error) => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
    }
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

  employeeTrackByFn(item: EmployeeBasicInfo) {
    return item?.employeeProfileId;
  }

  resetBulk() {
    this.action = '';
    this.employee = null;
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
