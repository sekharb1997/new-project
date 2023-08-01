import { Component, OnInit } from '@angular/core';
import { Reports, ReportType } from '@library-core';
import { Router, ActivatedRoute } from '@angular/router';


@Component({
    templateUrl: './reports.component.html',
    styleUrls: ['reports.component.scss']
})

export class ReportsComponent implements OnInit {

    isToggleItems: boolean = false;
    reportList: Record<string, ReportType[]> = Reports;
    displayReportList: Record<string, ReportType[]> = {};

    constructor(private router: Router, private activatedRoute: ActivatedRoute) {
    }

    ngOnInit() {
        this.searchReport('');
    }

    searchReport(text: string) {
        this.displayReportList = {};
        Object.keys(this.reportList).forEach(key => {
            if (!text) {
                this.displayReportList[key] = [...this.reportList[key]];
            } else {
                const value = this.reportList[key].filter(x => x.text.toLowerCase().indexOf(text.toLowerCase()) > -1)
                if (value.length > 0) {
                    this.displayReportList[key] = value;
                }
            }
        });
    }

    reportClicked(item: ReportType) {
        const routeOption: any = { relativeTo: this.activatedRoute };
        if (item.queryParams) {
            routeOption.queryParams = item.queryParams;
        }
        this.router.navigate([item.path], routeOption);
    }
}


