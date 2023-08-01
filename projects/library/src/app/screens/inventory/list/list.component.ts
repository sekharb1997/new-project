import { Component, OnInit } from '@angular/core';
import { ReportService, } from '@library-core';
import { BookSearch } from 'models';
import { Router, ActivatedRoute } from '@angular/router';
import { FormGroup, FormBuilder } from '@angular/forms';
import { CommonConstant, ExcelExportService } from 'projects/common/src/public-api';

@Component({
    templateUrl: './list.component.html',
    styleUrls: ['list.component.scss']
})

export class BookListComponent implements OnInit {
    isToggle: boolean = false;
    bookData: BookSearch[] = [];
    loading: boolean;
    search: { [key: string]: any } = {
        orderBy: 'bookId',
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

    ngOnInit() {
        this.getBookData();
    }

    private createForm() {
        this.frmSearch = this.formBuilder.group({
            author: null,
            publisher: null,
            subject: null,
            language: null,
            category: null,
        });
    }

    private getBookData() {
        this.loading = true;

        const formValue = this.frmSearch.value;
        const searchParams = Object.assign(this.search, formValue);
        this.reportService.book(searchParams).subscribe(result => {
            this.total = result.totalElements;
            this.bookData = result.content;
            this.loading = false;
        }, () => {
            this.loading = false;
        })
    }

    toggleFilter() {
        this.isToggle = !this.isToggle;
    }

    goToDashboard(item: any) {
        this.router.navigate(["..", "dashboard", item.bookId], { relativeTo: this.activatedRoute });
    }

    onSelect({ selected }) {
        this.goToDashboard(selected[0]);
    }

    setPage(pageInfo) {
        this.search.page = pageInfo.offset;
        this.getBookData();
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
        const data: any[] = this.bookData.map(x => {
            const temp = {
                "ISBN": x.bookBasicInfo.isbn,
                "Title": x.bookBasicInfo.title,
                "Author": x.bookBasicInfo.author,
                "Edition": x.edition,
                "Subject": x.subject,
                "Language": x.language,
                "Publisher": x.publisher,
                "Published Year": x.publishedYear,
                "Supplier": x.supplier,
                "Description": x.description,
                "Reading Time": x.readingTimeInMin,
                "Price": x.price,
                "Page Count": x.pageCount,

                "Actual Qty": x.actualQty,
                "Available Qty": x.availableQty,
                "Is Finable": x.isFinable ? 'Yes' : 'No',
                "Remarks": x.remarks,
            };
            return temp;
        })
        this.exportService.exportAsExcelFile(data, "Book Data");
    }

}
