import { Component } from '@angular/core';
import { ReportType, Reports } from '@library-core';
import { ActivatedRoute, Router } from '@angular/router';


@Component({
    templateUrl: './home.component.html',
    styleUrls: ['home.component.scss']
})

export class HomeReportsComponent {

    reportList: Record<string, ReportType[]> = Reports;

    constructor(private router: Router, private activatedRoute: ActivatedRoute) {
    }

    reportClicked(item: ReportType) {
        const routeOption: any = { relativeTo: this.activatedRoute };
        if (item.queryParams) {
            routeOption.queryParams = item.queryParams;
        }
        this.router.navigate([item.path], routeOption);
    }
}
