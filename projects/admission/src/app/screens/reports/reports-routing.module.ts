import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { EnquiryByAssigneeComponent } from './enquiry-by-assignee/enquiry-by-assignee.component';
import { EnquiryByDateRangeComponent } from './enquiry-by-date-range/enquiry-by-date-range.component';
import { EnquiryStatisticsComponent } from './enquiry-statistics/enquiry-statistics.component';

import { ReportsComponent } from './reports.component';
import { GradewiseEnquiryComponent } from './gradewise-enquiry/gradewise-enquiry.component';
import { EnquiryReportComponent } from './enquiry-report/enquiry-report.component';
import { CampaignAreawiseEnquiryComponent } from './campaign-areawise-enquiry/campaign-areawise-enquiry.component';
import { StatuswiseEnquiryComponent } from './statuswise-enquiry/statuswise-enquiry.component';
import { LeadEnquiryReportComponent } from './lead-enquiry-report/lead-enquiry-report.component';
import { ChannelwiseEnquiryComponent } from './channelwise-enquiry/channelwise-enquiry.component';

const routes: Routes = [{
  path: '', component: ReportsComponent,
  children: [
    { path: "", redirectTo: "enquiry-statistics", pathMatch: "full" },
    { path: "enquiry-statistics", component: EnquiryStatisticsComponent },
    { path: "enquiry-by-assignee", component: EnquiryByAssigneeComponent },
    { path: "enquiry-by-date-range", component: EnquiryByDateRangeComponent },
    { path: "gradewise-enquiry", component: GradewiseEnquiryComponent },
    { path: "enquiry-report", component: EnquiryReportComponent },
    { path: "campaign-areawise-enquiry", component: CampaignAreawiseEnquiryComponent },
    { path: "statuswise-enquiry", component: StatuswiseEnquiryComponent },
    { path: "lead-enquiry", component: LeadEnquiryReportComponent },
    { path: "channelwise-enquiry", component: ChannelwiseEnquiryComponent },
  ],
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportsRoutingModule { }

export const ReportsComponents = [
  EnquiryStatisticsComponent, EnquiryByDateRangeComponent, EnquiryByAssigneeComponent, CampaignAreawiseEnquiryComponent,ChannelwiseEnquiryComponent,StatuswiseEnquiryComponent, LeadEnquiryReportComponent,
  GradewiseEnquiryComponent,EnquiryReportComponent,ReportsComponent
]