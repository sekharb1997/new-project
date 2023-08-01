import { Component, OnInit, Output, EventEmitter, TemplateRef, ViewChild } from '@angular/core';
import { Subject, Observable, concat, of } from 'rxjs';
import { distinctUntilChanged, tap, switchMap, catchError, debounceTime, filter, map } from 'rxjs/operators';
import { StudentService } from "@student-core";
import { SchoolService, Type } from "@school-core";
import { LookupCategory, Student } from "models";
import { FormBuilder, FormGroup } from '@angular/forms';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';

@Component({
    selector: 'student-document-search-box',
    templateUrl: './search-box.component.html',
    styleUrls: ['search-box.component.scss']
})

export class StudentDocumentSearchBoxComponent implements OnInit {

    @ViewChild('filterModal') filterModal: TemplateRef<any>;

    @Output()
    onClick: EventEmitter<Student> = new EventEmitter();
    @Output()
    searchString = new EventEmitter<string>();
    @Output()
    search: EventEmitter<Student> = new EventEmitter();

    isToggleItems: boolean = false;

    student$: Observable<Student[]>;
    studentLoading: boolean;
    studentInput$ = new Subject<string>();
    modalRef: BsModalRef;
    lookupCategory: any = LookupCategory;
    filterForm: FormGroup;
    classroomIdList: number[] = [];
    isSchool:boolean = false;

    constructor(private studentService: StudentService,
        private schoolService: SchoolService,
        private modalService: BsModalService,
        private formBuilder: FormBuilder) {
    }

    ngOnInit() {
        this.getSearch();
        this.getProfileType();
        this.filterForm = this.formBuilder.group({
            name: [null],
            rollNbr: [null],
            admissionNumber: [null],
            boardingType: [null],
            gender: [null],
            aadharNbr: [null],
            bloodGroup: [null],
            isNewAdmission: [null],
            physicallyChallengedInd: [null],
            includeDroppedStudents: [null],
            classroomIdList: [null]
        });
    }

    toggleSearchItems() {
        this.isToggleItems = !this.isToggleItems;
    }

    private getSearch() {
        this.student$ = concat(
            of([]),
            this.studentInput$.pipe(
                map((event: any) => {
                    this.searchStudent(event.target.value);
                    return event.target.value;
                }),
                filter(res => res.length > 0),
                debounceTime(500),
                distinctUntilChanged(),
                tap(() => this.studentLoading = true),
                switchMap(search =>
                    this.studentService.search(search).pipe(
                        catchError(() => of([])), // empty list on error
                        tap(() => this.studentLoading = false)
                    ))
            )
        );
    }

    searchStudent(search) {
        this.searchString.emit(search);
    }

    itemClicked(event, item: Student) {
        event.preventDefault();
        event.stopPropagation();
        this.onClick.emit(item);
        this.isToggleItems = false;
    }

    openSearch() {
        const initialState = {};
        this.modalRef = this.modalService.show(this.filterModal, { initialState, class: "modal-lg" });
    }

    resetFilter() {
        this.modalRef.hide();
    }

    searchData() {
        this.filterForm.get('classroomIdList').setValue(this.classroomIdList);
        this.search.emit(this.filterForm.value);
        this.modalRef.hide();
        // this.classroomIdList = [];
    }

    classroomChanged(item: number[]) {
        this.classroomIdList = item;
    }

    getProfileType() {
        this.schoolService.getSchoolProfileType().subscribe((response) => {
            this.isSchool = response.type === Type.school ? true : false;
        });
    }
}
