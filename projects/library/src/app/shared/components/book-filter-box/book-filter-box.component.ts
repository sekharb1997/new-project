import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LookupService } from 'projects/common/src/public-api';
import { LookupCategory } from 'models';

type BookFilter = '' | 'category' | 'author' | 'subject' | 'publisher' | 'language';


@Component({
    selector: 'app-book-filter-box',
    templateUrl: './book-filter-box.component.html',
    styleUrls: ['book-filter-box.component.scss']
})

export class BookFilterBoxComponent implements OnInit {

    @Input()
    group: FormGroup;

    @Input()
    showOnly: BookFilter

    @Output()
    change: EventEmitter<any> = new EventEmitter();

    @Output()
    download: EventEmitter<any> = new EventEmitter();

    authorData: string[];
    publisherData: string[];
    subjectData: string[];
    languageData: string[];
    categoryData: string[];

    constructor(private lookupService: LookupService) {
    }

    ngOnInit() {
        this.getAuthorData();
        this.getPublisherData();
        this.getSubjectData();
        this.getLanguageData();
        this.getCategoryData();
    }

    private getAuthorData() {
        this.lookupService.lookup(LookupCategory.Author).subscribe(result => {
            this.authorData = result;
        })
    }

    private getPublisherData() {
        this.lookupService.lookup(LookupCategory.Publisher).subscribe(result => {
            this.publisherData = result;
        })
    }

    private getSubjectData() {
        this.lookupService.lookup(LookupCategory.Subject).subscribe(result => {
            this.subjectData = result;
        })
    }

    private getLanguageData() {
        this.lookupService.lookup(LookupCategory.Booktype).subscribe(result => {
            this.categoryData = result;
        })
    }

    private getCategoryData() {
        this.lookupService.lookup(LookupCategory.Language).subscribe(result => {
            this.languageData = result;
        })
    }

    showFilter(filter: BookFilter) {
        return !this.showOnly || this.showOnly === filter;
    }

}
