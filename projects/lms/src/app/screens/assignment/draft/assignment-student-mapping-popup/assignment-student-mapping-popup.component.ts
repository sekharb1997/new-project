import { Component, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { MappedUnMappedResponse, AssignmentStudentProfile, AssignmentClassRoom } from 'models';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { AssignmentService } from "projects/lms/src/app/core/service/assignment.service";
import { MessageService } from 'projects/common/src/public-api';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-assignment-student-mapping-popup',
  templateUrl: './assignment-student-mapping-popup.component.html',
  styleUrls: ['./assignment-student-mapping-popup.component.scss']
})
export class AssignmentStudentMappingPopupComponent implements OnInit {

  onClose: Subject<any> = new Subject();
  editableStudents: AssignmentStudentProfile[] = [];
  publishedStudents: AssignmentStudentProfile[] = [];
  classroom: AssignmentClassRoom;
  error: string;
  isAllSelected: boolean = false;
  totalStudent: number = 0;
  selectedCount: number = 0;
  assignmentData: any = {};
  isUnPublish: boolean;

  constructor(
    private bsModalRef: BsModalRef,
    private assignmentService: AssignmentService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private toastr: ToastrService) { }

  ngOnInit(): void {
    console.log("assignmentData", this.assignmentData, this.isUnPublish)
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
    if (!this.isUnPublish && selectedStudentIds.length == 0) {
      return;
    }

    


    this.spinner.show();
    this.assignmentService.mapStudentsToAssignment(this.assignmentData.assignmentId, this.assignmentData.classroomId, selectedStudentIds).subscribe((studentResponse: MappedUnMappedResponse<AssignmentStudentProfile>) => {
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
    let data = {
      classroomId: this.assignmentData.classroomId,
      assignmentId: this.assignmentData.assignmentId
    };
    this.assignmentService.getStudentsMapping(data).subscribe((studentResponse: MappedUnMappedResponse<AssignmentStudentProfile>) => {
      this.spinner.hide();
      this.handleStudent(studentResponse);
    },
      error => {
        this.error = error?.error?.message;
        this.spinner.hide();
        this.messageService.error(error?.error?.status,error?.error?.message, 'Error');
      });
  }

  private handleStudent(studentResponse: MappedUnMappedResponse<AssignmentStudentProfile>) {
    this.editableStudents = [];
    this.publishedStudents = [];
    this.selectedCount = 0;
    this.totalStudent = 0;
    if (Array.isArray(studentResponse.Mapped)) {
      for (const student of studentResponse.Mapped) {
         student.selected = true;
         this.editableStudents.push(student);
         this.publishedStudents.push(student);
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
