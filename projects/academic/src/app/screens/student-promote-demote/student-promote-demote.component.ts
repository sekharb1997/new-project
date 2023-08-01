import { Component, OnInit, ViewChild } from "@angular/core";
import { NgxSpinnerService } from 'ngx-spinner';
import { StudentPromoteDemoteService } from '../../core/service/student-promote-demote.service';
import { SelectionType } from '@swimlane/ngx-datatable';
import { ToastrService } from 'ngx-toastr';
import { StudentPromoteDemoteClassroomComponent } from '../../shared/components';

@Component({
    templateUrl: "./student-promote-demote.component.html",
    styleUrls: ["student-promote-demote.component.scss"],
})
export class StudentPromoteDemoteComponent implements OnInit {
    resultData: any[] = [];
    selected = [];
    students = [];
    SelectionType = SelectionType;
    classroomIdList: number;
    promoteClassroomIdList: number;
    type: number = 0;
    @ViewChild(StudentPromoteDemoteClassroomComponent, { static: false }) childC: StudentPromoteDemoteClassroomComponent;

    constructor(
        private studentPromoteDemoteService: StudentPromoteDemoteService,
        private toastr: ToastrService,
        private spinner: NgxSpinnerService
    ) { }

    ngOnInit() {
    }

    classroomChanged(item: number) {
        this.classroomIdList = item;
        this.promoteClassroomIdList = null;
        this.resultData = [];
        this.selected = [];
        this.students = [];
        setTimeout(() => {
            this.childC.getData();
        }, 500);
    }

    promoteClassroomChanged(item: number) {
        this.promoteClassroomIdList = item;
        this.resultData = [];
        this.selected = [];
        this.students = [];
    }

    onTypeChanged() {
        this.classroomIdList = null;
        this.promoteClassroomIdList = null;
        this.resultData = [];
        this.selected = [];
        this.students = [];
    }

    get() {
        if (this.type == 0) {
            const data = {
                classroomId: this.classroomIdList,
            };
            this.spinner.show();
            this.studentPromoteDemoteService.getStudentPromoteData(data).subscribe(
                (res) => {
                    this.spinner.hide();
                    this.resultData = res;
                }, err => {
                    this.spinner.hide();
                    if (err.status == 406) {
                        this.resultData = [];
                    } else if (err.status == 400) {
                        this.resultData = [];
                    }
                }
            );
        } else if (this.type == 1) {
            const data = {
                classroomId: this.classroomIdList,
            };
            this.spinner.show();
            this.studentPromoteDemoteService.getStudentDemoteData(data).subscribe(
                (res) => {
                    this.spinner.hide();
                    this.resultData = res;
                }, err => {
                    this.spinner.hide();
                    if (err.status == 406) {
                        this.resultData = [];
                    } else if (err.status == 400) {
                        this.resultData = [];
                    }
                }
            );
        }
    }

    onSelect({ selected }) {
        this.selected.splice(0, this.selected.length);
        this.selected.push(...selected);
        if (this.selected && this.selected.length > 0) {
            this.students = [];
            this.selected.forEach(item => {
                const data = this.students.find(e => e == item.studentProfileId);
                if (!data) {
                    this.students.push(item.studentProfileId);
                }
            });
        }
    }

    save() {
        if (this.type != null && this.type == 0) {
            const data = {
                classroomId: this.classroomIdList,
                newClassroomId: this.promoteClassroomIdList
            };
            this.spinner.show();
            this.studentPromoteDemoteService.saveStudentPromote(data, this.students).subscribe(
                (res) => {
                    this.spinner.hide();
                    this.toastr.success('Students promoted successfully');
                    this.get();
                }, err => {
                    this.spinner.hide();
                    this.toastr.error('Error while promoting students');
                }
            );
        } else if (this.type != null && this.type == 1) {
            const data = {
                newClassroomId: this.promoteClassroomIdList
            };
            this.spinner.show();
            this.studentPromoteDemoteService.saveStudentDemote(data, this.students).subscribe(
                (res) => {
                    this.spinner.hide();
                    this.toastr.success('Students demoted successfully');
                    this.get();
                }, err => {
                    this.spinner.hide();
                    this.toastr.error('Error while demoting students');
                }
            );
        }
    }
}
