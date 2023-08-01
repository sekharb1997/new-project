import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LookupService } from 'projects/common/src/public-api';
import { LookupCategory } from 'models';

@Component({
    selector: 'app-member-filter-box',
    templateUrl: './member-filter-box.component.html',
    styleUrls: ['member-filter-box.component.scss']
})

export class MemberFilterBoxComponent implements OnInit {

    @Input()
    group: FormGroup;

    @Output()
    change: EventEmitter<any> = new EventEmitter();

    @Output()
    download: EventEmitter<void> = new EventEmitter();

    typeData: string[];
    designationData: string[];
    classData: string[];
    degreeData: string[];
    departmentData: string[];

    constructor(private lookupService: LookupService) {
    }

    ngOnInit() {
        this.getTypeData();
        this.getDesignationData();
        this.getClassData();
        this.getDepartmentData();
        this.getDegreeData();
    }

    private getTypeData() {
        this.lookupService.lookup(LookupCategory.MemberType).subscribe(result => {
            this.typeData = result;
        })
    }

    private getDesignationData() {
        this.lookupService.lookup(LookupCategory.Designation).subscribe(result => {
            this.designationData = result;
        })
    }

    private getClassData() {
        this.lookupService.lookup(LookupCategory.Class).subscribe(result => {
            this.classData = result;
        })
    }

    private getDepartmentData() {
        this.lookupService.lookup(LookupCategory.Department).subscribe(result => {
            this.departmentData = result;
        })
    }

    private getDegreeData() {
        this.lookupService.lookup(LookupCategory.Degree).subscribe(result => {
            this.degreeData = result;
        })
    }

    typedChanged() {
        const type = this.group.value.memberType;
        if (type === 'Student') {
            this.group.controls['designation'].setValue('')
        } else {
            this.group.controls['degree'].setValue('')
            this.group.controls['department'].setValue('')
            this.group.controls['class'].setValue('')
        }
        this.group.updateValueAndValidity();
        this.change.emit();
    }
}
