import { Component, OnInit, Input } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { AssignmentStudentMapping, FileDocument } from 'models';
import { ThemeHelpersService, UploadService } from "projects/common/src/lib";
import { PreviewTemplateComponent } from "../../preview-template/preview-template.component";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";


@Component({
  selector: 'app-student-work-assignment-answer',
  templateUrl: './student-work-assignment-answer.component.html',
  styleUrls: ['./student-work-assignment-answer.component.scss']
})
export class StudentWorkAssignmentAnswerComponent implements OnInit {
  previewModalRef: BsModalRef;
  @Input()
  selectedStudent: AssignmentStudentMapping;

  @Input()
  isEdit: boolean;

  uploadedFiles: FileDocument[];
  loading: boolean;
  total: number;

  studentAnswerForm: FormGroup;
  constructor(private formBuilder: FormBuilder,
    private uploadService: UploadService,
    private modalService: BsModalService,
    private themeHelper: ThemeHelpersService
  ) {
    this.themeHelper.listen().subscribe(data => {
      if (data[0] === 'select:studentwork') {
        this.getAllDocumentsByStudentProfile();
        this.createForm();
        this.setFormData();
      }
    });
  }

  ngOnInit(): void {
    console.log("student answer", this.selectedStudent);
    this.getAllDocumentsByStudentProfile();
    this.createForm();
    this.setFormData();
  }

  private createForm() {
    this.studentAnswerForm = this.formBuilder.group({
      studentAnswer: [{ value: '', disabled: this.isEdit ? false : true }],
    });
  }

  private setFormData() {

    if (this.selectedStudent && this.selectedStudent.studentAnswer) {
      this.studentAnswerForm.patchValue({
        studentAnswer: this.selectedStudent.studentAnswer
      });
    }
  }

  getAllDocumentsByStudentProfile() {
    this.total = 0;
    this.loading = true;
    this.uploadedFiles = [];
    const params = {
      module: 'Assignments',
      folderName: this.selectedStudent.assignment.classroomId + "/" + this.selectedStudent.assignment.subjectId + "/"
        + this.selectedStudent.assignment.assignmentId + "/" + this.selectedStudent.studentProfile.studentProfileId,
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
    let initialState;
    if (file !== undefined && file !== null) {
      initialState = {
        fileData: { file },
      };
    }
    this.previewModalRef = this.modalService.show(PreviewTemplateComponent, { initialState, class: "modal-lg" });
  }
}
