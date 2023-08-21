import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { LookupService } from 'projects/common/src/lib';
import { EnquiryService } from '../../../core/service/enquiry.service';

@Component({
  selector: 'app-enquiry-statistics',
  templateUrl: './enquiry-statistics.component.html',
  styleUrls: ['./enquiry-statistics.component.scss']
})
export class EnquiryStatisticsComponent implements OnInit {

  academicYear: string;
  academicYears: string[] = [];
  statuses = ['CampaignArea', 'Channel', 'LeadSource', 'Status'];
  campaignArea = [];
  channel = [];
  leadSource = [];
  status = [];

  multi: any[];
  view: any[] = [700, 400];

  // options
  showXAxis: boolean = true;
  showYAxis: boolean = true;
  gradient: boolean = true;
  showLegend: boolean = true;
  showXAxisLabel: boolean = false;
  showYAxisLabel: boolean = false;
  showLabels: boolean = true;
  isDoughnut: boolean = true;
  legendPosition: string = 'below';
  customColors1 = [];

  customColors = [
    {
      name: "New",
      value: "#0957da"
    },
    {
      name: "InProgress",
      value: "#ff3f79"
    },
    {
      name: "Admitted",
      value: "#eeaf1e"
    },
    {
      name: "Dropped",
      value: "#0fe10f"
    },
    {
      name: "Followup",
      value: "#fc531b"
    }
  ];

  constructor(
    private spinner: NgxSpinnerService,
    private enquiryService: EnquiryService,
    private lookupService: LookupService,
    private activedRoute: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.getAcademicData();
    this.getQueryData();
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(result => {
      if (result?.academicYear) {
        this.academicYear = result?.academicYear;
        this.filterChanged();
      }
    })
  }

  filterChanged() {
    for (const status of this.statuses) {
      this.getEnquiryStats(status);
    }
  }

  tickFormat(name: string) {
    return name.startsWith('REPLACE_ME') ? '' : name;
  }

  private getEnquiryStats(status: string) {
    this.campaignArea = [];
    this.channel = [];
    this.leadSource = [];
    this.status = [];
    this.spinner.show();
    let searchParams = {
      reportType: status,
      academicYear: this.academicYear
    }
    this.enquiryService.getEnquiryStats(searchParams).subscribe((result: any) => {
      switch (status) {
        case 'CampaignArea':
          if (result) {
            for (const [key, value] of Object.entries(result)) {
              if (result[key] && Array.isArray(result[key])) {
                const obj: any = this.generateObj(result, key);
                this.campaignArea.push(obj);
              }
            }
            if(this.campaignArea && this.campaignArea.length > 0) {
              for (let i = this.campaignArea.length; i < 5; i++) {
                this.campaignArea.push({ name: 'REPLACE_ME_' + i + '', series: [] });
              }
            }
          }
          break;
        case 'Channel':
          if (result) {
            for (const [key, value] of Object.entries(result)) {
              if (result[key] && Array.isArray(result[key])) {
                const obj: any = this.generateObj(result, key);
                this.channel.push(obj);
              }
            }
            if(this.channel && this.channel.length > 0) {
              for (let i = this.channel.length; i < 5; i++) {
                this.channel.push({ name: 'REPLACE_ME_' + i + '', series: [] });
              }
            }
          }
          break;
        case 'LeadSource':
          if (result) {
            for (const [key, value] of Object.entries(result)) {
              if (result[key] && Array.isArray(result[key])) {
                const obj: any = this.generateObj(result, key);
                this.leadSource.push(obj);
              }
            }
            if(this.leadSource && this.leadSource.length > 0) {
              for (let i = this.leadSource.length; i < 5; i++) {
                this.leadSource.push({ name: 'REPLACE_ME_' + i + '', series: [] });
              }
            }
          }
          break;
        case 'Status':
          if (result && result?.length) {
            this.status = result.map(r => {
              return {
                name: r.status,
                value: r.count
              }
            })
          }
          break;
      }
      this.spinner.hide();
    }, (error) => {
      this.spinner.hide();
      this.campaignArea = [];
      this.channel = [];
      this.leadSource = [];
      this.status = [];
    });
  }

  private generateObj(result: any, key: string) {
    const obj: any = {
      name: key,
      series: []
    }
    for (const res of result[key]) {
      const innerObj = {
        name: res?.status,
        value: res?.count
      }
      obj.series.push(innerObj);
    }
    return obj;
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

}