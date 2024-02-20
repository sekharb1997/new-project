import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { Assignment, FileDocument, MappedUnMappedResponse, AssignmentStudentProfile } from 'models';
import { RoleService, ThemeHelpersService } from 'projects/common/src/lib';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AddEditAssignmentComponent } from "../../add-edit-assignment/add-edit-assignment.component";
import { UploadService } from "projects/common/src/lib";
import { AssignmentService } from "projects/lms/src/app/core/service/assignment.service";
import { AssignmentStudentMappingPopupComponent } from "../../draft/assignment-student-mapping-popup/assignment-student-mapping-popup.component";
import { NgxSpinnerService } from "ngx-spinner";
import * as moment from 'moment';
import { PreviewTemplateComponent } from "../../preview-template/preview-template.component";
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';


@Component({
  selector: 'app-student-work-assignment-details',
  templateUrl: './student-work-assignment-details.component.html',
  styleUrls: ['./student-work-assignment-details.component.scss']
})
export class StudentWorkAssignmentDetailsComponent implements OnInit {

  @Input()
  assignment: Assignment;
  @Output()
  feedBack: EventEmitter<any> = new EventEmitter();

  assignmentModalRef: BsModalRef;
  uploadedFiles: FileDocument[];
  loading: boolean;
  total: number;
  dueDateDisplay: string;
  previewModalRef: BsModalRef;
  totalStudents: number = 0;
  mappedStudents: number = 0;
  constructor(
    private modalService: BsModalService,
    private roleService: RoleService,
    private uploadService: UploadService,
    private assignmentService: AssignmentService,
    private spinner: NgxSpinnerService,
    private toastr : ToastrService,
    private themeHelper: ThemeHelpersService
  ) { }

  ngOnInit(): void {
    if (this.assignment && this.assignment.dueDate) {
      this.dueDateDisplay = moment(this.assignment.dueDate, 'YYYY-MM-DD').format('DD-MMM-YYYY');
    }
    console.log("student work assignment details s", this.assignment);
    this.getAllDocumentsByAssignment();
    this.getStudentMapping(this.assignment?.classroomId, this.assignment?.assignmentId);

  }

  ngAfterContentChecked(): void {
    this.dueDateDisplay = "";
    if (this.assignment && this.assignment.dueDate) {
      this.dueDateDisplay = moment(this.assignment.dueDate, 'YYYY-MM-DD').format('DD-MMM-YYYY');
    }
    //  this.getStudentMapping(this.assignment?.classroomId, this.assignment?.assignmentId);
  }

  private getStudentMapping(classroomId, assignmentId) {
    this.mappedStudents = 0;
    this.totalStudents = 0;
    this.spinner.show();
    let data = {
      classroomId: classroomId,
      assignmentId: assignmentId
    };
    this.assignmentService.getStudentsMapping(data).subscribe((studentResponse: MappedUnMappedResponse<AssignmentStudentProfile>) => {
      this.spinner.hide();
      if (Array.isArray(studentResponse.Mapped)) {
        this.mappedStudents = studentResponse.Mapped.length;
        this.totalStudents = this.totalStudents + studentResponse.Mapped.length;
      }

      if (Array.isArray(studentResponse.UnMapped)) {
        this.totalStudents = this.totalStudents + studentResponse.UnMapped.length;
      }

    },
      error => {
        this.spinner.hide();
      });
  }

  editAssignment(assignment) {
    const initialState = {
      assignmentData: { ...assignment },
    };
    this.assignmentModalRef = this.modalService.show(AddEditAssignmentComponent, { initialState, class: "modal-lg" });
    this.assignmentModalRef.content.onClose.subscribe(result => {
      if (result) {
        console.log("result", result)
        this.feedBack.emit({
          assignmentId: assignment.assignmentId,
          classroomId: assignment.classroomId
        });
      }
    });
  }

  unPublishAssignment(assignment) {
    // const data = {
    //   assignmentId: assignment.assignmentId
    // };
    // this.assignmentService.unPublishAssignment(data).subscribe((res) => {
    //   if (assignment.chapterId) {
    //     this.feedBack.emit({updateStudentInfo: false});
    //   }
    //     this.toastr.success('Request has been submitted successfully.','Success');
    // });

    if (!assignment) {
      return;
    }

    let initialState;
    initialState = {
      assignmentData: { ...assignment },
      isUnPublish: true
    };
    this.assignmentModalRef = this.modalService.show(AssignmentStudentMappingPopupComponent, { initialState, class: "modal-lg" });
    this.assignmentModalRef.content.onClose.subscribe((result) => {
      if (result) {
        if (initialState.assignmentData.chapterId) {
          this.assignment = null;
          this.feedBack.emit({
            assignmentId: assignment.assignmentId,
            classroomId: assignment.classroomId
          });
        }
      }
    });
  }

  unPublishAssignmentDetail(assignment) {
    const data = {
      assignmentId: assignment.assignmentId
    };
    this.assignmentService.unPublishAssignment(data).subscribe((res) => {
      if(res) {
        Swal.fire({
          title: `Success`,
          text: "Assignment has been un-published successfully",
          icon: 'success',
          showCancelButton: false,
          confirmButtonColor: '#3085d6',
          confirmButtonText: 'Ok',
          allowOutsideClick: false
        }).then((result) => {
          if (result.isConfirmed) {
            this.themeHelper.updateListener('filter:student:work');
          }
        });
      }
    });
  }

  getAllDocumentsByAssignment() {
    this.total = 0;
    this.loading = true;
    this.uploadedFiles = [];
    const params = {
      module: 'Assignments',
      folderName: this.assignment.classroomId + "/" + this.assignment.subjectId + "/" + this.assignment.assignmentId,
    }
    this.uploadService.getAllDocumentsbyFolder(params).subscribe((data) => {
      this.loading = false;
      if (data.status != 406) {
        this.uploadedFiles = data;
        this.total = data.length;
      } else {
        this.uploadedFiles = [];
        this.total = 0;
      }
      console.log("file documents", data)
    }, err => {
      this.loading = false;
      this.total = 0;
    });
  }

  viewFile(file: FileDocument) {
    console.log("file", file);
    let initialState;
    if (file !== undefined && file !== null) {
      initialState = {
        fileData: { file },
      };
    }
    this.previewModalRef = this.modalService.show(PreviewTemplateComponent, { initialState, class: "modal-lg" });

  }

  deleteFile(file: FileDocument) {
    const data = {
      classroomId: this.assignment.classroomId,
      subjectId: this.assignment.subjectId,
      assignmentId: this.assignment.assignmentId,
      fileName: file.name
    }
    this.assignmentService.deleteFileAssignment(data).subscribe(res => {
      this.getAllDocumentsByAssignment();
    });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }


}
