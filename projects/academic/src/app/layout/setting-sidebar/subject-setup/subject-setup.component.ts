import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { OptionSubject } from '@academic-core';
import { SchoolSubject } from 'models';

@Component({
    selector: 'subject-setup-setting-filter',
    templateUrl: "./subject-setup.component.html",
    styleUrls: ["subject-setup.component.scss"],
})
export class SubjectSetupFilterComponent implements OnInit {

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    data: SchoolSubject[] = [];
    loading: boolean;
    options: string[] = OptionSubject;
    frmRequest: FormGroup;

    constructor(private formBuilder: FormBuilder) {
        this.createForm();
    }



    ngOnInit() {
        this.createForm();
        //this.getSubjects();
    }

    private createForm() {
        this.frmRequest = this.formBuilder.group({
            isActive: ['Y'],
        });
    }

    generateReport() {
        if (this.frmRequest.invalid) {
            return;
        }
        const formValue = this.frmRequest.value;
        this.reportClick.emit({
            isActive: formValue.isActive
        });
    }

    statusChanged() {
        //this.getSubjects();
    }
}
