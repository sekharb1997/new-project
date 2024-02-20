import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { DateUtility, DefaultDateOption } from "projects/common/src/public-api";
import { Subject } from 'rxjs';
import { CalendarService } from '../../core';
import { TeacherPopupComponent } from 'projects/attendance/src/app/screens/dashboard/employee-mapping/teacher-popup/teacher-popup.component';
import { MappedUnMappedResponse, EmployeeMapping } from 'models';

@Component({
    templateUrl: './add-edit.component.html',
    styleUrls: ['add-edit.component.scss']
})
export class AddEditCalendarEventComponent implements OnInit {
    @ViewChild('customInput', {static: false}) inputEl: ElementRef;
    @ViewChild('customInput1', {static: false}) inputEl1: ElementRef;
    eventForm: FormGroup;
    isFormSubmitted: boolean;
    eventData: any = {};
    onClose: Subject<boolean> = new Subject();
    bsConfig: Partial<BsDatepickerConfig> = {
        ...DefaultDateOption,
    };
    isEdit: boolean;
    minDate: Date;
    error: string;
    classroomIdList: number[] = [];
    type: any;
    isClassroom = false;
    isStartTime = false;
    isEndTime = false;
    isToDate = false;
    profiles:any = ["Student","Employee"];
    selectTeacherModalRef: BsModalRef;
    employees: EmployeeMapping[] = [];
    employeeResponse: MappedUnMappedResponse<EmployeeMapping>;
    totalEmployees: number = 0;

    constructor(
        private calendarService: CalendarService,
        private formBuilder: FormBuilder,
        private toastr: ToastrService,
        private bsModalRef: BsModalRef,
        private modalService: BsModalService,) {
        this.createForm();
    }

    ngOnInit() {
        this.isEdit = this.eventData?.id ? true : false;
        if (this.isEdit) {
            this.setFormData();
        }
        this.minDate = new Date();
    }

    private createForm() {
        this.eventForm = this.formBuilder.group({
            name: ["", [Validators.required]],
            description: [""],
            fromDate: [new Date(), [Validators.required]],
            toDate: [new Date()],
            startTime: [],
            endTime: [],
            id: [""],
            profileType:["Student",[Validators.required]]
        });
    }

    private setFormData() {
        const eventData: any = { ...this.eventData };
        if (eventData.fromDate) {
            eventData.fromDate = DateUtility.stringToDate(eventData.fromDate);
        }
        if (eventData.toDate) {
            eventData.toDate = DateUtility.stringToDate(eventData.toDate);
        }
        if(eventData.classrooms && eventData.classrooms.length > 0) {
            let classes = [];
            eventData.classrooms.forEach(ele => {
                classes.push(ele.classroomId);
            });
            this.classroomIdList = classes;
        }
        this.eventForm.patchValue(eventData);
    }

    classroomChanged(item: number[]) {
      this.classroomIdList = item;
      this.isClassroom = false;
    }

    requiredStartTime() {
        if(this.type === 'event' && (this.eventForm.value['startTime'] == null || this.eventForm.value['startTime'] == '')) {
            this.isStartTime = true;
        } else {
            this.isStartTime = false;
        }
    }

    requiredEndTime() {
        if(this.type === 'event' && (this.eventForm.value['endTime'] == null || this.eventForm.value['endTime'] == '')) {
            this.isEndTime = true;
        } else {
            this.isEndTime = false;
        }
    }

    requiredToDate() {
        if(this.type === 'holiday' && (this.eventForm.value['toDate'] == null || this.eventForm.value['toDate'] == '')) {
            this.isToDate = true;
        } else {
            this.isToDate = false;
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
        if(this.classroomIdList == null || this.classroomIdList.length == 0) {
            this.isClassroom = true;
        } else {
            this.isClassroom = false;
        }
        if(this.type === 'event' && (this.eventForm.value['startTime'] == null || this.eventForm.value['startTime'] == '')) {
            this.isStartTime = true;
        } else {
            this.isStartTime = false;
        }
        if(this.type === 'event' && (this.eventForm.value['endTime'] == null || this.eventForm.value['endTime'] == '')) {
            this.isEndTime = true;
        } else {
            this.isEndTime = false;
        }
        if(this.type === 'holiday' && (this.eventForm.value['toDate'] == null || this.eventForm.value['toDate'] == '')) {
            this.isToDate = true;
        } else {
            this.isToDate = false;
        }
        if(this.type === 'holiday') {
            if (this.eventForm.value['fromDate'] != null && this.eventForm.value['toDate'] != null) {
                if (this.eventForm.value['fromDate'] > this.eventForm.value['toDate']) {
                    this.toastr.error('Please select from date less than to date');
                    return;
                }
            }
        }
        if (this.eventForm.invalid) {
            return;
        }
        const formValue = this.eventForm.value;
        if(this.classroomIdList && this.classroomIdList.length > 0) {
            formValue['classrooms'] = [];
            this.classroomIdList.forEach(item=> {
                formValue['classrooms'].push({
                    classroomId: item
                })
            })
        }
        if(this.type === 'event') {
            formValue['isHoliday'] = 'N';
            formValue.startTime = `${this.inputEl.nativeElement.value}:00`;
            formValue.endTime = `${this.inputEl1.nativeElement.value}:00`;
        } else {
            formValue['isHoliday'] = 'Y';
        }

        const eventData: any = Object.assign(formValue, {
            fromDate: DateUtility.dateToString(formValue.fromDate),
            toDate: formValue.toDate != null ? DateUtility.dateToString(formValue.toDate) : null
        });
        if(this.type === 'event') {
            eventData.toDate = eventData.fromDate;
        }
        const eventCall = this.isEdit
            ? this.calendarService.updateEvent(eventData)
            : this.calendarService.addEvent(eventData);
        eventCall.subscribe(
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

    selectTeacher() {
        const initialState = {
          teachers: this.employees,
        };
        this.selectTeacherModalRef = this.modalService.show(TeacherPopupComponent, { initialState, class: "modal-xl" });
        this.selectTeacherModalRef.content.onClose.subscribe((employeeResponse: MappedUnMappedResponse<EmployeeMapping>) => {
          this.handleEmplyees(employeeResponse);
        });
      }

      private handleEmplyees(employeeResponse: MappedUnMappedResponse<EmployeeMapping>) {
        this.resetEmployees();
        this.employeeResponse = employeeResponse;
        if (this.employeeResponse) {
          let totalEmployees = 0;
          if (Array.isArray(this.employeeResponse.Mapped)) {
            for (const employee of this.employeeResponse.Mapped) {
              employee.selected = true;
              this.employees.push(employee);
              totalEmployees++;
            }
          }
          if (Array.isArray(this.employeeResponse.UnMapped)) {
            for (const employee of this.employeeResponse.UnMapped) {
              employee.selected = false;
              this.employees.push(employee);
            }
          }
          this.totalEmployees = totalEmployees;
          // if (totalEmployees === this.employees.length) {
          //   this.isAllSelectedTeacher = true;
          // } else {
          //   this.isAllSelectedTeacher = false;
          // }
        } else {
          this.resetEmployees();
        }
      }

      private resetEmployees() {
        this.employeeResponse = {
          Mapped: [],
          UnMapped: []
        };
        this.employees = [];
       
      }
}
