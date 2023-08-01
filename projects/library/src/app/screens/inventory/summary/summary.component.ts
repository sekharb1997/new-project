import { Component, Input } from '@angular/core';
import { BookSummary } from 'models';

@Component({
    selector: 'app-book-summary',
    templateUrl: './summary.component.html',
    styleUrls: ['summary.component.scss']
})

export class BookSummaryComponent {

    @Input()
    summaryData: BookSummary;

    constructor() {
    }

}
