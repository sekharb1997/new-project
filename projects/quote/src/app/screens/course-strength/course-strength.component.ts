import { Component, OnInit, ViewChild } from "@angular/core";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { QuoteService } from "../../core";
import { UpdateStrengthComponent } from "./update-strength/update-strength.component";

@Component({
    selector: 'course-strength',
    templateUrl: './course-strength.component.html',
    styleUrls: ['./course-strength.component.scss']
})

export class CourseStrengthComponent implements OnInit {

    strengthData: any = [];
    itemModalRef: BsModalRef;
    courseList: any = [];
    studentStrength: any = [];
    loading: boolean;
    isEditMode: boolean = false;
    strengthVersions: any = [];
    versionDetails: any = [];

    constructor(private quoteService: QuoteService,
        private modalService: BsModalService) {

    }
    ngOnInit(): void {
        //this.getCourseStrength();
        this.getStrengthVersions();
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
                    input['boyStrength'] = courseStrength[0]?.boyStrength;
                    input['girlStrength'] = courseStrength[0]?.girlStrength;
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

    edit() {
        this.isEditMode = true;
    }

    cancel() {
        this.isEditMode = false;
        this.studentStrength = [];
        this.getCourseStrength();
    }

    addStrength(event, gender, i) {

        if (gender == 'boys') {
            this.studentStrength[i]['boyStrength'] = event.target.value;
        }
        else if (gender == 'girls') {
            this.studentStrength[i]['girlStrength'] = event.target.value;
        }
        this.studentStrength[i]['courseStrength'] = Number(this.studentStrength[i]['boyStrength']) + Number(this.studentStrength[i]['girlStrength']);

    }

    submit() {

        this.quoteService.addCourseStrength(this.studentStrength).subscribe((response) => {

            this.studentStrength = response;
            this.isEditMode = false;
        });
    }

    getStrengthVersions() {

        this.quoteService.getStrengthVersions().subscribe((response) => {
            this.strengthVersions = response;
        }, (error) => {
            if (error.status == 406) {
                this.strengthData = [];
            }
        });
    }

    onAccordianClick($event, version) {

        version.isOpen = !version.isOpen;;


        this.quoteService.getStrengthVersionsDetails(version?.date).subscribe((response) => {
            this.versionDetails = response;
        });
    }

    updateStrength() {
        const initialState = {};
        this.itemModalRef = this.modalService.show(UpdateStrengthComponent, { initialState, class: "update-strength modal-xl", backdrop: "static" });
        this.itemModalRef.content.onClose.subscribe((result) => {
            this.getStrengthVersions();
        })
    }

    getStrengthFromStudentModule() {
        this.quoteService.getStudentStrengthFromStudentModule().subscribe((response) => {
            const initialState = {
                strengthFromStudentModule: true,
                strength: response,
            };
            this.itemModalRef = this.modalService.show(UpdateStrengthComponent, { initialState, class: "update-strength modal-xl", backdrop: "static" });
            this.itemModalRef.content.onClose.subscribe((result) => {
                this.getStrengthVersions();
            })
        },(error) => {
            const initialState = {};
            this.itemModalRef = this.modalService.show(UpdateStrengthComponent, { initialState, class: "update-strength modal-xl", backdrop: "static" });
            this.itemModalRef.content.onClose.subscribe((result) => {
                this.getStrengthVersions();
            })
        });
    }
}