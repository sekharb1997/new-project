import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup, FormBuilder, FormControl } from '@angular/forms';
import { AssignmentStudentMapping, FileDocument } from 'models';
import { UploadService } from "projects/common/src/lib";
import { NgxSpinnerService } from 'ngx-spinner';
import { AssignmentService } from "projects/lms/src/app/core/service/assignment.service";
import { MessageService, ThemeHelpersService } from 'projects/common/src/public-api';
import { PreviewTemplateComponent } from "../../assignment/preview-template/preview-template.component";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { ToastrService } from 'ngx-toastr';


@Component({
  selector: 'app-student-assignment-answer',
  templateUrl: './student-assignment-answer.component.html',
  styleUrls: ['./student-assignment-answer.component.scss']
})
export class StudentAssignmentAnswerComponent implements OnInit {
  previewModalRef: BsModalRef;
  @Input()
  selectedAssignment: AssignmentStudentMapping;
  @Output()
  feedBack: EventEmitter<any> = new EventEmitter();

  isEdit: boolean;

  uploadedFiles: FileDocument[];
  loading: boolean;
  total: number;
  isFormSubmitted: boolean;
  error: string;
  uploadedFile: File;
  uploaded = false;
  onClose: Subject<boolean> = new Subject();
  bsModalRef: BsModalRef
  studentAnswerForm: FormGroup;

  constructor(private formBuilder: FormBuilder,
    private uploadService: UploadService,
    private assignmentService: AssignmentService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private modalService: BsModalService,
    private themeHelper: ThemeHelpersService,
    private toastr: ToastrService) {
    this.themeHelper.listen().subscribe(data => {
      if (data[0] === 'select:assignment') {
        this.selectedAssignment = data[1];
        this.isEdit = (this.selectedAssignment?.status != 'REVIEWED' && this.selectedAssignment?.status != 'SUBMITTED') ? true : false;
        this.getAllDocumentsByStudentProfile();
        this.createForm();
        this.setFormData();
      }
    });
  }

  ngOnInit(): void {
    console.log("student answer", this.selectedAssignment);
    this.isEdit = (this.selectedAssignment?.status != 'REVIEWED' && this.selectedAssignment?.status != 'SUBMITTED') ? true : false;
    this.getAllDocumentsByStudentProfile();
    this.createForm();
    this.setFormData();
  }

  get studentAnswerField() {
    return this.studentAnswerForm.get('studentAnswer') as FormControl;
  }

  ngAfterContentChecked(): void {
    this.isEdit = (this.selectedAssignment?.status != 'REVIEWED' && this.selectedAssignment?.status != 'SUBMITTED') ? true : false;
    this.isEdit ? this.studentAnswerField.enable() : this.studentAnswerField.disable();
  }

  private createForm() {
    this.studentAnswerForm = this.formBuilder.group({
      studentAnswer: [{ value: '', disabled: this.isEdit ? false : true }],
    });
  }

  private setFormData() {

    if (this.selectedAssignment && this.selectedAssignment.studentAnswer) {
      this.studentAnswerForm.patchValue({
        studentAnswer: this.selectedAssignment.studentAnswer
      });
    }
  }

  getAllDocumentsByStudentProfile() {
    this.total = 0;
    this.loading = true;
    this.uploadedFiles = [];
    const params = {
      module: 'Assignments',
      folderName: this.selectedAssignment.assignment.classroomId + "/" + this.selectedAssignment.assignment.subjectId + "/"
        + this.selectedAssignment.assignment.assignmentId + "/" + this.selectedAssignment.studentProfile.studentProfileId,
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

  updateStudentAssignment() {
    this.isFormSubmitted = true;
    if (this.studentAnswerForm.invalid) {
      return;
    }
    const formValue = this.studentAnswerForm.value;
    this.selectedAssignment.studentAnswer = formValue.studentAnswer;
    this.selectedAssignment.status = "INPROGRESS"
    this.spinner.show();
    this.assignmentService.updateStudentAssignment(this.selectedAssignment).subscribe((studentResponse: AssignmentStudentMapping) => {
      this.toastr.success('Request has been submitted successfully.','Success');
      this.spinner.hide();
      this.feedBack.emit({ updateStudentInfo: true });
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  submitStudentAssignment(assignment) {

    this.isFormSubmitted = true;
    if (this.studentAnswerForm.invalid) {
      return;
    }
    const formValue = this.studentAnswerForm.value;
    this.selectedAssignment.studentAnswer = formValue.studentAnswer;
    this.selectedAssignment.status = "SUBMITTED";
    this.spinner.show();
    this.assignmentService.updateStudentAssignment(this.selectedAssignment).subscribe((studentResponse: AssignmentStudentMapping) => {
      this.spinner.hide();
      //model.fire();
      this.messageService.success('Success','Request has been submitted successfully.');
      this.feedBack.emit({ updateStudentInfo: true });
    },
      error => {
        this.spinner.hide();
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }


  handleFileInput(files: FileList) {
    if (files.length > 0) {
      const file = files[0];
      this.uploadedFile = file;
      this.UploadFilesForAssignment(this.selectedAssignment.assignment.assignmentId, this.selectedAssignment.assignment.classroomId, this.selectedAssignment.assignment.subjectId, this.selectedAssignment.studentProfile.studentProfileId);
    }
  }

  UploadFilesForAssignment(assignmentId: string, classroomId: number, subjectId: number, studentProfileId: string) {
    this.spinner.show();
    this.error = '';
    if (this.uploadedFile && assignmentId && classroomId && subjectId) {
      let fileName = classroomId + "/" + subjectId + "/" + assignmentId + "/" + studentProfileId + "/" + this.uploadedFile.name.split('.')[0];
      this.uploadService.uploadDocument('Assignments', fileName, null, this.uploadedFile).subscribe(() => {
        this.spinner.hide();
        this.getAllDocumentsByStudentProfile();
      }, (error) => {
        this.error = "Error occurred while uploading document."
      })
    }
  }
  deleteFile(file: FileDocument) {
    console.log("file name", file.name);

    const data = {
      classroomId: this.selectedAssignment.assignment.classroomId,
      subjectId: this.selectedAssignment.assignment.subjectId,
      assignmentId: this.selectedAssignment.assignment.assignmentId,
      fileName: file.name,
      studentProfileId: this.selectedAssignment.studentProfile.studentProfileId
    }
    this.assignmentService.deleteFileStudent(data).subscribe(res => {
      this.getAllDocumentsByStudentProfile();
    });
  }

  saveClose() {
    this.onClose.next(true);
    this.close();
  }

  close() {
    this.bsModalRef.hide();
  }


}
