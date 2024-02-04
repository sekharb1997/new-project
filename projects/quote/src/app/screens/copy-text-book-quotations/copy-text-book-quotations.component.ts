import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs/internal/Subject';
import { Catergory, QuoteService } from '../../core';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'copy-text-book-quotations',
    templateUrl: './copy-text-book-quotations.component.html',
    styleUrls: ['copy-text-book-quotations.component.scss']
})

export class CopyTextbookQuotation implements OnInit {
    publisher: any;
    subjectName: any;
    textbooks: any = [];
    data: any = [];
    copyTextbookForm: FormGroup;
    selectedTB: any = [];
    courseName: any;
    errMsg: string;
    courseList: any = [];

    constructor(private formBuilder: FormBuilder,
        private quoteService: QuoteService,
        private bsModalRef: BsModalRef) {

    }

    ngOnInit(): void {
        //this.createForm();

        this.getCourses();


    }

    private createForm() {
        this.copyTextbookForm = this.formBuilder.group({
        });
    }


    getAllTextbookDetails() {
        this.quoteService.getAllTextbookDetails(this.subjectName, this.publisher).subscribe((response) => {
            this.data = response;
            this.data = this.data.filter(textbook => textbook.grade !== this.courseName);

            this.courseList.forEach(element => {

                const input = this.data.filter(textbook => textbook.grade == element.courseName);

                if (input && input[0]) {
                    this.textbooks.push(input[0]);
                }
            });
        });

    }

    close() {
        this.bsModalRef.hide();
    }

    submit() {
        this.quoteService.addTextBookQuotations(this.selectedTB).subscribe();
        this.bsModalRef.hide();
    }

    handleZohoBookTitleByIdx(event, item, i) {
        // const item = event.target.value;

        event['aksharDiscountOrg'] = event['aksharDiscount'];
        event['sellingPrice'] = event['mrp'];
        event['subjectName'] = this.subjectName;
        const courses = this.courseList.filter((course) => course.courseName == item.grade);
        event['courseName'] = courses[0].courseName;
        event['courseId'] = courses[0].courseId;
        event['publisherName'] = this.publisher;

        this.selectedTB[i] = event;

    }

    validateDiscount(event, item, i) {

        const input = this.selectedTB[i]['aksharProposedDiscount'];
        const maxDiscount = this.selectedTB[i]['maxSchoolDiscount'];


        if (input > maxDiscount) {
            this.errMsg = "Please enter lesser discount for " + item.grade;
            return;
        }
        else {
            this.errMsg = "";
            return;
        }

    }

    validateStudentDiscount(event, item, i) {

        const input = this.selectedTB[i]['aksharDiscount'];
        const maxDiscount = this.selectedTB[i]['aksharDiscountOrg'];


        if (input > maxDiscount) {
            this.errMsg = "Please enter lesser discount for " + item.grade;
            return;
        }
        else {
            this.errMsg = "";
            return;
        }

    }

    getCourses() {
        this.quoteService.getCourses().subscribe((response) => {
            this.courseList = response;
            this.getAllTextbookDetails();

        }, err => {
            if (err.status === 406) {
                this.courseList = [];
            }
        });
    }

}