import { Component, Input, EventEmitter, Output } from '@angular/core';
import { Subscription } from 'models';

@Component({
    selector: 'app-member-subscription-info',
    templateUrl: './subscription-info.component.html',
    styleUrls: ['subscription-info.component.scss']
})

export class MemberSubscriptionInfoComponent {

    @Input()
    data: Subscription;

    @Input()
    error: string;

    @Input()
    isLoaded: boolean;

    @Output()
    viewAllClicked: EventEmitter<void> = new EventEmitter();

    @Output()
    update: EventEmitter<void> = new EventEmitter();

    @Output()
    add: EventEmitter<void> = new EventEmitter();

    constructor() {
    }

}
