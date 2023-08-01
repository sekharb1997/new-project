import { Component, Input } from '@angular/core';
import { MemberSummary } from 'models';

@Component({
    selector: 'app-member-summary',
    templateUrl: './summary.component.html',
    styleUrls: ['summary.component.scss']
})

export class MemberSummaryComponent {

    @Input()
    summaryData: MemberSummary;

    constructor() {
    }

}
