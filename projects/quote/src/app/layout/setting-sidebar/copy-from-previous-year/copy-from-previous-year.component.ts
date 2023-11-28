import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ProfileType } from "../../../../../../model/enum/ProfileType";
import { FormControl, FormGroup } from "@angular/forms";
import { RoleService } from 'projects/common/src/public-api';
import { QuoteService } from '../../../core';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'copy-from-previous-year',
    templateUrl: './copy-from-previous-year.component.html',
    styleUrls: ['./copy-from-previous-year.component.scss']
})
export class CopyFromPreviousYearComponent implements OnInit {

    academicYearData = [];

    group = new FormGroup({
        academicYear: new FormControl(),
    });

    @Output()
    reportClick: EventEmitter<Record<string, any>> = new EventEmitter();

    constructor(
        private spinner: NgxSpinnerService,
        private quoteService: QuoteService,
        private roleService: RoleService,
        private toastr: ToastrService) { }

    ngOnInit(): void {
        this.getAcademicYear();
    }

    private getAcademicYear() {
        this.quoteService.getAcademicYear().subscribe((result) => {
            this.academicYearData = result.filter(e => e.recordStatus.toUpperCase() === "PREVIOUS");
        }, () => {

        });
    }

    public submit() {
        if (this.group.invalid || !this.group.value.academicYear) {
            this.toastr.warning('Please Select Academic Year', 'Error');
            return;
        }
        this.spinner.show();
        this.quoteService.copyFromPrevYear(this.group.value.academicYear).subscribe((result) => {
            this.spinner.hide();
            this.toastr.success('Successfully Copied from Previous Academic Year', 'Success');
        }, (err) => {
            this.toastr.error(err?.error?.message, 'Error');
            this.spinner.hide();
        });
    }
}
