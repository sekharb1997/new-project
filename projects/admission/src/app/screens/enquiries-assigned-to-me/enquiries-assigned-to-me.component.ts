import { CommonConstant } from '@admission-core';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { LookupService, RoleService } from 'projects/common/src/lib';
import { Enquiry } from 'projects/model/enquiry';
import { EnquiryService } from '../../core/service/enquiry.service';
import { EnquiryDetailsComponent } from './enquiry-details/enquiry-details.component';

@Component({
  selector: 'app-enquiries-assigned-to-me',
  templateUrl: './enquiries-assigned-to-me.component.html',
  styleUrls: ['./enquiries-assigned-to-me.component.scss']
})
export class EnquiriesAssignedToMeComponent implements OnInit {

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
    status: [null, Validators.required],
  })
  enquiryModalRef: BsModalRef;
  pageSizes = [10, 20, 50, 100];
  selectedPageSize = 10;
  @ViewChild('aksharTable') table: any;

  constructor(
    private spinner: NgxSpinnerService,
    private enquiryService: EnquiryService,
    private lookupService: LookupService,
    private formBuilder: FormBuilder,
    private modalService: BsModalService,
    private roleService: RoleService
  ) {
  }

  ngOnInit() {
    this.getAcademicData();
    this.getEnquiryStatus();
  }

  selectedPageChange = (): void => {
    this.enquiries = [];
    this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
    this.getAllEnquiryData();
  }

  private getAllEnquiryData() {
    this.loading = true;
    this.spinner.show();
    let searchParams = Object.assign(this.search, this.filterForm.value);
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

  private getAcademicData() {
    const params = {
      includeFutureYears: true
    };
    this.lookupService.getAcademicYearsWithParam(params).subscribe(
      (result) => {
        this.academicYears = result;
        if (this.academicYears && this.academicYears.length > 0) {
          this.filterForm.get('academicYear').setValue(this.academicYears[0]);
        }
      },
      (error) => {
        this.academicYears = [];
      }
    );
  }

  private getEnquiryStatus() {
    this.lookupService.getEnquiryStatus().subscribe((x) => {
      this.enquiryStatus = x;
      if (this.enquiryStatus && this.enquiryStatus.length > 0) {
        this.filterForm.get('status').setValue(this.enquiryStatus[0]['value']);
      }
    });
  }

  onSelect({ selected }) {
    console.log(selected[0]);
  }

  setPage(pageInfo) {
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
    this.getAllEnquiryData();
    this.setPage({ offset: 0 });
  }

  viewDetails(enquiry: Enquiry) {
    const initialState = {
      enquiryId: enquiry?.enquiryId,
      enquiryStatus: this.enquiryStatus
    };
    this.enquiryModalRef = this.modalService.show(EnquiryDetailsComponent, { initialState, class: "modal-xl", keyboard: false, backdrop: true });
    this.enquiryModalRef.content.statusUpdated.subscribe(result => {
      if (result) {
        this.filterChanged();
      }
    });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
