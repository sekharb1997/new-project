import { Component, OnInit } from '@angular/core';
import { ReportService, TransactionStatus } from '@library-core';
import { Subscription } from 'models';
import { FormGroup, FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CommonConstant, ExcelExportService } from 'projects/common/src/public-api';

@Component({
    templateUrl: './subscription.component.html',
    styleUrls: ['subscription.component.scss']
})

export class SubscriptionReportsComponent implements OnInit {

    subscriptionData: Subscription[] = [];
    loading: boolean;
    search: { [key: string]: any } = {
        direction: 'ASC',
        size: CommonConstant.defaultPageSize,
        orderBy: 'id',
        page: 0
    }
    total: number;
    frmSearch: FormGroup;
    statusData: string[] = [];
    byStatusReport: boolean;

    constructor(private formBuilder: FormBuilder, private activatedRoute: ActivatedRoute,
        private reportService: ReportService, private exportService: ExcelExportService) {
        this.createForm();
    }

    ngOnInit() {

        this.activatedRoute.queryParams.subscribe(params => {
            if (params['filter'] && params['filter'] === 'status') {
                this.byStatusReport = true;
            }
            this.getTransactionData();
        })

        this.getStatuData();

    }

    private createForm() {
        this.frmSearch = this.formBuilder.group({
            status: null,
        });
    }

    private getStatuData() {
        this.statusData = Object.values(TransactionStatus);
    }

    private getTransactionData() {
        this.loading = true;

        const formValue = this.frmSearch.value;
        const searchParams = { ...this.search };
        if (formValue.status) {
            searchParams.status = formValue.status;
        }
        this.reportService.subscriptionsByStatus(searchParams).subscribe(result => {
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
        const formValue = this.frmSearch.value;
        const searchParams = Object.assign(this.search, {
            page: 0,
            size: this.total
        });
        if (formValue.status) {
            searchParams.status = formValue.status;
        }
        this.reportService.subscriptionsByStatus(searchParams).subscribe(result => {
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
            this.exportService.exportAsExcelFile(data, "Subscription Report");
        });
    }

}
