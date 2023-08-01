import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { AssignmentStudentMapping, FileDocument } from 'models';
import { RoleService, ThemeHelpersService } from 'projects/common/src/lib';
import { UploadService } from "projects/common/src/lib";
import { AssignmentService } from "projects/lms/src/app/core/service/assignment.service";
import {PreviewTemplateComponent} from "../../assignment/preview-template/preview-template.component";
import {BsModalRef, BsModalService} from "ngx-bootstrap/modal";


@Component({
  selector: 'app-student-assignment-details',
  templateUrl: './student-assignment-details.component.html',
  styleUrls: ['./student-assignment-details.component.scss']
})
export class StudentAssignmentDetailsComponent implements OnInit {
    previewModalRef: BsModalRef;
  @Input()
  selectedAssignment: AssignmentStudentMapping;

  uploadedFiles: FileDocument[];
  loading: boolean;
  total: number;

  constructor(
    private roleService: RoleService,
    private uploadService: UploadService,
    private assignmentService: AssignmentService,
    private modalService: BsModalService,
    private themeHelper: ThemeHelpersService
  ) { 
    this.themeHelper.listen().subscribe(data=> {
      if(data[0] === 'select:assignment') {
        this.selectedAssignment = data[1];
        this.getAllDocumentsByAssignment();
      }
    });
  }

  ngOnInit(): void {
    console.log("student work assignment details s", this.selectedAssignment);
    this.getAllDocumentsByAssignment();
  }

  getAllDocumentsByAssignment() {
    this.total = 0;
    this.loading = true;
    this.uploadedFiles = [];
    const params = {
        module: 'Assignments',
        folderName: this.selectedAssignment.assignment.classroomId + "/" + this.selectedAssignment.assignment.subjectId + "/" + this.selectedAssignment.assignment.assignmentId,
    }
    this.uploadService.getAllDocumentsbyFolder(params).subscribe((data) => {
      this.loading = false;
      if(data.status != 406) {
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


  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

}
