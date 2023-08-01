import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CalendarDateFormatter, CalendarEvent, CalendarMonthViewDay, CalendarView } from 'angular-calendar';
import * as moment from 'moment';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { TabsetConfig } from 'ngx-bootstrap/tabs';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { DefaultDateOption, RoleService } from 'projects/common/src/lib';
import { CalendarService } from '../../core';
import { AddEditWeekOffComponent } from '../add-edit-week-off/add-edit-week-off.component';
import { AddEditCalendarEventComponent } from '../add-edit/add-edit.component';
import { ExamScheduleComponent } from '../exam-schedule/exam-schedule.component';
import { ImportHolidayComponent } from '../import-holiday/import-holiday.component';
import { CustomDateFormatter } from './ custom-date-formatter.provider';
import { EventColor } from 'calendar-utils';
import { addDays, addHours, endOfMonth, startOfDay, subDays } from 'date-fns';
import { Observable } from 'rxjs';
export function getTabsetConfig(): TabsetConfig {
  return Object.assign(new TabsetConfig(), { type: 'pills', isKeysAllowed: true });
}
const colors: Record<string, EventColor> = {
  red: {
    primary: '#ad2121',
    secondary: '#ad2121',
  },
  blue: {
    primary: '#e4ca1e',
    secondary: '#e4ca1e',
  },
  orange: {
    primary: '#FFA500',
    secondary: '#FFA500',
  },
  green: {
    primary: '#FF0000',
    secondary: '#FF0000',
  }
};
@Component({
  selector: 'app-list',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss'],
  providers: [
    { provide: TabsetConfig, useFactory: getTabsetConfig },
    {
      provide: CalendarDateFormatter,
      useClass: CustomDateFormatter,
    }
  ]
})
export class ListComponent implements OnInit {
  bsConfig: Partial<BsDatepickerConfig> = {
    ...DefaultDateOption,
  };
  modalRef: BsModalRef;
  modalRef1: BsModalRef;
  modalRef2: BsModalRef;
  selectedDate = new Date();
  events: any = [];
  exams: any = [];
  holidays: any = [];
  upcomingEvents: any = [];
  indicators: CalendarEvent[] = [];
  events$: Observable<CalendarEvent<any>[]>;
  selectedEvent: any = {};
  sDate: any;

  view: CalendarView = CalendarView.Month;
  viewDate: Date = new Date();
  activeDayIsOpen: boolean = false;
  upcoming: any = 'event';
  isLoadCal = false;
  selectedDays: any = [];
  selectedMonthViewDay: CalendarMonthViewDay;

  constructor(
    private modalService: BsModalService,
    private toastr: ToastrService,
    private roleService: RoleService,
    private calendarService: CalendarService,
    private spinner: NgxSpinnerService,
    private cd: ChangeDetectorRef
  ) {
  }

  ngOnInit() {
    this.selectedDate = new Date();
    let tDate = moment(new Date()).format('YYYY-MM-DD');
    this.sDate = tDate;
    this.getCalendarEvents(tDate);
    this.getCalendarHolidays(tDate);
    this.getCalendarExams(tDate);
    this.getCalendarEventIndicators(new Date());
    this.getUpcomingEvents();
  }

  dayClicked(day: CalendarMonthViewDay): void {
    this.selectedMonthViewDay = day;
    const selectedDateTime = this.selectedMonthViewDay.date.getTime();
    const dateIndex = this.selectedDays.findIndex(
      (selectedDay) => selectedDay.date.getTime() === selectedDateTime
    );
    if (dateIndex > -1) {
      delete this.selectedMonthViewDay.cssClass;
      this.selectedDays.splice(dateIndex, 1);
    } else {
      if (this.selectedDays.length > 0) {
        delete this.selectedDays[0].cssClass;
        this.selectedDays.splice(dateIndex, 1);
      }
      this.selectedDays.push(this.selectedMonthViewDay);
      day.cssClass = 'cal-day-selected';
      this.selectedMonthViewDay = day;
    }
    this.selectedDate = day.date;
    let tDate = moment(day.date).format('YYYY-MM-DD');
    this.sDate = tDate;
    this.getCalendarEvents(tDate);
    this.getCalendarHolidays(tDate);
    this.getCalendarExams(tDate);
    this.getUpcomingEvents();
  }

  next(event) {
    this.isLoadCal = false;
    this.getCalendarEventIndicators(this.viewDate);
  }

  previous(event) {
    this.isLoadCal = false;
    this.getCalendarEventIndicators(this.viewDate);
  }

  getCalendarEventIndicators(date) {
    this.indicators = [];
    const firstDay = moment(new Date(date.getFullYear(), date.getMonth(), 1)).format('YYYY-MM-DD');
    const lastDay = moment(new Date(date.getFullYear(), date.getMonth() + 1, 0)).format('YYYY-MM-DD');
    this.spinner.show();
    this.calendarService.getCalendarEventIndicators(firstDay, lastDay).subscribe(res => {
      this.spinner.hide();
      if (res && res.length > 0) {
        res.forEach(item => {
          let obj = null; let obj1 = null; let obj2 = null; let obj3 = null;
          if (item.isEvent === 'Y') {
            obj3 = {
              start: startOfDay(new Date(item.date)),
              title: 'Event',
              color: { ...colors.blue },
            }
          }
          if (item.isHoliday === 'Y') {
            obj = {
              start: startOfDay(new Date(item.date)),
              title: 'Holiday',
              color: { ...colors.green },
            }
          }
          if (item.isWeekoff === 'Y') {
            obj1 = {
              start: startOfDay(new Date(item.date)),
              title: 'WeekOff',
              color: { ...colors.red },
            }
          }
          if (item.isExam === 'Y') {
            obj2 = {
              start: startOfDay(new Date(item.date)),
              title: 'Exam',
              color: { ...colors.orange },
            }
          }
          if (obj3) {
            this.indicators.push(obj3);
          }
          if (obj) {
            this.indicators.push(obj);
          }
          if (obj2) {
            this.indicators.push(obj2);
          }
          if (obj1) {
            this.indicators.push(obj1);
          }
        });
        this.cd.detectChanges();
        this.isLoadCal = true;
      } else {
        this.isLoadCal = true;
      }
    }, err => {
      this.isLoadCal = true;
      this.spinner.hide();
      if (err.status === 406) {
        this.events = [];
        // this.toastr.error(err['error'].message, 'Error');
      }
    });
  }

