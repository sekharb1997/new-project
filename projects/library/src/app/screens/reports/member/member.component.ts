import { Component, OnInit } from '@angular/core';
import { ReportService } from '@library-core';
import { Member } from 'models';
import { ActivatedRoute } from '@angular/router';
import { FormGroup, FormBuilder } from '@angular/forms';
import { CommonConstant, ExcelExportService } from 'projects/common/src/public-api';


@Component({
    templateUrl: './member.component.html',
    styleUrls: ['member.component.scss']
})

export class MemberReportsComponent implements OnInit {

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
    filter: string;

    constructor(private formBuilder: FormBuilder, private activatedRoute: ActivatedRoute,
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
        this.activatedRoute.queryParams.subscribe(params => {
            if (params['filter']) {
                this.frmSearch.controls['memberType'].setValue(params['filter']);
            }
            this.getMemberData();
        })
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
