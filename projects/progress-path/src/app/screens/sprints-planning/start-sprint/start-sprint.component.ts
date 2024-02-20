import { Component, OnInit } from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Observable, Subject } from "rxjs";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { NgxSpinnerService } from 'ngx-spinner';
import { BsDatepickerConfig } from "ngx-bootstrap/datepicker";
import { DateUtility } from "projects/common/src/lib";
import * as moment from 'moment';
import { ProgressPathService } from "../../../core/service/progress-path.service";
import { ToastrService } from "ngx-toastr";
import { AngularEditorConfig } from "@kolkov/angular-editor";
import { CalendarEvent, CalendarMonthViewDay, CalendarView } from "angular-calendar";
import { startOfDay } from "date-fns";

@Component({
    selector: 'app-start-sprint',
    templateUrl: "./start-sprint.component.html",
    styleUrls: ["start-sprint.component.scss"],
})
export class StartSprintComponent implements OnInit {
    sprintData: any;
    department: any;
    onClose: Subject<boolean> = new Subject();
    bsConfig: Partial<BsDatepickerConfig> = {
        containerClass: 'theme-dark-blue',
        dateInputFormat: 'DD-MMM-YYYY',
        rangeInputFormat: 'DD-MMM-YYYY',
        showWeekNumbers: false,
        adaptivePosition: true
    };
    sprintForm: FormGroup;
    isFormSubmitted: boolean;
    error: string;

    selectedDates: any = [];
    indicators: CalendarEvent[] = [];
    events$: Observable<CalendarEvent<any>[]>;
    selectedEvent: any = {};
    sDate: any;

    view: CalendarView = CalendarView.Month;
    viewDate: Date = new Date();
    activeDayIsOpen: boolean = false;
    selectedDays: any = [];
    selectedMonthViewDay: CalendarMonthViewDay;
    isLoadCal = false;

    config: AngularEditorConfig = {
        editable: true,
        spellcheck: true,
        height: '10rem',
        minHeight: '5rem',
        placeholder: 'Enter text here...',
        translate: 'no',
        defaultParagraphSeparator: 'p',
        defaultFontName: 'Arial',
        toolbarHiddenButtons: [
            ['bold', 'insertImage', 'insertVideo']
        ],
        customClasses: [
            {
                name: "titleText",
                class: "titleText",
                tag: "h1",
            }
        ]
    };

    constructor(
        private progressPathService: ProgressPathService,
        private bsModalRef: BsModalRef,
        private formBuilder: FormBuilder,
        private spinner: NgxSpinnerService,
        private toastr: ToastrService
    ) {
        this.createForm();
    }

    ngOnInit() {
        if (this.sprintData) {
            this.setFormData();
        }
    }

    dayClicked(day: CalendarMonthViewDay): void {
        const startDate = moment(this.sprintForm.value['startDate']).format('YYYY-MM-DD');
        const endDate = moment(this.sprintForm.value['endDate']).format('YYYY-MM-DD');
        const sDate = moment(day.date).format('YYYY-MM-DD')
        if (day && sDate >= startDate && sDate <= endDate) {
            this.selectedMonthViewDay = day;
            const selectedDateTime = this.selectedMonthViewDay.date.getTime();
            const dateIndex = this.selectedDays.findIndex(
                (selectedDay) => selectedDay.date.getTime() === selectedDateTime
            );
            if (dateIndex > -1) {
                delete this.selectedMonthViewDay.cssClass;
                this.selectedDays.splice(dateIndex, 1);
            } else {
                //   if (this.selectedDays.length > 0) {
                //     delete this.selectedDays[0].cssClass;
                //     this.selectedDays.splice(dateIndex, 1);
                //   }
                this.selectedDays.push(this.selectedMonthViewDay);
                day.cssClass = 'cal-day-selected';
                this.selectedMonthViewDay = day;
            }
        }
        console.log(this.selectedDays);
    }

    beforeMonthViewRender({ body }: { body: CalendarMonthViewDay[] }): void {
        body.forEach((day) => {
            if (
                this.selectedDays.some(
                    (selectedDay) => selectedDay.date.getTime() === day.date.getTime()
                )
            ) {
                day.cssClass = 'cal-day-selected';
            }
        });
    }

    next(event) {
        this.isLoadCal = false;
    }

    previous(event) {
        this.isLoadCal = false;
    }

    private createForm() {
        this.sprintForm = this.formBuilder.group({
            startDate: [new Date(), [Validators.required]],
            endDate: [new Date(), [Validators.required]],
            goals: ['', [Validators.required]],
        });
    }

    private setFormData() {
        const sprintData: any = { ...this.sprintData };
        const data = {
            startDate: sprintData.sprintStartDate ? DateUtility.stringToDate(sprintData.sprintStartDate) : '',
            endDate: sprintData.sprintEndDate ? DateUtility.stringToDate(sprintData.sprintEndDate) : '',
            goals: sprintData.goals,
        };
        this.sprintForm.patchValue(data);
    }

    close() {
        this.bsModalRef.hide();
    }

    saveClose() {
        this.onClose.next(true);
        this.bsModalRef.hide();
    }

    addHolidays() {
        if (this.selectedDays && this.selectedDays.length > 0) {
            this.selectedDays.forEach(ele => {
                this.selectedDates.push({
                    sprintId: this.sprintData?.sprintId,
                    holidayDate: moment(ele.date).format('YYYY-MM-DD')
                });
            });

            this.progressPathService.addHolidays(this.selectedDates).subscribe(data => {

            }, err => {
                this.error = err.message;
            })
        }
    }

    save() {
        this.addHolidays();
        this.isFormSubmitted = true;
        if (this.sprintForm.invalid) {
            return;
        }
        const formValue = {};
        if (this.sprintForm.value['startDate'] == null) {
            this.toastr.error('Please select start date');
            return;
        }

        if (this.sprintForm.value['endDate'] == null) {
            this.toastr.error('Please select end date');
            return;
        }

        if (this.sprintForm.value['startDate'] != null && this.sprintForm.value['endDate'] != null) {
            if (this.sprintForm.value['startDate'] > this.sprintForm.value['endDate']) {
                this.toastr.error('Start Date should be less than End Date');
                return;
            }
        }
        formValue['sprintId'] = this.sprintData?.sprintId;
        formValue['sprintName'] = this.sprintData?.sprintName;
        formValue['deptName'] = this.department;
        formValue['startDate'] = moment(this.sprintForm.value['startDate']).format('YYYY-MM-DD');
        formValue['endDate'] = moment(this.sprintForm.value['endDate']).format('YYYY-MM-DD');
        formValue['goals'] = this.sprintForm.value['goals'];
        formValue['status'] = this.sprintData?.sprintStatus;

        console.log(formValue);
        this.spinner.show();
        this.progressPathService.startSprint(formValue).subscribe(
            () => {
                this.spinner.hide();
                this.toastr.success('Request has been submitted successfully.','Success');
            },
            (error) => {
                this.spinner.hide();
                if (error.status === 400) {
                    this.error = error['error'].message;
                } else if (error.status === 406) {
                    this.error = error['error'].message;
                } else {
                    this.error = 'Error while starting sprint';
                }
            }
        );
    }
}
