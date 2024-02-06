import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { LookupService, UploadService, ExcelExportService, CommonUtility } from 'projects/common/src/lib';
import Swal from 'sweetalert2';
import { ExaminationService } from '../../../core/service/examination.service';


@Component({
  selector: 'app-students-marks-summary',
  templateUrl: './students-marks-summary.component.html',
  styleUrls: ['./students-marks-summary.component.scss']
})
export class StudentsMarksSummaryComponent implements OnInit {

  studentMarksReport: any[] = []
  // columnMetaInfo:any;
  total: number;
  getRowClass: any;

  progressForm: FormGroup
  columnMetaInfo: any[] = [];
  studentReport: any;
  academicYears: any = [];
  exams: any[] = [];
  selectedExam: any;
  reportTemplates: any[] = [];
  url: any;
  subjects: any;
  tests: any;
  examId: any;
  subjectArr: any = [];
  totalMaxMarks:any = 0;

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
    private lookupService: LookupService,
    private exportService: ExcelExportService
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

  filter() {
    this.getStudentMark(this.progressForm.value.examId, this.progressForm.value.classroomId);
  }

  getStudentMark(examId, classroomId) {
    this.studentMarksReport = [];
    this.tests = [];
    this.totalMaxMarks = 0;
    this.spinner.show();
    this.examinationService.getStudentMarks(examId, classroomId).subscribe((res: any) => {
      this.spinner.hide();
      if (res && res.length > 0) {
        this.subjects = [];
        this.tests = [];
        res.forEach((ele, index) => {
          if (ele.examMarksReport?.scholasticMarksList) {
            this.subjects[index] = [];
            ele['totalMarks'] = 0;
            ele.examMarksReport?.scholasticMarksList.forEach(item => {
              this.subjects[index].push({
                subjectName: item.subjectName,
                marksScored: item.marksScored,
                maxMarks: item.maxMarks
              });
              if (index === 0) {
                this.totalMaxMarks += item.maxMarks;
              }
              ele['totalMarks'] += item.marksScored;
            })
            this.subjectArr = res[0].examMarksReport.scholasticMarksList;
          } else if (ele.examMarksReport?.testList) {
            this.tests[index] = ele.examMarksReport?.testList;
            this.subjectArr = res[0].examMarksReport.testList[0]?.subjectMarksList;
            this.tests[index]?.forEach((test: any) => {
              test['totalMarks'] = 0;
              test['totalMaxMarks'] = 0;
              test?.subjectMarksList?.forEach((subject: any) => {
                test['totalMarks'] += subject?.marksScored;
                test['totalMaxMarks'] += subject?.maxMarks;
              })
            })
          }
        })
        this.studentMarksReport = res;
        console.log('efeafasdfsdf asfad', this.studentMarksReport)
      }
    }, err => {
      this.spinner.hide();
      this.studentMarksReport = [];
    })
  }

  getColspanCount() {
    return this.subjectArr?.length + 3;
  }

  download() {
    this.examinationService.getStudentMarks(this.progressForm.value.examId, this.progressForm.value.classroomId).subscribe((res: any) => {
      this.spinner.hide();
      let totalMaxMarks = 0;
      const data: any[] = res.map((x, index) => {
        let temp = {
          "S.No": index + 1,
          "Roll Number": x['studentResultDTO'].rollNbr,
          "Admission Number": x["studentResultDTO"].admissionNumber,
          "Student Name": x["studentName"],
          "Exam Name": x?.examMarksReport?.examName,
        };
        if (x['examMarksReport']?.testList?.length) {
          let totalMaxMarksForTest = 0;
          x['examMarksReport']?.testList?.forEach((test, testIndex) => {
            let totalMarks = 0;
            temp[`Test-${testIndex + 1}`] = test?.testName;
            test?.subjectMarksList?.forEach(s => {
              temp[`${s.subjectName} (${s?.maxMarks}) (Test-${testIndex + 1})`] = s['marksScored'];
              totalMarks += s.marksScored;
              if (testIndex === 0) {
                totalMaxMarksForTest += s?.maxMarks;
              }
            });
            temp[`Total Marks (${totalMaxMarksForTest}) (Test-${testIndex + 1})`] = totalMarks;
          })
        } else if (x['examMarksReport'].scholasticMarksList?.length) {
          let totalMarks = 0;
          x['examMarksReport'].scholasticMarksList.forEach(ele => {
            temp[`${ele.subjectName} (${ele?.maxMarks})`] = ele['marksScored'];
            totalMarks += ele.marksScored;
            if (index === 0) {
              totalMaxMarks += ele?.maxMarks;
            }
          });
          temp[`Total Marks (${totalMaxMarks})`] = totalMarks;
        }
        temp['Teacher Remark'] = x['teacherRemarks'];
        temp['Result'] = x['studentResultDTO'].result;
        return temp;
      });
      debugger;
      this.exportService.exportAsExcelFile(data, "Student Marks Summary");
    });
    // const data = CommonUtility.exportExcelDataGenerator(this.studentMarksReport, this.columnMetaInfo);
    // this.exportService.exportAsExcelFile(data, "Student Marks Summary");
  }


  getQueryParams = () => {
    // get classroomId and examinationId from activated route
    this.studentReport = [];
    this.route.queryParams.subscribe(params => {
      this.progressForm.patchValue({
        academicYear: params.academicYear,
        classroomId: params.classroomId,
        examId: params.examId
      });
      this.classroomChange(params.classroomId, 'getQueryParams', params.examId);
      this.examId = params.examId;
      this.getProgressReport();
      this.getStudentMark(params.examId, params.classroomId);
    });
  }


  /* This function is used to set the classroom value in the form. */
  classroomChange = (id: number, triggerOrigin: string, examId?) => {
    this.exams = [];
    this.progressForm.get('examId').setValue(null);
    this.progressForm.get('exam').setValue(null);
    this.progressForm.get('classroomId').setValue(id);
    this.spinner.show();
    this.examinationService.getExamByClassroomAcademicYear({ classroomId: id, academicYear: this.progressForm.value.academicYear }).subscribe((exams: any) => {
      this.exams = exams;
      if (this.examId) {
        this.progressForm.get('examId').setValue(parseInt(this.examId, 10));
      }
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


  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }



}
