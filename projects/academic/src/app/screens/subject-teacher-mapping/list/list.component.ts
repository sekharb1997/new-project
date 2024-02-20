import { Component, OnInit } from '@angular/core';
import { NgxSpinnerService } from "ngx-spinner";
import { AcademicSubjectsClassroomService } from "@academic-core";
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { OptionSubject } from '@academic-core';
import { SubjectTeacherAddEditPopupComponent } from '../add-edit-popup/add-edit-popup.component';
import { SchoolSubject } from 'models';
import { ActivatedRoute } from '@angular/router';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { RoleService } from 'projects/common/src/lib';
import { ClasswiseSubjectQuickSetupComponent } from '../quick-setup/quick-setup-popup.component';
import { CopySubjectSetupComponent } from '../copy-subject-setup/copy-subject-setup.component';
import { ToastrService } from 'ngx-toastr';

@Component({
    templateUrl: './list.component.html',
    styleUrls: ['list.component.scss']
})

export class SubjectTeacherMappingListComponent implements OnInit {

    data: SchoolSubject[] = [];
    selectedSubjects = new Set();
    constructor(private spinner: NgxSpinnerService,
        private academicService: AcademicSubjectsClassroomService,
        private modalService: BsModalService,
        private activedRoute: ActivatedRoute,
        private roleService: RoleService,
        private toastr: ToastrService) {
    }
    loading: boolean;
    subjectTeacherModalRef: BsModalRef;
    options: string[] = OptionSubject;
    classroomId: number = null;
    showNote = true;
    quickSetupModalRef: BsModalRef;
    copySubjectSetupModalRef: BsModalRef;

    ngOnInit() {
        //this.getAllEmployeeData();
        this.getQueryData();
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(result => {
            this.setData(result);
            this.getData(this.classroomId);
        })
    }


    private setData(params) {
        this.classroomId = params.classroomId;
    }

    classroomChanged(item: number) {
        this.classroomId = item;
    }

    filter() {
        if (this.classroomId) {
            this.getData(this.classroomId);
        }
    }

    private getData(classroomId: number) {
        this.loading = true;
        this.spinner.show();
        this.academicService.get({ classroomId: classroomId, showTeacher: true }).subscribe((result) => {
            if(result && result.length > 0) {
                result.forEach(subject => {
                    console.log("selectedSubjects "+JSON.stringify(subject))
                    if(subject.defaultSchoolSubjectSetupId)
                    {
                        this.selectedSubjects.add(subject.defaultSchoolSubjectSetupId);
                    }
                })
                this.data = result.sort((a, b) => {
                    return a.displayOrder - b.displayOrder;
                });
            } else {
                this.data = [];
            }
            this.loading = false;
            this.spinner.hide();
        }, (err) => {
            this.data = [];
            this.loading = false;
            this.spinner.hide();
        });
    }

    add() {
        const biggestNumber = this.data && this.data.length > 0 ? this.data[this.data.length - 1].displayOrder + 1 : 1;
        const initialState = {
            addEditRequestData: {
                classroomId: this.classroomId,
                displayOrder: biggestNumber
            },
        };
        this.subjectTeacherModalRef = this.modalService.show(SubjectTeacherAddEditPopupComponent, { initialState });
        this.subjectTeacherModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getData(this.classroomId);
            }
        });
    }

    edit(item: any) {
        const initialState = {
            addEditRequestData: { ...item },
            isEditMode: true
        };
        this.subjectTeacherModalRef = this.modalService.show(SubjectTeacherAddEditPopupComponent, { initialState });
        this.subjectTeacherModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getData(this.classroomId);
            }
        });
    }

    delete(id: number) {
        this.loading = true;
        this.academicService.removeByParams({ classroomSubjectId: id }).subscribe(
            (deleteRes) => {
                this.loading = false;
                this.toastr.success('Request has been submitted successfully.','Success');
                this.getData(this.classroomId);
            },
            () => (this.loading = false)
        );
    }

    testDataDrop(event: CdkDragDrop<string[]>) {
        console.log(event);
        const params = {
            fromOrder: event.previousIndex,
            toOrder: event.currentIndex,
            classroomId: this.classroomId,
            classroomSubjectId: this.data[event.previousIndex].classroomSubjectId
        };
        this.academicService.byClassroomChangeOrder(params).subscribe((res) => {
            console.log(res);
        });
        moveItemInArray(this.data, event.previousIndex, event.currentIndex);
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    copySubjectSetup() {
        let initialState = {
            referenceClassroomId: this.classroomId
        }
        this.copySubjectSetupModalRef = this.modalService.show(CopySubjectSetupComponent, { initialState, class: "modal-md" });
        this.copySubjectSetupModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getData(this.classroomId);
            }
        });
    }

    openQuickFix()
    {
        const initialState = { selectedSubjects : this.selectedSubjects };
        this.quickSetupModalRef = this.modalService.show(ClasswiseSubjectQuickSetupComponent, { initialState,class: "modal-lg" });
    }
}
