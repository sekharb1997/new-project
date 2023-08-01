import { Component, OnInit, Input } from '@angular/core';
import { MemberPunch } from 'models';
import { MemberService, } from '@library-core';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { DateUtility, CommonConstant, ExcelExportService, DefaultDateOption } from 'projects/common/src/public-api';

@Component({
    selector: 'member-dashboard-punch',
    templateUrl: './punch.component.html',
    styleUrls: ['punch.component.scss']
})

export class MemberDashboardPunchComponent implements OnInit {

    @Input()
    memberId: number;
    punchData: MemberPunch[];
    isToggle: boolean;
    search: { [key: string]: any } = {
        orderBy: 'date',
        direction: 'desc',
        size: CommonConstant.defaultPageSize,
        page: 0,
    }
    total: number;
    loading: boolean;
    months: any[] = [];
    currentMonth: number = null;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption
    };
    date: Date[] = []

    constructor(private memberService: MemberService, private excelExportService: ExcelExportService) {
    }

    ngOnInit() {
        this.date.push(DateUtility.addMonths(new Date(), -1), new Date());
        this.getMonths();

    }

    private getMonths() {
        this.months = DateUtility.getMonths();
    }

    getCheckInData() {
        const params = Object.assign({}, { ...this.search }, {
            fromDate: DateUtility.dateToString(this.date[0]),
            toDate: DateUtility.dateToString(this.date[1]),
        });
        this.loading = true;
        this.memberService.punchData(this.memberId, params).subscribe(x => {
            this.punchData = (x.content || []).map(x => {
                const temp = { ...x };
                temp.day = DateUtility.dateToString(DateUtility.stringToDate(x.date), 'dddd');
                return temp;
            });
            this.total = x.totalElements;
            this.loading = false;
        }, () => {
            this.loading = false;
        })
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.getCheckInData();
    }

    onSort(event) {
        const sort = event.sorts[0];
        this.search.orderBy = sort.prop;
        this.search.direction = sort.dir;
        this.setPage({ offset: 0 });
    }

    dateChanged(date: Date[]) {
        if (date) {
            setTimeout(() => {
                this.getCheckInData();
            }, 0);
        }
    }

    monthChanged() {
        this.date = DateUtility.startAndEndDate(this.currentMonth - 1);
    }

    download() {
        const data: any[] = this.punchData.map(x => {
            const temp = {
                "Date": x.date,
                "Day": x.day,
                "Check In": x.checkInTime,
                "Check Out": x.checkOutTime,
            };
            return temp;
        })
        this.excelExportService.exportAsExcelFile(data, "PunchData");
    }

}