  isEmpty(obj) {
    return Object.keys(obj).length === 0;
  }

  getCalendarEvents(date) {
    this.events = [];
    this.spinner.show();
    this.calendarService.getCalendarEvents(date, 'N').subscribe(res => {
      this.spinner.hide();
      if (res) {
        this.events = res;
      } else {
        this.events = [];
      }
    }, err => {
      this.spinner.hide();
      if (err.status === 406) {
        this.events = [];
        // this.toastr.error(err['error'].message, 'Error');
      }
    });
  }

  getCalendarHolidays(date) {
    this.holidays = [];
    this.spinner.show();
    this.calendarService.getCalendarEvents(date, 'Y').subscribe(res => {
      this.spinner.hide();
      if (res) {
        this.holidays = res;
      }
    }, err => {
      this.spinner.hide();
      if (err.status === 406) {
        this.holidays = [];
        // this.toastr.error(err['error'].message, 'Error');
      }
    });
  }

  getCalendarExams(date) {
    this.exams = [];
    this.spinner.show();
    this.calendarService.getExamsByDate(date).subscribe(res => {
      this.spinner.hide();
      if (res) {
        this.exams = res;
      }
    }, err => {
      this.spinner.hide();
      if (err.status === 406) {
        this.exams = [];
        // this.toastr.error(err['error'].message, 'Error');
      }
    });
  }

  getUpcomingEvents() {
    this.upcoming = 'event';
    this.spinner.show();
    this.calendarService.getUpcomingEvents(this.sDate, 'N').subscribe(res => {
      this.spinner.hide();
      if (res) {
        this.upcomingEvents = res;
      }
    }, err => {
      this.spinner.hide();
      if (err.status === 406) {
        this.upcomingEvents = [];
        // this.toastr.error(err['error'].message, 'Error');
      }
    });
  }

  getUpcomingHolidays() {
    this.upcoming = 'holiday';
    this.spinner.show();
    this.calendarService.getUpcomingEvents(this.sDate, 'Y').subscribe(res => {
      this.spinner.hide();
      if (res) {
        this.upcomingEvents = res;
      }
    }, err => {
      this.spinner.hide();
      if (err.status === 406) {
        this.upcomingEvents = [];
        // this.toastr.error(err['error'].message, 'Error');
      }
    });
  }

  getUpcomingExams() {
    this.upcoming = 'exam';
    this.spinner.show();
    this.calendarService.getUpcomingExams(this.sDate).subscribe(res => {
      this.spinner.hide();
      if (res) {
        this.upcomingEvents = res;
      }
    }, err => {
      this.spinner.hide();
      if (err.status === 406) {
        this.upcomingEvents = [];
        // this.toastr.error(err['error'].message, 'Error');
      }
    });
  }

  openExamSchedule(examId: any) {
    let initialState = {
      examId: examId
    };
    this.modalRef1 = this.modalService.show(ExamScheduleComponent, { initialState, class: "modal-lg" });
  }

  addEditEvent(type: any, item: any) {
    let initialState = {
      type: type,
      eventData: item
    };
    this.modalRef = this.modalService.show(AddEditCalendarEventComponent, { initialState, class: "modal-lg" });
    this.modalRef.content.onClose.subscribe((result) => {
      if (result) {
        this.getCalendarEvents(this.sDate);
        this.getUpcomingEvents();
      }
    });
  }

  removeEvent(type: any, item: any) {
    this.spinner.show();
    this.calendarService.remove(item.id).subscribe(res => {
      this.spinner.hide();
      this.toastr.success('Data deleted successfully', 'Success');
      // this.selectedDate = new Date();
      // let tDate = moment(new Date()).format('YYYY-MM-DD');
      // this.sDate = tDate;
      // this.getCalendarEvents(tDate);
      // this.getCalendarHolidays(tDate);
      // this.getCalendarExams(tDate);
      // this.getCalendarEventIndicators(new Date());
      this.getUpcomingEvents();
    }, err => {
      this.spinner.hide();
    });
  }

  addEditWeekOff() {
    let initialState = {
      date: this.sDate
    };
    this.modalRef2 = this.modalService.show(AddEditWeekOffComponent, { initialState, class: "modal-xl" });
    // this.modalRef.content.onClose.subscribe((result) => {
    //   if (result) {
    //     this.getCalendarEvents(this.sDate);
    //     this.getUpcomingEvents();
    //   }
    // });
  }

  import() {
    let initialState = {};
    this.modalRef = this.modalService.show(ImportHolidayComponent, { initialState, class: "modal-md" });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
