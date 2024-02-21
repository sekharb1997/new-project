import { Component, OnInit, Output, EventEmitter, ViewChild, TemplateRef } from '@angular/core';
import { Subject, Observable, concat, of } from 'rxjs';
import { distinctUntilChanged, tap, switchMap, catchError, debounceTime, filter, map } from 'rxjs/operators';
import { EmployeeBasicInfo } from "models";
import * as moment from 'moment';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DefaultDateOption } from 'projects/common/src/lib';
import { ProtrackService } from '../../core/service/protrack.service';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { ProgressPathService } from '../../core/service/progress-path.service';
import { CommonConstant } from '../../core';
import { EmployeeService } from "@hr-core";

@Component({
    selector: 'progress-path-scrum-search-box',
    templateUrl: './search-box.component.html',
    styleUrls: ['search-box.component.scss']
})

export class ScrumSearchBoxComponent implements OnInit {
    @ViewChild('filterModal') filterModal: TemplateRef<any>;

    @Output()
    onClick: EventEmitter<EmployeeBasicInfo> = new EventEmitter();
    @Output()
    search: EventEmitter<EmployeeBasicInfo> = new EventEmitter();
    @Output()
    searchString = new EventEmitter<string>();
    isFormSubmitted: boolean;
    searchStr: any;
    department: any;
    employees:any = [];
    employeeLoading: boolean;
    employeeInput$ = new Subject<string>();
    modalRef: BsModalRef;
    filterForm: FormGroup;
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };

    constructor(
        private protrackService: ProtrackService,
        private progressService: ProgressPathService,
        private modalService: BsModalService,
        private employeeService : EmployeeService,
        private formBuilder: FormBuilder) {
    }

    ngOnInit() {
        this.allEmployees()
        // this.getSearch();
        this.progressService.getEmployeeInfo(window.sessionStorage.getItem(CommonConstant.employeeId)).subscribe(res => {
            if (res) {
                this.department = res['department'];
            }
        })
        this.filterForm = this.formBuilder.group({
            title: [null],
            assignedTo: [null],
            dueDate: [null],
            taskId: [null]
        });
    }

    getSearch(event) {
        if (event.keyCode === 13) {
            if (this.searchStr && this.department) {
                this.protrackService.search(this.searchStr, this.department).subscribe((result) => {
                    this.searchString.emit(result);
                }, err => {
                    this.searchString.emit(null);
                });
            } else {
                this.searchString.emit(null);
            }
        }
    }

    searchEmployee(search) {
        this.searchString.emit(search);
    }

    openSearch() {
        const initialState = {};
        this.filterForm.reset();
        this.modalRef = this.modalService.show(this.filterModal, { initialState, class: "modal-lg" });
    }

    resetFilter() {
        this.modalRef.hide();
    }

    allEmployees()
    {
        this.employeeService.getAllEmployees().subscribe((response) => {

            this.employees = response;
        })
    }

    searchData() {
        this.searchStr = '';
        if (this.filterForm.value['dueDate']) {
            this.filterForm.get('dueDate').setValue(moment(this.filterForm.value['dueDate']).format('YYYY-MM-DD'));
        }
        this.search.emit(this.filterForm.value);
        this.modalRef.hide();
    }
}
