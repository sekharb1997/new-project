import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { QuoteService } from "../../../core";
import { Subject } from "rxjs";
@Component({
    selector: 'update-strength',
    templateUrl: './update-strength.component.html',
    styleUrls: ['./update-strength.component.scss']
})

export class UpdateStrengthComponent implements OnInit {
    strengthData: any = [];
    errorMsg: any;
    courseList: any = [];
    studentStrength: any = [];
    onClose: Subject<boolean> = new Subject();
    strengthFromStudentModule: boolean;
    strength: any;

    constructor(private bsModalRef: BsModalRef,
        private quoteService: QuoteService) {

    }
    ngOnInit(): void {


        if (this.strengthFromStudentModule) {
            this.studentStrength = this.strength;
        }
        else {
            this.getCourseStrength();
        }
    }

    getCourseStrength() {
        this.quoteService.getCourseStrength().subscribe((response) => {
            this.strengthData = response;
        }, (error) => {
            if (error.status == 406) {
                this.strengthData = [];
            }
        });
        this.quoteService.getCourses().subscribe((response) => {
            this.courseList = response;

            const filterCourses = this.courseList;


            for (const course of filterCourses) {
                let input = {};
                input = Object.assign({});

                input['courseName'] = course.courseName;
                input['courseId'] = course.courseId;
                let courseStrength = this.strengthData.filter(data => data.courseId == course.courseId);

                if (courseStrength && courseStrength.length > 0) {
                    input['id'] = courseStrength[0]?.id;
                    input['boyStrength'] = 0;
                    input['girlStrength'] = 0;
                    input['courseStrength'] = courseStrength[0]?.courseStrength;
                }
                else {
                    input['id'] = '';
                    input['boyStrength'] = 0;
                    input['girlStrength'] = 0;
                    input['courseStrength'] = 0;
                }

                this.studentStrength.push(input);
            }


        }, err => {

            if (err.status === 406) {
                this.courseList = [];
            }
        });
    }


    close() {
        this.bsModalRef.hide();
    }

    addStrength(event, i) {
        this.studentStrength[i]['courseStrength'] = event.target.value;

    }

    submit() {

        this.quoteService.addCourseStrength(this.studentStrength).subscribe((response) => {

            this.studentStrength = response;
            this.bsModalRef.hide();
            this.onClose.next(true);
        }, (error) => {

            if (error.status == 400) {
                this.errorMsg = error.error.message;
            }
        });
    }

}