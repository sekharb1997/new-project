import { Component, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { EmployeeMapping, MappedUnMappedResponse } from 'models';
import { NgxSpinnerService } from 'ngx-spinner';
import { AttendanceService } from '@attendance-core';
// import { MessageService } from 'projects/common/src/public-api';
import { MessageService } from "../../../../../../../message-center/src/app/core/service/message.service";
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-teacher-popup',
  templateUrl: './teacher-popup.component.html',
  styleUrls: ['./teacher-popup.component.scss']
})
export class TeacherPopupComponent implements OnInit {

  onClose: Subject<MappedUnMappedResponse<EmployeeMapping>> = new Subject();
  teachers: EmployeeMapping[] = [];
  editableTeachers: EmployeeMapping[] = [];
  tempTeachers: EmployeeMapping[] = [];
  shiftId: number;
  error: string;
  employeeResponse: MappedUnMappedResponse<EmployeeMapping>;
  isAllSelected: boolean = false;
  totalTeacher: number = 0;
  selectedCount: number = 0;
  empdepartments: any = [];
  empdepartment: any;

  constructor(
    private bsModalRef: BsModalRef,
    private attendanceService: AttendanceService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private messageCenterService: MessageService) { }

  ngOnInit(): void {
    this.getDepartments();
    this.editableTeachers = JSON.parse(JSON.stringify(this.teachers));
    this.tempTeachers = [...this.editableTeachers];
    this.totalTeacher = this.teachers.length;
    this.countSelectedTeacher();
  }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    this.onClose.next(this.employeeResponse);
    this.bsModalRef.hide();
  }

  save() {
    const employees = this.editableTeachers.filter(emp => emp.selected);
    const selectedTeacherIds = employees.map(emp => emp.employeeProfileId);
    if (selectedTeacherIds?.length == 0) {
      this.toastr.error('Select atlease one employee');
      return;
    }
    this.spinner.show();
    this.attendanceService.mapEmployeesToShift(this.shiftId, selectedTeacherIds).subscribe((employeeResponse: MappedUnMappedResponse<EmployeeMapping>) => {
      this.spinner.hide();
      this.employeeResponse = employeeResponse;
      this.toastr.success('Request has been submitted successfully.','Success');
    },
      error => {
        this.spinner.hide();
        this.toastr.error(error?.error?.status, error?.error?.message);
      });
  }

  getDepartments() {
    this.spinner.show();
    this.messageCenterService.getDepartments().subscribe((departments: string[]) => {
      this.spinner.hide();
      this.empdepartments = departments;
      this.empdepartment = departments;
      // this.selectAllForDropdownItems(this.empdepartment);
    },
      error => {
        this.empdepartments = [];
        this.spinner.hide();
      });
  }

  selectAllForDropdownItems(items: any[]) {
    let allSelect = items => {
      items.forEach(element => {
        element['selectedAllGroup'] = 'selectedAllGroup';
      });
    };

    allSelect(items);
  }


  onEmpDepartmentChanged(event) {
    const filteredEmployee = this.tempTeachers.filter((employee) => {
      if (event.indexOf(employee.department) !== -1) return employee;
    });
    this.editableTeachers = filteredEmployee;
  }

  isAllSelectedChanged() {
    if (this.isAllSelected) {
      this.editableTeachers.map(t => {
        t.selected = true;
        return t;
      });
    } else {
      this.editableTeachers.map(t => {
        t.selected = false;
        return t;
      });
    }
    this.countSelectedTeacher();
  }

  selectionChanged() {
    this.countSelectedTeacher();
  }

  private countSelectedTeacher() {
    this.selectedCount = this.editableTeachers.filter(t => t.selected).length;
    this.checkIsAllSelected();
  }

  private checkIsAllSelected() {
    if (this.selectedCount === this.totalTeacher) {
      this.isAllSelected = true;
    } else {
      this.isAllSelected = false;
    }
  }

}
