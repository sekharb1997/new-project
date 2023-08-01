import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs/internal/Subject';
import { Catergory, QuoteService } from '../../core';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
    selector: 'copy-stationery-quotations',
    templateUrl: './copy-stationery-quotations.component.html',
    styleUrls: ['copy-stationery-quotations.component.scss']
})

export class CopyStationeryQuotation implements OnInit {
    item: any;
    courseList: any = [];
    stationeryQuotations: any = [];
    quantity: number;
    selectedStationeries: any = [];

    constructor(private quoteService: QuoteService,
        private spinner: NgxSpinnerService,
        private bsModalRef: BsModalRef) {

    }
    ngOnInit(): void {

        this.getCourses();

    }

    getCourses() {
        this.quoteService.getCourses().subscribe((response) => {
            this.spinner.hide();
            this.courseList = response;

            const filterCourses = this.courseList.filter(course => course.courseId !== this.item.courseId);


            for (const course of filterCourses) {
                let input = {};
                input = Object.assign({}, this.item);
                input['id'] = '';
                input['courseId'] = course.courseId;
                input['courseName'] = course.courseName;

                this.stationeryQuotations.push(input);
            }


        }, err => {
            this.spinner.hide();
            if (err.status === 406) {
                this.courseList = [];
            }
        });
    }

    close() {
        this.bsModalRef.hide();
    }
    addQuantity(event, index) {




        if (event.target.value > 0) {
            this.stationeryQuotations[index]['quantity'] = event.target.value;
            const tile = this.stationeryQuotations[index];
            if (this.selectedStationeries.includes(tile)) {
                this.selectedStationeries = this.selectedStationeries.filter(notebook => notebook !== tile)
            }
            else {
                this.selectedStationeries.push(tile);
            }
        }

    }

    submit() {
        this.quoteService.addStationeryQuotations(this.selectedStationeries).subscribe();
        this.bsModalRef.hide();
    }
}