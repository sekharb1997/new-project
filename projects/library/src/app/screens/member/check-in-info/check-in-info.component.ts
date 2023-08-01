import { Component, Input, Output, EventEmitter } from '@angular/core';
import { MemberPunch } from 'models';

@Component({
    selector: 'app-member-check-in-info',
    templateUrl: './check-in-info.component.html',
    styleUrls: ['check-in-info.component.scss']
})

export class MemberCheckInInfoComponent {

    @Input()
    punchData: MemberPunch[] = [];

    @Input()
    fromDate: Date;

    @Input()
    toDate: Date;

    @Output()
    viewAllClicked: EventEmitter<void> = new EventEmitter();

    constructor() {
    }
}
