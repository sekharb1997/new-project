import { EventEmitter, Output, ViewChild } from '@angular/core';
import { Component, OnInit, Input } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TeacherSubject, AssignmentStudentMapping, Assignment, APIPagedResponse } from 'models';
import { MessageService } from 'projects/common/src/lib';
import { LookupService } from "projects/common/src/lib";
import { LmsChaptersClassroomSubjectService } from "projects/lms/src/app/core/service/lms-chapters-classroom-subject.service"
import { AssignmentService } from "projects/lms/src/app/core/service/assignment.service";
import { RoleService } from 'projects/common/src/lib';
import {AcademicSubjectsClassroomService} from  "projects/lms/src/app/core/service/academic-subject-classroom.service";
import { NgxSpinnerService } from 'ngx-spinner';
import {
  CommonConstant,
} from "projects/common/src/public-api";
import { ActivatedRoute } from '@angular/router';


@Component({
  selector: 'app-assignment-wise-report',
  templateUrl: './assignment-wise-report.component.html',
  styleUrls: ['./assignment-wise-report.component.scss']
})
export class AssignmentWiseReportComponent implements OnInit {

  studentMappings: AssignmentStudentMapping[] = [];
  group = new FormGroup({
    academicYear: new FormControl(null, Validators.required),
    classroomId: new FormControl(null, Validators.required),
    subjectId: new FormControl(null, Validators.required),
    chapterId: new FormControl(null, Validators.required),
    assignmentId: new FormControl(null, Validators.required),
  });

  academicYears: string[] = [];
  subjectsList: TeacherSubject[] = [];
  assignmentList: any[] = [];
  chapterList: any[] = [];
  error: string;
  columnMetaInfo: any;
  total: number;

  search: { [key: string]: any } = {
    direction: "desc",
    size: CommonConstant.defaultPageSize,
    page: 0
  };
  loading: boolean;
  selectedPageSize = 10;
  pageSizes = [10, 20, 50, 100];
  @ViewChild('aksharTable') table: any;
  @Output() change: EventEmitter<any> = new EventEmitter();
  originalPageSize: number;

  constructor(
    private lookupService: LookupService,
    private academicSubjectsClassroomService: AcademicSubjectsClassroomService,
    private messageService: MessageService,
    private chaptersService: LmsChaptersClassroomSubjectService,
    private spinner: NgxSpinnerService,
    private assignmentService: AssignmentService,
    private roleService: RoleService,
    private activedRoute: ActivatedRoute,

  ) { }

  ngOnInit(): void {
    this.getAcademicData();
    this.getQueryData();
  }

  private getQueryData() {
    this.activedRoute.queryParams.subscribe(params => {
        if (params) {
          console.log("params", params)
            this.group.patchValue({
                academicYear: params?.academicYear,
                classroomId: parseInt(params?.classroomId),
                subjectId: parseInt(params?.subjectId),
                chapterId: parseInt(params?.chapterId),
                assignmentId: parseInt(params?.assignmentId)
            });
            if (params?.classroomId) {
               this.getSubjects();
            }
            if (params?.classroomId && params?.subjectId) {
              this.getChapters();
            }
            if (params?.chapterId && params?.academicYear) {
              this.getAssignments();
            }
            if (params?.classroomId && params?.assignmentId) {
              this.filterChanged();
            }
        }
        
    })
  }

  private getAcademicData() {
    const params = {
      includeFutureYears: false
    };
    this.lookupService.getAcademicYearsWithParam(params).subscribe(
      (result) => {
        this.academicYears = result;
      },
      (error) => {
        this.academicYears = [];
        this.error = error;
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      }
    );
  }

  classroomChanged(item: number) {
   
    this.group.patchValue({
      classroomId: item,
      subjectId: null,
      chapterId: null,
      assignmentId: null
    });
    
    this.subjectsList = [];
    if (this.group.value.classroomId) {
      this.getSubjects();
    }
  }

