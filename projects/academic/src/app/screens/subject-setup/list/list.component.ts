import { Component, OnInit, EventEmitter } from '@angular/core';
import { NgxSpinnerService } from "ngx-spinner";
import { SubjectSetupService } from "@academic-core";
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { AddEditSubjectSetupComponent } from '../add-edit-popup/add-edit-popup.component';
import { FormGroup, FormBuilder } from "@angular/forms";
import { SchoolSubject } from 'models';
import { ActivatedRoute } from '@angular/router';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { RoleService } from 'projects/common/src/lib';
import { SubjectQuickSetupComponent } from '../quick-setup/quick-setup-popup.component';

@Component({
    templateUrl: './list.component.html',
    styleUrls: ['list.component.scss']
})

export class SubjectSetupListComponent implements OnInit {

    data: SchoolSubject[] = [];
    selectedSubjects = new Set();
    constructor(private spinner: NgxSpinnerService,
        private subjectSetupService: SubjectSetupService,
        private modalService: BsModalService,
        private formBuilder: FormBuilder,
        private activedRoute: ActivatedRoute,
        private roleService: RoleService) {
        this.createForm();
    }
    loading: boolean;
    subjectSetupModalRef: BsModalRef;
    quickSetupModalRef: BsModalRef;
    frmRequest: FormGroup;

    ngOnInit() {
        //this.getAllEmployeeData();
        this.getQueryData();
    }

    private getQueryData() {
        this.activedRoute.queryParams.subscribe(result => {
            this.setFormData();
            this.getSubjects();
        })
    }


    private setFormData() {
        let temp = {
            showInactive: false
        }
        this.frmRequest.patchValue(temp);
    }


    private createForm() {
        this.frmRequest = this.formBuilder.group({
            showInactive: [false],
        });
    }

    private getSubjects() {
        this.loading = true;
        this.spinner.show();
        this.subjectSetupService.get({ showInactive: this.frmRequest.value.showInactive }).subscribe((result) => {
            this.data = result.sort((a, b) => {
                const aOrder = a.displayOrder || 9999;
                const bOrder = b.displayOrder || 9999;
                return aOrder - bOrder;
            });
            this.data.forEach((subject:any)=>{
                this.selectedSubjects.add(subject.defaultSchoolSubjectSetupId)
            })
            this.loading = false;
            this.spinner.hide();
        }, (error) => {
            this.loading = false;
            this.spinner.hide();
            this.data = [];
        });
    }

    editSubjectSetup(subjectSetup) {
        const initialState = {
            subjectSetup: { ...subjectSetup },
            nextDisplayOrder: subjectSetup.displayOrder,
            isEditMode: true
        };
        this.subjectSetupModalRef = this.modalService.show(AddEditSubjectSetupComponent, { initialState });
        this.subjectSetupModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getSubjects();
            }
        });
        
    }

    addSubjectSetup() {
        const biggestNumber = this.data && this.data.length > 0 ? this.data[this.data.length - 1].displayOrder + 1 : 1;
        const initialState = {
            nextDisplayOrder: biggestNumber,
            isEditMode: false
        };
        this.subjectSetupModalRef = this.modalService.show(AddEditSubjectSetupComponent, { initialState });
        this.subjectSetupModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getSubjects();
            }
        });
    }

    statusChanged() {
        this.getSubjects();
    }

    subjectSetupDrop(event: CdkDragDrop<string[]>) {
        const params = {
            fromOrder: event.previousIndex + 1,
            toOrder: event.currentIndex + 1
        };
        this.subjectSetupService.changeSubjectOrder(params).subscribe((res) => {
            console.log(res);
        });
        moveItemInArray(this.data, event.previousIndex, event.currentIndex);
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }

    openQuickFix()
    {
        const initialState = {
            selectedSubjects:this.selectedSubjects
        };
        this.quickSetupModalRef = this.modalService.show(SubjectQuickSetupComponent, { initialState,class: "modal-lg" });
        this.subjectSetupModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getSubjects();
            }
        });
    }
}
