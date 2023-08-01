import { Component, Input, OnInit } from '@angular/core';
import { Assignment, FileDocument } from 'models';
import { ThemeHelpersService, UploadService } from "projects/common/src/lib";
import * as moment from 'moment';
import { PreviewTemplateComponent } from "../../preview-template/preview-template.component";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { AssignmentService } from "../../../../core/service/assignment.service";

@Component({
  selector: 'app-draft-assignment-detail',
  templateUrl: './draft-assignment-detail.component.html',
  styleUrls: ['./draft-assignment-detail.component.scss']
})
export class DraftAssignmentDetailComponent implements OnInit {
  previewModalRef: BsModalRef;
  @Input()
  selectedAssignment: Assignment;
  uploadedFiles: FileDocument[];
  loading: boolean;
  total: number;
  dueDateDisplay: string;

  constructor(
    private uploadService: UploadService,
    private modalService: BsModalService,
    private assignmentService: AssignmentService,
    private themeHelper: ThemeHelpersService
  ) {
    this.themeHelper.listen().subscribe(data => {
      if (data[0] === 'reload:draft:details') {
        this.selectedAssignment = data[1];
        if (this.selectedAssignment && this.selectedAssignment.dueDate) {
          this.dueDateDisplay = moment(this.selectedAssignment.dueDate, 'YYYY-MM-DD').format('DD-MMM-YYYY');
        }
        this.getAllDocumentsByAssignment();
      }
    })
  }

  ngOnInit(): void {
    console.log("selected document", this.selectedAssignment);
    if (this.selectedAssignment && this.selectedAssignment.dueDate) {
      this.dueDateDisplay = moment(this.selectedAssignment.dueDate, 'YYYY-MM-DD').format('DD-MMM-YYYY');
    }
    this.getAllDocumentsByAssignment();
  }

  ngAfterContentChecked(): void {
    this.dueDateDisplay = "";
    if (this.selectedAssignment && this.selectedAssignment.dueDate) {
      this.dueDateDisplay = moment(this.selectedAssignment.dueDate, 'YYYY-MM-DD').format('DD-MMM-YYYY');
    }
  }

  getAllDocumentsByAssignment() {
    this.total = 0;
    this.loading = true;
    this.uploadedFiles = [];
    const params = {
      module: 'Assignments',
      folderName: this.selectedAssignment.classroomId + "/" + this.selectedAssignment.subjectId + "/" + this.selectedAssignment.assignmentId,
      //folderName: "4818/3310/32"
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
      this.uploadedFiles = [];
      this.loading = false;
      this.total = 0;
    });
  }

  viewFile(file: FileDocument) {
    let initialState;
    if (file !== undefined && file !== null) {
      initialState = {
        fileData: { file },
      };
    }
    this.previewModalRef = this.modalService.show(PreviewTemplateComponent, { initialState, class: "modal-lg" });

  }

  deleteFile(modal: any, file: FileDocument) {
    const data = {
      classroomId: this.selectedAssignment.classroomId,
      subjectId: this.selectedAssignment.subjectId,
      assignmentId: this.selectedAssignment.assignmentId,
      fileName: file.name
    }
    this.assignmentService.deleteFileAssignment(data).subscribe(res => {
      this.getAllDocumentsByAssignment();
    });
  }

}
