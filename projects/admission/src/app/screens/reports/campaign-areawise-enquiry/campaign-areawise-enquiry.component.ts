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
import { ToastrService } from 'ngx-toastr';
import { NguCarouselConfig } from '@ngu/carousel';

@Component({
  selector: 'app-campaign-areawise-enquiry',
  templateUrl: './campaign-areawise-enquiry.component.html',
  styleUrls: ['./campaign-areawise-enquiry.component.scss']
})
export class CampaignAreawiseEnquiryComponent implements OnInit {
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
    academicYear: [null, [Validators.required]]
  })
  stats: any[] = [];
  columnMetaInfo: any;
  pageSizes = [10, 20, 50, 100];
  selectedPageSize = 10;
  @ViewChild('aksharTable') table: any;
  public carouselTileLine: NguCarouselConfig = {
    grid: { xs: 1, sm: 1, md: 2, lg: 4, all: 0 },
    slide: 1,
    speed: 250,
    point: {
      visible: true
    },
    load: 1,
    velocity: 0,
    touch: true,
    easing: 'cubic-bezier(0, 0, 0.2, 1)'
  };

  constructor(
    private spinner: NgxSpinnerService,
    private enquiryService: EnquiryService,
    private lookupService: LookupService,
    private toastr: ToastrService,
    private formBuilder: FormBuilder,
    private activedRoute: ActivatedRoute,
    private exportService: ExcelExportService
  ) { }

  ngOnInit(): void {
    this.getAcademicData();
    this.getQueryData();
    this.getEnquiryStatsByChannel();
  }

  selectedPageChange = (): void => {
    this.enquiries = [];
    this.search = { ...this.search, size: this.selectedPageSize ?? 10, page: 0 };
    // this.getAllEnquiryData();
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(result => {
      this.filterForm.patchValue({
        academicYear: result?.academicYear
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

  setPage(pageInfo) {
    this.search.page = pageInfo.offset;
    // this.getAllEnquiryData();
    this.getEnquiryStatsByChannel();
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

  private getEnquiryStatsByChannel() {
    let searchParams = {
      reportType: 'CampaignArea',
      academicYear: this.filterForm?.value?.academicYear,
    }
    this.spinner.show();
    this.enquiryService.getEnquiryStats(searchParams).subscribe((result: any) => {
      this.stats = [];
      let maps = new Map(Object.entries(result));
      for (let [key, value] of maps) {
        let color = Math.floor(0x1000000 * Math.random()).toString(16);
        let mapKey = key;
        let mapValue = value;
        this.stats.push({
          key: mapKey,
          color: '#' + ('000000' + color).slice(-6),
          value: mapValue
        })
      }

      this.getAllEnquiryData(this.stats[0]);
      if(this.stats && this.stats.length > 0) {
        this.getAllEnquiryData(this.stats[0].key);
      }
      this.spinner.hide();
    }, (error) => {
      this.stats = null;
      this.spinner.hide();
    });
  }

  onStatClicked(stat) {
    this.getAllEnquiryData(stat);
  }

  private getAllEnquiryData(stat) {
    this.loading = true;
    this.spinner.show();
    const query = {
      academicYear: this.filterForm?.value?.academicYear,
      campaignArea: stat
    }
    let searchParams = Object.assign(this.search, query);
    this.enquiryService.getCampaignAreawiseEnquiries(searchParams).subscribe((result: any) => {
      this.total = result.length;
      this.enquiries = result;
      const responseLength = result.length;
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
      if(error.status == 406) {
        this.toastr.error(error['error'].message);
      }
    });
  }

  download() {
    const searchParams = Object.assign(this.search, {
      size: this.total,
      page: 0,
    });
    this.spinner.show();
    this.enquiryService.getCampaignAreawiseEnquiries(searchParams).subscribe((result: any) => {
      const data = CommonUtility.exportExcelDataGenerator(result, this.columnMetaInfo);
      this.exportService.exportAsExcelFile(data, "Campaign Areawise Enquiry Report");
      this.spinner.hide();
      this.search.size = 10;
    });
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }
}
