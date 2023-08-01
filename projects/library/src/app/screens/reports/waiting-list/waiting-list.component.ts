import { Component, OnInit } from '@angular/core';
import { WaitingListService } from '@library-core';
import { WaitingList } from 'models';
import { CommonConstant, ExcelExportService } from 'projects/common/src/public-api';

@Component({
    templateUrl: './waiting-list.component.html',
    styleUrls: ['waiting-list.component.scss']
})

export class WaitingListReportsComponent implements OnInit {

    waitingList: WaitingList[] = [];
    loading: boolean;
    search: { [key: string]: any } = {
        direction: 'ASC',
        size: CommonConstant.defaultPageSize,
        orderBy: 'id',
        page: 0
    }
    total: number;

    constructor(private waitingListService: WaitingListService, private exportService: ExcelExportService) {
    }

    ngOnInit() {
        this.getWaitingListDate();
    }

    private getWaitingListDate() {
        this.loading = true;
        this.waitingListService.pagedData(this.search).subscribe(result => {
            this.total = result.totalElements;
            this.waitingList = result.content;
            this.loading = false;
        }, () => {
            this.loading = false;
        })
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.getWaitingListDate();
    }

    onSort(event) {
        const sort = event.sorts[0];
        this.search.orderBy = sort.prop;
        this.search.direction = sort.dir;
        this.setPage({ offset: 0 });
    }

    download() {
        this.waitingListService.pagedData({ ...this.search, page: 0, size: this.total }).subscribe(result => {
            const data: any[] = result.content.map(x => {
                const temp = {
                    "ISBN": x.book.isbn,
                    "Title": x.book.title,
                    "Author": x.book.author,
                    "Membership Id": x.member.membershipId,
                    "Member Name": `${x.member.firstName} ${x.member.lastName}`,
                    "Entry Date": x.entryDate,
                    "fulfilled Date": x.fulfilledDate,
                };
                return temp;
            })
            this.exportService.exportAsExcelFile(data, "Waiting List");
        });
    }

}
