import { Component, OnInit, Input } from '@angular/core';
import { AttendanceService } from '@attendance-core';
import { Shift, ClassroomMapping, MappedUnMappedResponse, Course, ClassroomRequest } from 'models';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { TreeviewItem } from 'ngx-treeview';
import { MessageService } from 'projects/common/src/public-api';
import { StudentPopupComponent } from './student-popup/student-popup.component';
import { RoleService } from 'projects/common/src/lib';
import { ToastrService } from 'ngx-toastr';
@Component({
  selector: 'app-student-mapping',
  templateUrl: './student-mapping.component.html',
  styleUrls: ['./student-mapping.component.scss']
})
export class StudentMappingComponent implements OnInit {

  @Input()
  get selectedShift(): Shift { return this._selectedShift; }
  set selectedShift(selectedShift: Shift) {
    this._selectedShift = selectedShift;
    this.getClassroomsMappedToShift();
  }
  private _selectedShift = null;
  classroomResponse: ClassroomMapping[];
  isEditableRowVisible: boolean = false;
  newClassroomId: number;
  isValidNewClassRoom: boolean = true;
  selectStudentModalRef: BsModalRef;
  classroomIdList: any[] = [];

  constructor(
    private attendanceService: AttendanceService,
    private modalService: BsModalService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private roleService: RoleService,
    private toastr: ToastrService) { }

  ngOnInit(): void { }

  private getClassroomsMappedToShift() {
    this.spinner.show();
    this.attendanceService.getClassroomsMappedToShift(this.selectedShift?.shiftId).subscribe((classroomResponse: ClassroomMapping[]) => {
      this.spinner.hide();
      this.handleClassroom(classroomResponse);
    },
      error => {
        this.handleClassroom([]);
        this.spinner.hide();
      });
  }

  private handleClassroom(classroomResponse: ClassroomMapping[]) {
    this.classroomResponse = classroomResponse;
  }

  updateStudentMappingToShift(cr: ClassroomMapping) {
    this.spinner.show();
    if (cr.assignmentType === 'Partial') {
      cr.mappedStudentCount = 0;
    }
    this.attendanceService.updateClassroomsToShift(this.selectedShift?.shiftId, cr).subscribe((classroomResponse: ClassroomMapping) => {
      this.spinner.hide();
      cr = classroomResponse;
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  selectStudent(classroom: ClassroomMapping) {
    const initialState = {
      classroom
    };
    this.selectStudentModalRef = this.modalService.show(StudentPopupComponent, { initialState, class: "modal-xl" });
    this.selectStudentModalRef.content.onClose.subscribe((count: number) => {
      classroom.mappedStudentCount = count;
    });
  }

  deleteAllStudentMapping(classroom: ClassroomMapping) {
    this.spinner.show();
    this.attendanceService.deleteClassroomsToShift(classroom.shiftId, classroom.classroomId).subscribe((classroomResponse: ClassroomMapping) => {
      this.spinner.hide();
      this.toastr.success('Request has been submitted successfully.','Success');
      this.getClassroomsMappedToShift();
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  classroomChanged(item: number) {
    this.newClassroomId = item;
    this.isValidNewClassRoom = true;
  }

  classroomChangedMultiple(item) {
    this.classroomIdList = item;
  }

  addNewClassroom() {
    if (this.classroomResponse && Array.isArray(this.classroomResponse)) {
      for (const cr of this.classroomResponse) {
        if (this.newClassroomId === cr.classroomId) {
          this.isValidNewClassRoom = false;
        }
      }
    }
    const newItem: ClassroomRequest = {
      shiftId: this.selectedShift?.shiftId,
      classroomId: this.newClassroomId,
      mappedStudentCount: 0,
      assignmentType: 'Full'
    };
    const classroomIds: ClassroomRequest[] = [newItem];
    if (this.isValidNewClassRoom) {
      this.mapClassroomToShft(classroomIds);
    }
  }

  addNewClassrooms() {
    if (this.classroomIdList && this.classroomIdList.length) {
      const classrooms: ClassroomRequest[] = [];
      for (const classroom of this.classroomIdList) {
        const newItem: ClassroomRequest = {
          shiftId: this.selectedShift?.shiftId,
          classroomId: classroom,
          mappedStudentCount: 0,
          assignmentType: 'Full'
        };
        classrooms.push(newItem);
      }
      this.mapClassroomToShft(classrooms);
    }
  }

  private mapClassroomToShft(classroomIds: ClassroomRequest[]) {
    this.spinner.show();
    this.hideEditableRow();
    this.attendanceService.mapClassroomsToShift(this.selectedShift?.shiftId, classroomIds).subscribe((classroomResponse: MappedUnMappedResponse<Course>) => {
      this.spinner.hide();
      this.getClassroomsMappedToShift();
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  showEditableRow() {
    this.isValidNewClassRoom = true;
    this.isEditableRowVisible = true;
    this.newClassroomId = null;
    this.classroomIdList = [];
  }

  hideEditableRow() {
    this.isValidNewClassRoom = true;
    this.isEditableRowVisible = false;
  }

  private structureTree(result: any[], displayBy: string, identifyBy: string): TreeviewItem[] {
    return result.map(item => {
      const parent = new TreeviewItem({
        text: item[displayBy],
        value: item[identifyBy],
        children: []
      });
      if (item.classroomsList) {
        parent.children = this.structureTree(item.classroomsList, 'classroomName', 'classroomId');
      }
      return parent;
    })
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
