import { Component, OnInit, Input } from '@angular/core';
import { Subscription } from 'models';
import { SubscriptionsService } from '@library-core';
import { ExcelExportService } from 'projects/common/src/public-api';

@Component({
    selector: 'member-dashboard-subscription',
    templateUrl: './subscription.component.html',
    styleUrls: ['subscription.component.scss']
})

export class MemberDashboardSubscriptionComponent implements OnInit {

    @Input()
    memberId: number;

    subscriptionData: Subscription[];
    loading: boolean;

    constructor(private subscriptionsService: SubscriptionsService, private excelExportService: ExcelExportService) {
    }

    ngOnInit() {
        this.getSubscriptionData();
    }

    getSubscriptionData() {
        this.loading = true;
        this.subscriptionsService.history(this.memberId).subscribe(x => {
            this.subscriptionData = x.map((item, index) => {
                const t = item;
                t.index = index;
                return t;
            });
            this.loading = false;
        }, () => {
            this.loading = false;
        })
    }

    download() {
        const data: any[] = this.subscriptionData.map(x => {
            const temp = {
                "Sr No": x.index + 1,
                "Plan Name": x.planName,
                "Feature": x.features,
                "Subscription Date": x.subscriptionDate,
                "Plan Start Date": x.startDate,
                "Plan Expiration Date": x.expiryDate,
                "Status": x.subscriptionStatus,
            };

            return temp;
        })
        this.excelExportService.exportAsExcelFile(data, "Subscription");
    }

}
