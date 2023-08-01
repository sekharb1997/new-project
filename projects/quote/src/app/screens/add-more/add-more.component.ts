import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TabsetComponent } from 'ngx-bootstrap/tabs';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs/internal/Subject';

@Component({
    selector: 'add-more',
    templateUrl: './add-more.component.html',
    styleUrls: ['add-more.component.scss']
})

export class AddMorePreferences implements OnInit {

    productType: any;
    courseName: any;
    onClose: Subject<boolean> = new Subject();

    @Output()
    course: EventEmitter<String> = new EventEmitter();

    @ViewChild('tabs', { static: true }) tabs: TabsetComponent;
    title1: string = "Subject";
    title2: string = "Publisher";
    title3: string = "Ruling";
    title4: string = "Brands";
    title5: string = "Items";
    title6: string = "Brands";

    constructor(private bsModalRef: BsModalRef) {

    }

    ngOnInit(): void {

        this.course.emit(this.courseName);
    }


    setTab(index: number) {
        this.tabs.tabs[index].active = true;
    }


    close() {
        this.onClose.next();
        this.bsModalRef.hide();
    }

    update(event) {

        this.onClose.next();
    }

}