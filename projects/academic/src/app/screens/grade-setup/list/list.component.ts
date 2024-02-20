import { Component, OnInit } from "@angular/core";
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { GradeSetupService } from '../../../core/service/grade-setup.service';
import { AddEditGradeSetupComponent } from '../add-edit/add-edit.component';
import { ActivatedRoute } from '@angular/router';
import { AssessmentService } from "@academic-core";
import { RoleService } from "projects/common/src/lib";
import { CopyGradeSetupComponent } from "../copy-grade/copy-grade.component";
import { ToastrService } from "ngx-toastr";

@Component({
    templateUrl: "./list.component.html",
    styleUrls: ["list.component.scss"],
})
export class GradeSetupComponent implements OnInit {
    resultData: any[] = [];
    classroomIdList: number;
    subjectsList: any[];
    subjectId: number;
    gradeSetupModalRef: BsModalRef;
    copyGradeSetupModalRef: BsModalRef;

    constructor(
        private gradeSetupService: GradeSetupService,
        private spinner: NgxSpinnerService,
        private activedRoute: ActivatedRoute,
        private modalService: BsModalService,
        private assessmentService: AssessmentService,
        private roleService: RoleService,
        private toastr: ToastrService) { }

    ngOnInit() {
        //this.getAllEmployeeData();
        this.getQueryData();
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(result => {
            this.setData(result);
            this.get();
        })
    }


    private setData(params) {
        this.classroomIdList = params.classroomId;
        this.subjectId = params.subjectId;
    }

    classroomChanged(item: number) {
        if (this.classroomIdList != item) { 
            this.classroomIdList = item;
            this.subjectId = null;
        }
        this.getSubjects();        
    }

    get() {
        const data = {
            classroomId: this.classroomIdList,
            subjectId: this.subjectId
        };
        this.spinner.show();
        this.gradeSetupService.get(data).subscribe(
            (res) => {
                this.spinner.hide();
                this.resultData = res;
            }, err => {
                this.spinner.hide();
                if (err.status == 406) {
                    this.resultData = [];
                }
                this.resultData = [];
            }
        );
    }

    copyGradeSetup() {
        let initialState = {
            sourceClassroomId: this.classroomIdList,
            sourceSubjectId: this.subjectId,
            gradeList: this.resultData
        }
        this.copyGradeSetupModalRef = this.modalService.show(CopyGradeSetupComponent, { initialState, class: "modal-md" });
        this.copyGradeSetupModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.get();
            }
        });
    }

    addEditGradeSetup(rowIndex) {
        let initialState;
        if (rowIndex !== undefined && rowIndex !== null) {
            const resultData = this.resultData[rowIndex];
            resultData['classroomId'] = this.classroomIdList;
            resultData['subjectId'] = this.subjectId;
            initialState = {
                gradeSetupData: { ...resultData },
            };
        } else {
            const resultData = {
                classroomId: this.classroomIdList,
                subjectId: this.subjectId
            };
            initialState = {
                gradeSetupData: { ...resultData },
            };
        }

        this.gradeSetupModalRef = this.modalService.show(AddEditGradeSetupComponent, { initialState, class: "modal-md" });
        this.gradeSetupModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.get();
            }
        });
    }

    private getSubjects() {
        const data = {
            classroomId: this.classroomIdList,
        };
        this.assessmentService.getSubjectsByClassroomId(data).subscribe((res) => {
            this.subjectsList = res;
            if (this.subjectId) {
                const index = this.subjectsList.findIndex(x => x.subjectId == this.subjectId);
                this.subjectId = this.subjectsList[index]?.subjectId;
            }
        }, err=> {
            this.subjectsList = [];
        });
    }

    deleteGrade( gradeSetupId) {
        const data = {
            gradeSetupId
        };
        this.gradeSetupService.removeByParams(data).subscribe((res) => {
            this.get();
            this.toastr.success('Request has been submitted successfully.','Success');
        });
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
