import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LookupCategory } from 'models';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { DateUtility, LookupService } from "projects/common/src/public-api";
import { Subject } from 'rxjs';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { EnquiryNotesService } from '@admission-core';

@Component({
    templateUrl: './add-edit.component.html',
    styleUrls: ['add-edit.component.scss']
})
export class AddEditNoteComponent implements OnInit {
    noteForm: FormGroup;
    isFormSubmitted: boolean;
    notesData: any;
    onClose: Subject<boolean> = new Subject();
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'YYYY-MM-DD',
        showWeekNumbers: false,
        adaptivePosition: true
    };
    isEdit: boolean;
    error: string;
    enquiryStatuses: any[] = [];
    lookupCategory: any = LookupCategory;
    showAdmittedSection = false;
    classroomId: number;
    isAdmittedSection = false;

    constructor(
        private formBuilder: FormBuilder,
        private bsModalRef: BsModalRef,
        private lookupService: LookupService,
        private enquiryNotesService: EnquiryNotesService,
        private toastr: ToastrService) {
    }

    ngOnInit() {
        this.isEdit = this.notesData.noteId ? true : false;
        this.createForm();
        this.getLookUpData();
        if (this.isEdit) {
            this.setFormData();
        }
    }

    enquiryStatusChange = () => {
        const formValue = this.noteForm.value;
        if (formValue.enquiryStatus === 'Admitted') {
            this.showAdmittedSection = true;
        } else {
            this.showAdmittedSection = false;
        }
    }

    private createForm() {
        this.noteForm = this.formBuilder.group({
            enquiryStatus: [this.notesData['enquiryStatus'] ? this.notesData['enquiryStatus'] : null, Validators.required],
            description: ['', Validators.required],
            nextFollowUpDate: [new Date(), Validators.required],
            noteId: [null],
            enquiryId: [this.notesData['enquiryId'], Validators.required]
        });
        this.enquiryStatusChange();
    }

    private setFormData() {
        const listData: any = { ...this.notesData };
        if (listData.nextFollowUpDate) {
            listData.nextFollowUpDate = DateUtility.stringToDate(listData.nextFollowUpDate);
        }
        this.noteForm.patchValue(listData);
    }

    classroomChangeEvent(event) {
        if (this.noteForm.value['enquiryStatus'] && this.noteForm.value['enquiryStatus'] == 'Admitted') {
            if (this.classroomId == null) {
                this.isAdmittedSection = true;
            } else {
                this.isAdmittedSection = false;
            }
        } else {
            this.isAdmittedSection = false;
        }
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    save() {
        this.isFormSubmitted = true;
        if (this.noteForm.value['enquiryStatus'] && this.noteForm.value['enquiryStatus'] == 'Admitted') {
            if (this.classroomId == null) {
                this.isAdmittedSection = true;
            } else {
                this.isAdmittedSection = false;
            }
        } else {
            this.isAdmittedSection = false;
        }
        if (this.noteForm.invalid) {
            return;
        }
        const formValue = this.noteForm.value;
        const notesData: any = Object.assign(formValue, {
            nextFollowUpDate: moment(formValue.nextFollowUpDate).format('YYYY-MM-DD'),
        });
        this.classroomId && (notesData.classroomId = this.classroomId);
        const notesCall = this.isEdit
        ? this.enquiryNotesService.updateNote(notesData)
        : this.enquiryNotesService.addNote(notesData);
        notesCall.subscribe(
            () => {
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                if (error.status === 400) {
                    this.error = error['error'].message;
                } else if (error.status === 406) {
                    this.error = error['error'].message;
                }
            }
        );
    }

    getLookUpData() {
        this.lookupService.lookup(LookupCategory.ENQUIRY_STATUS).subscribe((x) => {
            this.enquiryStatuses = x;
        });
    }
}
