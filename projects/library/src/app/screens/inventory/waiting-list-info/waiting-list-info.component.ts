import { Component, Input, Output, EventEmitter } from '@angular/core';
import { WaitingList } from 'models';

@Component({
    selector: 'app-book-waiting-list-info',
    templateUrl: './waiting-list-info.component.html',
    styleUrls: ['waiting-list-info.component.scss']
})

export class BookWaitingListInfoComponent {

    @Input()
    waitingList: WaitingList[];

    @Output()
    viewAllClicked: EventEmitter<void> = new EventEmitter();

    constructor() {
    }

}
