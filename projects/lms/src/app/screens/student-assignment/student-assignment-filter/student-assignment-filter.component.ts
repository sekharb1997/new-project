import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {TeacherSubject} from 'models';
import {LookupService, MessageService, RoleService} from 'projects/common/src/lib';
import {BsModalRef, BsModalService} from 'ngx-bootstrap/modal';
import {AssignmentService} from "projects/lms/src/app/core/service/assignment.service";
import {AcademicSubjectsClassroomService} from "projects/lms/src/app/core/service/academic-subject-classroom.service";

@Component({
  selector: 'app-student-assignment-filter',
  templateUrl: './student-assignment-filter.component.html',
  styleUrls: ['./student-assignment-filter.component.scss']
})
export class StudentAssignmentFilterComponent implements OnInit {

  @Output() filter: EventEmitter<any> = new EventEmitter();
  assignmentModalRef: BsModalRef;


  group = new FormGroup({
    academicYear: new FormControl(null, Validators.required),
    classroomId: new FormControl(null, Validators.required),
    subjectId: new FormControl(null, Validators.required),

  });

  subjectsList: TeacherSubject[] = [];
  //academicYears: string[] = [];
    classrooms: any = [];
  error: string;

  constructor(
    private lookupService: LookupService,
    private academicSubjectsClassroomService: AcademicSubjectsClassroomService,
    private messageService: MessageService,
    private modalService: BsModalService,
    private assignmentService: AssignmentService,
      private roleService: RoleService,

  ) { }

  ngOnInit(): void {
  //  this.getAcademicData();
      this.getClassrooms();
  }


    private getClassrooms()
    {
        const studentProfileId = window.sessionStorage.getItem('studentProfileId');
        this.academicSubjectsClassroomService.getStudentClasses(studentProfileId).subscribe(res => {
            if (res.length) {
                this.classrooms = res;
            } else {
                this.classrooms = [];
            }
        }, error => {
            this.classrooms = [];
        });
    }




    // private getAcademicData() {
  //   const params = {
  //     includeFutureYears: false
  //   };
  //   this.lookupService.getAcademicYearsWithParam(params).subscribe(
  //     (result) => {
  //       this.academicYears = result;
  //     },
  //     (error) => {
  //       this.academicYears = [];
  //       this.error = error;
  //       this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
  //     }
  //   );
  // }

  // academicYearChangeEvent() {
  //   this.subjectsList = [];
  //   if (this.group.value.classroomId && this.group.value.academicYear) {
  //       this.getSubjects();
  //   }
  // }

  classroomChanged(item: any) {
      this.group.patchValue({
          classroomId: item.classroomId,
          subjectId: null,
          academicYear: item.academicYear
      });
    this.subjectsList = [];
    if (this.group.value.classroomId && this.group.value.academicYear) {
      this.getSubjects();
    }
  }

  private getSubjects() {
    const data = {
      classroomId: this.group.value.classroomId,
      academicYear: this.group.value.academicYear,
    };
    this.academicSubjectsClassroomService.getSubjectsMappedToGivenStudent(data).subscribe((res) => {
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

  filterChanged() {
    if (this.group.value.subjectId) {
      this.filter.emit(this.group.value);
    }
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }

}
