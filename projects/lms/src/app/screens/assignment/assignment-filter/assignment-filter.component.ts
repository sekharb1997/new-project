import { EventEmitter, Output } from '@angular/core';
import { Component, OnInit, Input } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TeacherSubject, Assignment } from 'models';
import { MessageService, ThemeHelpersService } from 'projects/common/src/lib';
import { LookupService } from "projects/common/src/lib";
import { LmsChaptersClassroomSubjectService } from "projects/lms/src/app/core/service/lms-chapters-classroom-subject.service"
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AddEditAssignmentComponent} from "../add-edit-assignment/add-edit-assignment.component";
import { AssignmentService } from "projects/lms/src/app/core/service/assignment.service";
import { RoleService } from 'projects/common/src/lib';
import {AcademicSubjectsClassroomService} from  "projects/lms/src/app/core/service/academic-subject-classroom.service";

@Component({
  selector: 'app-assignment-filter',
  templateUrl: './assignment-filter.component.html',
  styleUrls: ['./assignment-filter.component.scss']
})
export class AssignmentFilterBoxComponent implements OnInit {

  @Input() queryParamObj: any;
  @Output() filter: EventEmitter<any> = new EventEmitter();
  assignmentModalRef: BsModalRef;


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

  constructor(
    private lookupService: LookupService,
    private academicSubjectsClassroomService: AcademicSubjectsClassroomService,
    private messageService: MessageService,
    private chaptersService: LmsChaptersClassroomSubjectService,
    private modalService: BsModalService,
    private assignmentService: AssignmentService,
    private roleService: RoleService,
    private themeHelper: ThemeHelpersService
  ) {
    this.themeHelper.listen().subscribe(data=> {
      if(data[0] === 'filter:student:work') {
        this.filterChanged();
      }
    })
   }

  ngOnInit(): void {
    const validators = [];
    if ((this.queryParamObj && this.queryParamObj.disableFilters && this.queryParamObj?.disableFilters.academicYear)) {
      validators.push('academicYear');
    } else {
      this.getAcademicData();
    }

    if ((this.queryParamObj && this.queryParamObj.disableFilters && this.queryParamObj?.disableFilters.assignmentId)) {
      validators.push('assignmentId');
    }
    this.removeValidators(validators);

  }

  removeValidators = (validators: string[]) => {
    validators.forEach(element => {
      this.group.get(element).clearValidators();
      this.group.get(element).updateValueAndValidity();
    });
  }

  private getAcademicData() {
    const params = {
      includeFutureYears: false
    };
    this.lookupService.getAcademicYearsWithParam(params).subscribe(
      (result) => {
        this.academicYears = result;
        this.group.get('academicYear').setValue(result[0]);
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
      subjectId: null
    });
    this.subjectsList = [];
    if (this.group.value.classroomId) {
      this.getSubjects();
    }
  }

  private getSubjects() {
    const data = {
      classroomId: this.group.value.classroomId,
      isOptionalSubject: true
    };
    this.academicSubjectsClassroomService.getSubjectsMappedToGivenTeacher(data).subscribe((res) => {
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
      chapterId: null
    });
    this.chapterList = [];
    if (this.group.value.subjectId) {
        this.getChapters();
    }
    
  }

  getChapters() {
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

  addAssignment() {
    let initialState;
    const assignmentData = { 
      assignmentId: "",
      classroomId: this.group.value.classroomId,
      subjectId: this.group.value.subjectId,
      chapterId: this.group.value.chapterId
    };
    initialState = {
      assignmentData: { ...assignmentData },
    };
    this.assignmentModalRef = this.modalService.show(AddEditAssignmentComponent, { initialState, class: "modal-lg" });
    this.assignmentModalRef.content.onClose.subscribe((result) => {
        if (result) {
          if (this.group.value.chapterId) {
            this.filter.emit(this.group.value);
          }
        }
    });
  }

  filterChanged() {
    if ((this.queryParamObj && this.queryParamObj.disableFilters && this.queryParamObj?.disableFilters.assignmentId)) {
      if (this.group.value.chapterId) {
        this.filter.emit(this.group.value);
      }
    } else {
      if (this.group.value.assignmentId) {
        this.filter.emit(this.group.value);
      }
    }
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
}

}
