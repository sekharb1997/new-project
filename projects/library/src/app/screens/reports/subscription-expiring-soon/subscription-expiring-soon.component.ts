import { Component, OnInit } from '@angular/core';
import { ReportService } from '@library-core';
import { Subscription } from 'models';
import { CommonConstant, ExcelExportService, DateUtility } from 'projects/common/src/public-api';

@Component({
    templateUrl: './subscription-expiring-soon.component.html',
    styleUrls: ['subscription-expiring-soon.component.scss']
})

export class SubscriptionExpiringSoonReportsComponent implements OnInit {

    subscriptionData: Subscription[] = [];
    loading: boolean;
    search: { [key: string]: any } = {
        direction: 'ASC',
        size: CommonConstant.defaultPageSize,
        orderBy: 'id',
        page: 0
    }
    total: number;

    constructor(private reportService: ReportService, private exportService: ExcelExportService) {
    }

    ngOnInit() {
        this.getTransactionData();
    }

    private getTransactionData() {
        this.loading = true;

        const date = DateUtility.dateToString(new Date());
        const params = {
            ...this.search,
            date
        }
        this.reportService.subscriptionsExpiringSoon(params).subscribe(result => {
            this.total = result.totalElements;
            this.subscriptionData = result.content;
            this.loading = false;
        }, () => {
            this.loading = false;
        })
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.getTransactionData();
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

    download() {
        const date = DateUtility.dateToString(new Date());
        const params = {
            ...this.search,
            date,
            page: 0,
            total: this.total
        }
        this.reportService.subscriptionsExpiringSoon(params).subscribe(result => {
            const data: any[] = result.content.map(x => {
                const temp = {
                    "Plan Name": x.planName,
                    "Feature": x.features,
                    "Subscription Date": x.subscriptionDate,
                    "Amount": x.subscriptionAmount,
                    "Membership Id": x.member.membershipId,
                    "Member Name": `${x.member.firstName} ${x.member.lastName}`,
                    "Plan Start Date": x.startDate,
                    "Expiration Date": x.expiryDate
                };
                return temp;
            })
            this.exportService.exportAsExcelFile(data, "Subscriptions expiring soon");
        });
    }

}
