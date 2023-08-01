import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { LookupService, UploadService } from 'projects/common/src/lib';
import Swal from 'sweetalert2';
import { ExaminationService } from '../../../core/service/examination.service';
import { ProgressPreviewComponent } from '../components/progress-preview/progress-preview.component';

@Component({
  selector: 'app-progressreports',
  templateUrl: './progressreports.component.html',
  styleUrls: ['./progressreports.component.scss']
})
export class ProgressreportsComponent implements OnInit {

  progressForm: FormGroup;
  exams: any[] = [];
  reportTemplates: any[] = [];
  progressReport: any;
  selectedExam: any;
  total: number;
  loading: boolean;
  securityGroups: string[];
  academicYears: any = [];
  url: any;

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
    if (securityGroups) this.securityGroups = securityGroups;
  }

  /**
   * Create a form group with the form builder.
   */
  private createForm() {
    this.progressForm = this.formBuilder.group({
      classroomId: [null, Validators.required],
      academicYear: [null, Validators.required],
      examId: [null, Validators.required],
      exam: [null],
    });
  }

  getQueryParams = () => {
  // get classroomId and examinationId from activated route
  this.progressReport=[];
    this.route.queryParams.subscribe(params => {
    
      this.progressForm.patchValue({
        academicYear: params.academicYear,
        classroomId: params.classroomId,
       });
       //this.progressForm.patchValue({ examId: params.examId});
      this.classroomChange(params.classroomId, 'getQueryParams', params.examId);
       this.getProgressReport();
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
    this.progressReport = undefined;
  }

  examChange = (exam: any) => {
    this.selectedExam = exam;
    this.progressForm.patchValue({ exam });
    this.progressReport = undefined;
    this.url = '';
  }

  /* This function is used to get the template of the progress report. */
  // getReportTemplates = () => {
  //   if (this.progressForm.invalid) {
  //     return;
  //   }
  //   this.loading = true;
  //   const formValue = this.progressForm.value;
  //   this.spinner.show();
  //   const examType = this.selectedExam?.examType;
  //   const classroomId = formValue.classroomId;
  //   examType && this.examinationService.GetReportCardSetupForClassroomAndExamType({
  //     examType,
  //     classroomId,
  //     includePreview: true
  //   }).subscribe((reportTemplates: any) => {
  //     if (!reportTemplates) {
  //       this.reportTemplates = [];
  //       this.loading = false;
  //       this.total = 0;
  //     } else {
  //       const templates = [];
  //       templates.push(reportTemplates);
  //       templates.forEach(report => {
  //         report.previewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(report.previewUrl);
  //         report.isSelected = false;
  //       });
  //       this.reportTemplates = templates;
  //       this.loading = false;
  //       this.total = this.reportTemplates.length;
  //     }
  //     this.spinner.hide();
  //   }, (err) => {
  //     this.spinner.hide();
  //     this.reportTemplates = [];
  //     this.loading = false;
  //     this.total = 0;
  //   });
  // }

  showPreviews = (preview: any) => {
    const initialState = {
      previewUrl: preview.previewUrl,
      templateName: preview.templateName
    }
    this.modalService.show(ProgressPreviewComponent,
      { initialState, class: "modal-lg" }
    )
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
        this.generateProgressReport();
      } else {
        this.progressReport = res;
      }
      this.spinner.hide();
    }, (err) => {
      this.spinner.hide();
      this.generateProgressReport();
    });

    if (this.progressForm.invalid) {
      return;
    }
  }

  generateProgressReport = () => {
    const formValue = this.progressForm.value;
    this.spinner.show();
    this.examinationService.generateProgressReport({
      academicYear: formValue.academicYear,
      classroomId: formValue.classroomId,
      examId: formValue.exam?.examId ?? this.selectedExam?.examId,
      examType: formValue.exam?.examType ?? this.selectedExam?.examType,
      reGenerateFlag: true
    }).subscribe((res: any) => {
      this.progressReport = res;
      this.url = res?.value ? res?.value : '';
      this.cd.detectChanges();
      // this.showProgressReport();
      this.spinner.hide();
    }, (err) => {
      this.spinner.hide();
      this.toast.error(err.error.message);
    });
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

  onYearChange() {
    this.progressForm.get('classroomId').setValue(null);
    this.progressForm.get('examId').setValue(null);
    this.progressForm.get('exam').setValue(null);
    this.progressReport = [];
    this.exams = [];
  }

  showProgressReport = () => {
    window.open(this.progressReport?.URL ?? this.progressReport.value, '_blank');
    this.clearFilter();
  }

  clearFilter() {
    this.progressForm.get('academicYear').setValue(null);
    this.progressForm.get('classroomId').setValue(null);
    this.progressForm.get('examId').setValue(null);
    this.progressForm.get('exam').setValue(null);
    this.progressReport = [];
    this.exams = [];
    this.url = '';
  }
}
