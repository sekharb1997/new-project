import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { StudentSubjectMapping } from 'models';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxSpinnerService } from 'ngx-spinner';
import { LookupService, MessageService, RoleService } from 'projects/common/src/lib';
import { AssessmentService, StudentSubjectMappingService } from '../../core/service';
import { StudentSubjectPopupComponent } from './student-subject-popup/student-subject-popup.component';

@Component({
  selector: 'app-student-subject-mapping',
  templateUrl: './student-subject-mapping.component.html',
  styleUrls: ['./student-subject-mapping.component.scss']
})
export class StudentSubjectMappingComponent implements OnInit {

  studentData: StudentSubjectMapping[] = [];
  academicYears: string[] = [];
  subjectsList: any[];
  filterForm = this.formBuilder.group({
    //academicYear: [null, [Validators.required]],
    classroomId: [null, Validators.required],
    subjectId: [null, Validators.required]
  });
  loading: boolean;
  columnMetaInfo: any;
  selectStudentModalRef: BsModalRef;

  constructor(
    private lookupService: LookupService,
    private assessmentService: AssessmentService,
    private studentSubjectMappingService: StudentSubjectMappingService,
    private spinner: NgxSpinnerService,
    private toaster: MessageService,
    private formBuilder: FormBuilder,
    private modalService: BsModalService,
    private activedRoute: ActivatedRoute,
    private roleService: RoleService) { }

  ngOnInit() {
    this.getQueryData();
    this.getAcademicData();
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(params => {
      //if (params && params.academicYear && params.classroomId && params.subjectId) {
        if (params && params.classroomId && params.subjectId) {
        this.filterForm.patchValue({
          academicYear: params.academicYear,
          classroomId: params.classroomId,
          subjectId: parseInt(params.subjectId)
        })
        this.getStudentMappedToSubject();
      }
    })
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }

  getStudentMappedToSubject() {

    if (this.filterForm.invalid) {
      this.toaster.error(400, 'Error', 'Please select filter');
      return;
    }

    this.loading = true;
    this.spinner.show();
    const data = {
      academicYear: this.filterForm.value.academicYear,
      classroomId: this.filterForm.value.classroomId,
      subjectId: this.filterForm.value.subjectId,
      includeUnmappedStudents: false
    };
    this.studentSubjectMappingService.getStudentMappedToSubject(data).subscribe((result: StudentSubjectMapping[]) => {
      console.log(result);
      if (result?.length > 0) {
        this.studentData = result;
      } else {
        this.studentData = [];
      }
      this.loading = false;
      this.spinner.hide();
    }, (error) => {
      this.studentData = [];
      this.loading = false;
      this.spinner.hide();
    });
  }

  columnConfigClick(e) {
    e.stopPropagation();
  }

  private getAcademicData() {
    const params = {
      includeFutureYears: true
    };
    this.lookupService.getAcademicYearsWithParam(params).subscribe(
      (result) => {
        this.academicYears = result;
      },
      (error) => {
        this.academicYears = [];
      }
    );
  }

  academicChangeEvent(){
    this.filterForm.get('classroomId').setValue(null);
    this.filterForm.get('subjectId').setValue(null);
  }

  classroomChangeEvent(item: number) {
    var temp = this.filterForm.get("classroomId").value;
    console.log("temp "+temp+" item "+item);
    this.filterForm.get("classroomId").setValue(item);
    this.getSubjects();
    if(item != temp)
    {      
      this.filterForm.get('subjectId').setValue(null);
    }
  }

  private getSubjects() {
    const data = {
      classroomId: this.filterForm.value.classroomId,
      isOptionalSubject: true
    };
    this.assessmentService.getSubjectsByClassroomId(data).subscribe((res) => {
      if (res && res.length > 0) {
        this.subjectsList = res;
      } else {
        this.subjectsList = [];
      }
    }, err=>{
      this.subjectsList = [];
    });
  }

  subjectChangeEvent() { }

  manageStudents() {
    const initialState = {
      academicYear: this.filterForm.value.academicYear,
      classroomId: this.filterForm.value.classroomId,
      subjectId: this.filterForm.value.subjectId,
    };
    this.selectStudentModalRef = this.modalService.show(StudentSubjectPopupComponent, { initialState, class: "modal-xl", backdrop: 'static',
    keyboard: false });
    this.selectStudentModalRef.content.onClose.subscribe((count: number) => {
      this.getStudentMappedToSubject();
    });
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
