import { Component, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { MappedUnMappedResponse, EmployeeMapping, StudentMapping, ClassroomMapping } from 'models';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { AttendanceService } from '@attendance-core';
import { MessageService } from 'projects/common/src/public-api';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-student-popup',
  templateUrl: './student-popup.component.html',
  styleUrls: ['./student-popup.component.scss']
})
export class StudentPopupComponent implements OnInit {

  onClose: Subject<any> = new Subject();
  editableStudents: StudentMapping[] = [];
  classroom: ClassroomMapping;
  error: string;
  isAllSelected: boolean = false;
  totalStudent: number = 0;
  selectedCount: number = 0;

  constructor(
    private bsModalRef: BsModalRef,
    private attendanceService: AttendanceService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private toastr: ToastrService) { }

  ngOnInit(): void {
    this.getStudentMapping();
  }

  close() {
    this.bsModalRef.hide();
  }

  saveClose() {
    this.onClose.next(this.selectedCount);
    this.bsModalRef.hide();
  }

  save() {
    const students = this.editableStudents.filter(emp => emp.selected);
    const selectedStudentIds = students.map(emp => emp.studentProfileId);
    this.spinner.show();
    this.attendanceService.mapStudentsToShift(this.classroom?.shiftId, this.classroom?.classroomId, selectedStudentIds).subscribe((studentResponse: MappedUnMappedResponse<StudentMapping>) => {
      this.spinner.hide();
      this.toastr.success('Request has been submitted successfully.','Success');
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
      });
  }

  isAllSelectedChanged() {
    if (this.isAllSelected) {
      this.editableStudents.map(t => {
        t.selected = true;
        return t;
      });
    } else {
      this.editableStudents.map(t => {
        t.selected = false;
        return t;
      });
    }
    this.countSelectedStudent();
  }

  selectionChanged() {
    this.countSelectedStudent();
  }

  private countSelectedStudent() {
    this.selectedCount = this.editableStudents.filter(t => t.selected).length;
    this.checkIsAllSelected();
  }

  private checkIsAllSelected() {
    if (this.selectedCount === this.totalStudent) {
      this.isAllSelected = true;
    } else {
      this.isAllSelected = false;
    }
  }

  private getStudentMapping() {
    this.spinner.show();
    this.attendanceService.getStudentsMappedToShift(this.classroom?.shiftId, this.classroom?.classroomId).subscribe((studentResponse: MappedUnMappedResponse<StudentMapping>) => {
      this.spinner.hide();
      this.handleStudent(studentResponse);
    },
      error => {
        this.error = error?.error?.message;
        this.spinner.hide();
        this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
      });
  }

  private handleStudent(studentResponse: MappedUnMappedResponse<StudentMapping>) {
    this.editableStudents = [];
    this.selectedCount = 0;
    this.totalStudent = 0;
    if (Array.isArray(studentResponse.Mapped)) {
      for (const student of studentResponse.Mapped) {
        student.selected = true;
        this.editableStudents.push(student);
        this.selectedCount++;
        this.totalStudent++;
      }
    }
    if (Array.isArray(studentResponse.UnMapped)) {
      for (const student of studentResponse.UnMapped) {
        student.selected = false;
        this.editableStudents.push(student);
        this.totalStudent++;
      }
    }
    this.checkIsAllSelected();
  }

}
