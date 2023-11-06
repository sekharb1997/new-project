import { Component, OnInit, EventEmitter, ViewChild } from '@angular/core';
import { NgxSpinnerService } from "ngx-spinner";
import { QuoteService,CommonConstant } from "../../../core";
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { AddEditAcademicYearSetupComponent } from '../academic-year-add-edit-popup/academic-year-add-edit-popup.component';
import { FormGroup, FormBuilder } from "@angular/forms";
import { ActivatedRoute } from '@angular/router';
import { RoleService } from 'projects/common/src/lib';
import { AcademicYear, AcademicYearStatus } from 'models';
import { AddEditChangeCurrentYearComponent } from '../change-current-year-popup/change-current-year-add-edit-popup.component';

@Component({
    templateUrl: './list.component.html',
    styleUrls: ['list.component.scss']
})

export class AcademicYearSetupListComponent implements OnInit {

    constructor(private spinner: NgxSpinnerService,
        private quoteService: QuoteService,
        private modalService: BsModalService,
        private formBuilder: FormBuilder,
        private activedRoute: ActivatedRoute,
        private roleService: RoleService) {
        //this.createForm();
    }
    loading: boolean;
    AcademicYearSetupModalRef: BsModalRef;
    //frmRequest: FormGroup;
    academicYearData:AcademicYear[]= [];

    searchInput: any;
    isSearch = false;
    search: { [key: string]: any } = {
        orderBy: "rollNbr",
        direction: "desc",
        size: CommonConstant.defaultPageSize,
        page: 0
    };
    advanceSearch: { [key: string]: any } = {
        size: CommonConstant.defaultPageSize,
        page: 0
    };
    total: number;
    classroomIdList: number[] = [];
    isDisplaySearch: boolean = false;
    searchString: string;
    columnMetaInfo: any;
    isDropped: boolean = false;
    selectedPageSize = 10;
    pageSizes = [10, 20, 50, 100];
    @ViewChild('aksharTable') table: any;

    ngOnInit() {
        //this.getAllEmployeeData();
        this.getAcademicYear();
        //this.getQueryData();
    }

    private getAcademicYear() {
        this.loading = true;
        this.spinner.show();
        this.quoteService.getAcademicYear().subscribe((result:AcademicYear[]) => {
            //result  = [result];
            this.academicYearData = result;
            console.log(this.academicYearData);
            this.loading = false;
            this.total = result.length;
            this.spinner.hide();
        }, () => {
            this.loading = false;
            this.spinner.hide();
        });
    }

    editAcademicYearSetup(AcademicYearSetup) {
        const initialState = {
            ...AcademicYearSetup,
            isEditMode: true
        };
        this.AcademicYearSetupModalRef = this.modalService.show(AddEditAcademicYearSetupComponent, { initialState });
        this.AcademicYearSetupModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getAcademicYear();
            }
        });
    }

    addAcademicYearSetup() {
        
        const initialState = {
            academicYear: null,
            startDate: new Date(),
            endDate: new Date(),
            recordStatus:null,
            isEditMode: false
        };
        console.log(initialState);
        this.AcademicYearSetupModalRef = this.modalService.show(AddEditAcademicYearSetupComponent, { initialState });
        this.AcademicYearSetupModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getAcademicYear();
            }
        });
    }

    changeCurrentYear() {
        
        const initialState = {
            academicYear: (new Date()).getFullYear(),
            startDate: new Date(),
            endDate: new Date(),
            recordStatus:AcademicYearStatus.FUTURE,
            isEditMode: false
        };
        console.log(initialState);
        this.AcademicYearSetupModalRef = this.modalService.show(AddEditChangeCurrentYearComponent, { initialState });
        this.AcademicYearSetupModalRef.content.onClose.subscribe((result) => {
            if (result) {
                this.getAcademicYear();
            }
        });
    }

    statusChanged() {
        this.getAcademicYear();
    }

    // academicYearSetupDrop(event: CdkDragDrop<string[]>) {
    //     const params = {
    //         fromOrder: event.previousIndex + 1,
    //         toOrder: event.currentIndex + 1
    //     };
    //     // this.quoteService.changeAcademicYearOrder(params).subscribe((res) => {
    //     //     console.log(res);
    //     // });
    //     moveItemInArray(this.data, event.previousIndex, event.currentIndex);
    // }

    getRowClass = (row) => {
        return {
            'row-color1': row.recordStatus == "DROPPED"
        };
    }

    securityRights(group: string) {
        return true;
        //return this.roleService.securityRights(group);
    }
}