  private getSubjects() {
    console.log("getSubjects called");
    const data = {
      classroomId: this.group.value.classroomId,
      academicYear: this.group.value.academicYear
      // isOptionalSubject: true
    };
    this.academicSubjectsClassroomService.getSubjectsByClassroomId(data).subscribe((res) => {
      if (res && res.length > 0) {
        this.subjectsList = res;
      } else {
        this.subjectsList = [];
      }
    }, error => {
      this.subjectsList = [];
      this.error = error;
      this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
    });
  }


  subjectChangeEvent() {
    
    this.group.patchValue({
      chapterId: null,
      assignmentId: null
    });
  
    this.chapterList = [];
    if (this.group.value.classroomId && this.group.value.subjectId) {
        this.getChapters();
    }
  }

  getChapters() {
    console.log("getChapters called");
    const data = {
      classroomId: this.group.value.classroomId,
      subjectId: this.group.value.subjectId,
    };
    this.chaptersService.getChapters(data).subscribe((res) => {
        if (res && res.length > 0) {
          this.chapterList = res;
        } else {
          this.chapterList = [];
        }
      }, error => {
        this.chapterList = [];
        this.error = error;
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
      });
  }

  chapterChangeEvent() {
  
    this.group.patchValue({
      assignmentId: null
    });
   
    this.assignmentList = [];
    if (this.group.value.chapterId && this.group.value.academicYear) {
        this.getAssignments();
    }
  }

  academicYearChangeEvent() {
    this.assignmentList = [];
    if (this.group.value.chapterId && this.group.value.academicYear) {
        this.getAssignments();
    }
  }

  private getAssignments() {
     this.assignmentService.getAssignmentsByChapterIdForStudentWork(this.group.value.chapterId, this.group.value.academicYear).subscribe((assignments: Assignment[]) => {
        this.assignmentList = assignments;
        console.log("this.assignmentList", this.assignmentList)
    },
    error => {
        this.assignmentList = [];
        this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
   });
  }

  getRowClass = (row) => {
    return {
        'row-color1': row.recordStatus == "DROPPED"
    };
  }

  selectedPageChange = (size: number): void => {
    this.originalPageSize = size;
    this.studentMappings = [];
    const customPagination = { size: this.selectedPageSize ?? 10, page: 0 };
    this.search = { ...this.search, ...customPagination };
    this.getReportsAssignments();
    
  }

  adjustPagination = (result: APIPagedResponse<any>) => {
    const responseLength = result.content.length;
    if (responseLength <= (this.selectedPageSize ?? 10)) {
        this.pageSizes = [10, 20, 50, 100];
        this.selectedPageSize = responseLength;
    } else {
        this.pageSizes = [10, 20, 50, 100, responseLength];
        this.selectedPageSize = responseLength;
    }
  }

  setPage(pageInfo) {
    this.search.page = pageInfo.offset;
    this.getReportsAssignments();
  }

  onSort(event) {
    // const sort = event.sorts[0];
    // this.search.orderBy = sort.prop;
    // this.search.direction = sort.dir;
    // this.setPage({ offset: 0 });
  }

  onSelect({ selected }) {
  }

  getReportsAssignments() {
    const formValue = this.group.value;
    let data = {
      assignmentId: formValue.assignmentId,
      classroomId: formValue.classroomId,
     ... this.search
    }
    this.studentMappings = [];
    this.loading = true;
    this.spinner.show();
    this.assignmentService.getReportAssignmentsByAssignmentId(data).subscribe((result: any) => {
      this.studentMappings = result.content;
      this.total = result.totalElements;
      this.loading = false;
      this.adjustPagination(result as any);
      this.spinner.hide();
    },
      error => {
        this.studentMappings = [];
        this.loading = false;
          this.spinner.hide();
          this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
    });
  }

  filterChanged() {
    if (this.group.invalid) {
      return;
    }

    this.getReportsAssignments();
  }

  setColumnConfig(column) {
    this.columnMetaInfo = column;
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

}
