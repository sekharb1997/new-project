import { ChangeDetectorRef,Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { LookupService, UploadService } from 'projects/common/src/lib';
import Swal from 'sweetalert2';
import { ExaminationService } from '../../../core/service/examination.service';

@Component({
  selector: 'app-students-marks-summary',
  templateUrl: './students-marks-summary.component.html',
  styleUrls: ['./students-marks-summary.component.scss']
})
export class StudentsMarksSummaryComponent implements OnInit {

  studentMarksReport:any[]=[]
  // columnMetaInfo:any;
  total:number;
  getRowClass:any;

  progressForm: FormGroup
  studentReport: any;
  academicYears: any = [];
  exams: any[] = [];
  selectedExam: any;
  reportTemplates: any[] = [];
  url: any;

  columnMetaInfo = [
    { columnName: 'Roll Number', displayName: 'Roll Number', isVisible: true },
    { columnName: 'Admission Number', displayName: 'Admission Number', isVisible: true },
    { columnName: 'Student Name', displayName: 'Student Name', isVisible: true },
    { columnName: 'Subjectwise Marks', displayName: 'Subjectwise Marks', isVisible: true },
    { columnName: 'Teacher Remarks', displayName: 'Teacher Remarks', isVisible: true },
    { columnName: 'Result', displayName: 'Result', isVisible: true },
    ];

  // Your data array
  rows = [
    { name: 'John', age: 28 },
    { name: 'Alice', age: 24 },
    // Add more data...
  ];



  constructor(
    private formBuilder: FormBuilder,
    private examinationService: ExaminationService,
    private spinner: NgxSpinnerService,
    private route: ActivatedRoute,
    public sanitizer: DomSanitizer,
    private modalService: BsModalService,
    private toast: ToastrService,
    private upload: UploadService,
    private cd: ChangeDetectorRef,
    private lookupService: LookupService
  ) { }

  ngOnInit(): void {
    this.getAcademicData();
    this.createForm();
    this.getQueryParams();
    const securityGroups = JSON.parse(sessionStorage.getItem('security'));
    // if (securityGroups) this.securityGroups = securityGroups;
  }

  private createForm() {
    this.progressForm = this.formBuilder.group({
      classroomId: [null, Validators.required],
      academicYear: [null, Validators.required],
      examId: [null, Validators.required],
      exam: [null],
    });
  }

  getStudentMark(){

  }

  download(){

  }

  getQueryParams = () => {
    // get classroomId and examinationId from activated route
    this.studentReport=[];
      this.route.queryParams.subscribe(params => {
        this.progressForm.patchValue({
          academicYear: params.academicYear,
          classroomId: params.classroomId,
         });
        this.classroomChange(params.classroomId, 'getQueryParams', params.examId);
         this.getProgressReport();
         this.examinationService.getStudentMarks(params.examId,params.classroomId).subscribe((res:any)=>{
          this.studentMarksReport=res
          console.log(this.studentMarksReport)
         })
      });
     }
  
  
  /* This function is used to set the classroom value in the form. */
  classroomChange = (id: number, triggerOrigin: string, examId?) => {
    this.progressForm.get('classroomId').setValue(id);
    this.progressForm.get('exam').setValue(null);
    this.exams = [];
    this.spinner.show();
    this.examinationService.getExamByClassroomAcademicYear({ classroomId: id, academicYear: this.progressForm.value.academicYear }).subscribe((exams: any) => {
      this.exams = exams;
      if (examId) {
        this.progressForm.patchValue({ examId: parseInt(examId, 10) });
        this.selectedExam = exams.find(exam => exam.examId === parseInt(examId, 10));
        // this.getReportTemplates();
      } else if (!examId && triggerOrigin && triggerOrigin !== 'getQueryParams') {
        //this.progressForm.get('examId').setValue(null);
      }
      this.spinner.hide();
    }, (err) => {
      this.spinner.hide();
      this.reportTemplates = [];
      this.progressForm.get('examId').setValue(null);
    });
    this.studentReport = undefined;
  }

   /* Used to generate the progress report. */
   getProgressReport = () => {
    const formValue = this.progressForm.value;
    const exaMId = formValue.exam?.examId ?? this.selectedExam?.examId;
    const data = {
      module: 'ProgressReports',
      fileName: `${formValue.classroomId}/${exaMId}/${exaMId}`
    };
    this.spinner.show();
    this.upload.getDocument(data).subscribe((res) => {
      if (!res.URL) {
        // this.generateProgressReport();
      } else {
        this.studentReport = res;
      }
      this.spinner.hide();
    }, (err) => {
      this.spinner.hide();
      // this.generateProgressReport();
    });

    if (this.progressForm.invalid) {
      return;
    }
  }

  onYearChange() {
    this.progressForm.get('classroomId').setValue(null);
    this.progressForm.get('examId').setValue(null);
    this.progressForm.get('exam').setValue(null);
    this.studentReport = [];
    this.exams = [];
  }

  
  getAcademicData() {
    const params = {
      includeFutureYears: false
    };
    this.lookupService.getAcademicYearsWithParam(params).subscribe(
      (result) => {
        this.academicYears = result;
        this.progressForm.get('academicYear').setValue(result[0]);
      },
      (error) => {
        this.academicYears = [];
      }
    );
  }

  examChange = (exam: any) => {
    this.selectedExam = exam;
    this.progressForm.patchValue({ exam });
    this.studentReport = undefined;
    this.url = '';
  }

  
//   setColumnConfig(column) {
//     this.columnMetaInfo = column;
//     console.log("karthik",this.columnMetaInfo)
// }
}
