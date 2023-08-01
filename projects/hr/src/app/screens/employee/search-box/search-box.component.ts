import { Component, OnInit, Output, EventEmitter, ViewChild, TemplateRef } from '@angular/core';
import { Subject, Observable, concat, of } from 'rxjs';
import { distinctUntilChanged, tap, switchMap, catchError, debounceTime, filter, map } from 'rxjs/operators';
import { EmployeeBasicInfo, LookupCategory } from "models";
import { EmployeeService } from '@hr-core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { FormBuilder, FormGroup } from '@angular/forms';
import { LookupService } from 'projects/common/src/lib';

@Component({
    selector: 'employee-search-box',
    templateUrl: './search-box.component.html',
    styleUrls: ['search-box.component.scss']
})

export class EmployeeSearchBoxComponent implements OnInit {
    @ViewChild('filterModal') filterModal: TemplateRef<any>;

    @Output()
    onClick: EventEmitter<EmployeeBasicInfo> = new EventEmitter();
    @Output()
    search: EventEmitter<EmployeeBasicInfo> = new EventEmitter();
    @Output()
    searchString = new EventEmitter<string>();
    isToggleItems: boolean = false;

    employee$: Observable<EmployeeBasicInfo[]>;
    employeeLoading: boolean;
    employeeInput$ = new Subject<string>();
    modalRef: BsModalRef;
    filterForm: FormGroup;
    lookupCategory: any = LookupCategory;
    designationOptions: any[] = []
    departmentOptions: any[] =[];

    constructor(private employeeService: EmployeeService,
        private modalService: BsModalService,
        private lookupService: LookupService,
        private formBuilder: FormBuilder) {
    }

    ngOnInit() {
        this.getDesignationOptions();
        this.getDepartmentOptions();
        this.getSearch();
        this.filterForm = this.formBuilder.group({
            name: [null],
            employeeId: [null],
            departmentList: [null],
            designationList: [null],
            caste: [null],
            gender: [null],
            aadharNbr: [null],
            bloodGroup: [null],
            qualification: [null],
            phonePrimary: [null],
            email: [null],
            isActive: [null]
        });
    }

    toggleSearchItems() {
        this.isToggleItems = !this.isToggleItems;
    }

    private getSearch() {
        this.employee$ = concat(
            of([]),
            this.employeeInput$.pipe(
                map((event: any) => {
                    this.searchEmployee(event.target.value);
                    return event.target.value;
                }),
                filter(res => res.length > 0),
                debounceTime(500),
                distinctUntilChanged(),
                tap(() => this.employeeLoading = true),
                switchMap(search =>
                    this.employeeService.search(search).pipe(
                        catchError(() => of([])), // empty list on error
                        tap(() => this.employeeLoading = false)
                    ))
            )
        );
    }

    itemClicked(event, item: EmployeeBasicInfo) {
        event.preventDefault();
        event.stopPropagation();
        this.onClick.emit(item);
        this.isToggleItems = false;
    }

    searchEmployee(search) {
        this.searchString.emit(search);
    }

    openSearch() {
        const initialState = {};
        this.modalRef = this.modalService.show(this.filterModal, { initialState, class: "modal-lg" });
    }

    resetFilter() {
        this.modalRef.hide();
    }

    searchData() {
        // this.filterForm.get('classroomIdList').setValue(this.classroomIdList);
        this.search.emit(this.filterForm.value);
        this.modalRef.hide();
    }

    private getDesignationOptions() {
        this.lookupService.lookup(LookupCategory.Designation).subscribe((x) => {
            this.designationOptions = x;
        });
    }

    private getDepartmentOptions() {
        this.lookupService.lookup(LookupCategory.Department).subscribe((x) => {
            this.departmentOptions = x;
        });
    }
}
