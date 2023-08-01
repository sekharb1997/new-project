import { Component, OnInit } from '@angular/core';
import { ReportService, } from '@library-core';
import { Member } from 'models';
import { Router, ActivatedRoute } from '@angular/router';
import { FormGroup, FormBuilder } from '@angular/forms';
import { ExcelExportService, CommonConstant, } from 'projects/common/src/public-api';

@Component({
    templateUrl: './list.component.html',
    styleUrls: ['list.component.scss']
})

export class MemberListComponent implements OnInit {

    memberData: Member[] = [];
    loading: boolean;
    search: { [key: string]: any } = {
        orderBy: 'memberId',
        direction: 'desc',
        size: CommonConstant.defaultPageSize,
        page: 0,
    }
    total: number;
    frmSearch: FormGroup;

    constructor(private formBuilder: FormBuilder, private activatedRoute: ActivatedRoute, private router: Router,
        private reportService: ReportService, private exportService: ExcelExportService) {
        this.createForm();
    }

    private createForm() {
        this.frmSearch = this.formBuilder.group({
            memberType: null,
            designation: null,
            degree: null,
            department: null,
            class: null,
        });
    }

    ngOnInit() {
        this.getMemberData();
    }

    private getMemberData() {
        this.loading = true;
        const formValue = this.frmSearch.value;
        const searchParams = Object.assign(this.search, formValue);
        this.reportService.member(searchParams).subscribe(result => {
            this.total = result.totalElements;
            this.memberData = result.content;
            this.loading = false;
        }, () => {
            this.loading = false;
        })
    }

    goToDashboard(item: any) {
        this.router.navigate(["..", "dashboard", item.memberId], { relativeTo: this.activatedRoute });
    }

    onSelect({ selected }) {
        this.goToDashboard(selected[0]);
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.getMemberData();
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
        const searchParams = Object.assign(this.search, formValue, {
            size: this.total,
            page: 0
        });
        this.reportService.member(searchParams).subscribe(result => {
            const data: any[] = result.content.map(x => {
                const temp = {
                    "ID": x.memberBasicInfo.membershipId,
                    "First Name": x.memberBasicInfo.firstName,
                    "Last Name": x.memberBasicInfo.lastName,
                    "Email": x.contactDetail.email,
                    "Member Type": x.type,
                    "Department/Class": `${x.memberBasicInfo.department} ${x.memberBasicInfo.degree} ${x.memberBasicInfo.className} ${x.memberBasicInfo.section}`,
                    "Subscription Status": x.subscriptionStatus,
                };
                return temp;
            })
            this.exportService.exportAsExcelFile(data, "Member Data");
        })

    }
}
