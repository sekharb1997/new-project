import { Component, OnInit, Input } from '@angular/core';
import { Shift, MappedUnMappedResponse, EmployeeMapping } from 'models';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { TeacherPopupComponent } from './teacher-popup/teacher-popup.component';
import { NgxSpinnerService } from 'ngx-spinner';
import { AttendanceService } from '@attendance-core';
import { MessageService } from 'projects/common/src/public-api';
import { RoleService, ThemeHelpersService } from 'projects/common/src/lib';
import { ToastrService } from 'ngx-toastr';
@Component({
  selector: 'app-employee-mapping',
  templateUrl: './employee-mapping.component.html',
  styleUrls: ['./employee-mapping.component.scss']
})
export class EmployeeMappingComponent implements OnInit {

  @Input()
  get selectedShift(): Shift { return this._selectedShift; }
  set selectedShift(selectedShift: Shift) {
    this._selectedShift = selectedShift;
    this.getEmployeesMappedToShift();
  }
  private _selectedShift = null;
  isAllSelectedTeacher: boolean;
  totalEmployees: number = 0;
  teacherMappingEditable: boolean = false;
  selectTeacherModalRef: BsModalRef;
  employees: EmployeeMapping[] = [];
  employeeResponse: MappedUnMappedResponse<EmployeeMapping>;

  constructor(
    private attendanceService: AttendanceService,
    private modalService: BsModalService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private roleService: RoleService,
    private themeHelper: ThemeHelpersService,
    private toastr: ToastrService) {
  }

  ngOnInit(): void {
    this.isAllSelectedTeacher = this._selectedShift?.assignmentType == "Partial" ? true : false;
  }

  private getEmployeesMappedToShift() {
    this.spinner.show();
    this.attendanceService.getEmployeesMappedToShift(this.selectedShift?.shiftId).subscribe((employeeResponse: MappedUnMappedResponse<EmployeeMapping>) => {
      this.spinner.hide();
      this.handleEmplyees(employeeResponse);
    },
      error => {
        this.spinner.hide();
        this.resetEmployees();
      });
  }

  onShiftChange() {
    this.themeHelper.updateListener('change:shift');
  }

  updateEmployeeMappingToShift() {
    this.spinner.show();
    this.attendanceService.mapEmployeesToShift(this.selectedShift?.shiftId, []).subscribe((employeeResponse: MappedUnMappedResponse<EmployeeMapping>) => {
      this.spinner.hide();
      this.employeeResponse = employeeResponse;
      // this.onShiftChange();
      this.isAllSelectedTeacher = false;
      // this.handleEmplyees(employeeResponse);
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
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
    this.isAllSelectedTeacher = this._selectedShift?.assignmentType == "Partial" ? true : false;
    this.teacherMappingEditable = false;
  }

  selectTeacher() {
    const initialState = {
      teachers: this.employees,
      shiftId: this.selectedShift?.shiftId
    };
    this.selectTeacherModalRef = this.modalService.show(TeacherPopupComponent, { initialState, class: "modal-xl" });
    this.selectTeacherModalRef.content.onClose.subscribe((employeeResponse: MappedUnMappedResponse<EmployeeMapping>) => {
      this.handleEmplyees(employeeResponse);
      // this.onShiftChange();
      this.isAllSelectedTeacher = true;
    });
  }

  makeEditable() {
    this.teacherMappingEditable = true;
  }

  saveAllEmployeeMapping() {
    if (this.isAllSelectedTeacher) {
      const selectedTeacherIds = this.employees.map(emp => emp.employeeProfileId);
      this.employeeMappingApi(selectedTeacherIds);
    }
  }

  deleteAllEmployeeMapping() {
    this.spinner.show();
    this.attendanceService.deleteEmployeesToShift(this.selectedShift?.shiftId).subscribe((employeeResponse: EmployeeMapping) => {
      this.spinner.hide();
      
      this.totalEmployees = 0;
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  private employeeMappingApi(selectedTeacherIds) {
    this.spinner.show();
    this.attendanceService.mapEmployeesToShift(this.selectedShift?.shiftId, selectedTeacherIds).subscribe((employeeResponse: MappedUnMappedResponse<EmployeeMapping>) => {
      this.spinner.hide();
      this.employeeResponse = employeeResponse;
      this.handleEmplyees(employeeResponse);
      this.toastr.success('Request has been submitted successfully.','Success');
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
