import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Marks, SkillStatus, StudentMarks } from 'models';
import { NgxSpinnerService } from 'ngx-spinner';
import { CommonUtility, MessageService, RoleService } from 'projects/common/src/lib';
import { StudentEvaluationService } from '@academic-core';
import { StudentEvaluation } from 'projects/model/enum/StudentEvaluation';
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-marks-entry',
  templateUrl: './marks-entry.component.html',
  styleUrls: ['./marks-entry.component.scss']
})
export class MarksEntryComponent implements OnInit {

  @Output()
  filledTableChanged: EventEmitter<number> = new EventEmitter();
  @Input()
  editable: boolean;
  @Input()
  queryParamObj: any;
  students: StudentMarks[];
  header: any;
  filterCalled: boolean = false;
  loading: boolean = false;
  saveClicked: boolean = false;
  groupBy: string = 'testId';
  groupByProp: any = {
    testId: {
      displayLabel: 'Test',
      id: 'testId',
      displayKey: 'testName'
    },
    subjectId: {
      displayLabel: 'Subject',
      id: 'subjectId',
      displayKey: 'subjectName'
    },
    skillId: {
      displayLabel: 'Skill',
      id: 'skillId',
      displayKey: 'skillName'
    }
  };
  requiredColumn = {
    marksScored: true,
    maxMarks: true
  };
  columnProp: any = {
    marksScored: 'Marks Scored',
    grade: 'Grade'
  }
  maxMarksBulkEdit: any[] = [];
  isMaxMark: any[] = [false];
  skillStatus: SkillStatus = SkillStatus.SKILL;
  notifySkillConfigMsg = false;
  notifyExamConfigMsg = false;
  notifySubjectConfigMsg = false;
  isFiler: boolean = false;
  filterValue: any;
  isHeader: boolean;
  selectedSubject: any = [];
  uniqueSubject: any = [];

  constructor(
    private studentEvaluationService: StudentEvaluationService,
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private roleService: RoleService,
    private toastr: ToastrService
  ) {
    this.columnList;
  }

  get columnList() {
    if (this.skillStatus == SkillStatus.SKILL) {
      return ['grade'];
    } else {
      return ['marksScored'];
    }
  }

  makeEditable() {
    this.editable = true;
  }

  makeDisabled() {
    this.editable = false;
  }

  cancel() {
    this.editable = false;
    this.getStudentMarks(this.filterValue);
  }

  ngOnInit(): void {
    this.tableLengthChanged(this.students?.length);
  }

  private tableLengthChanged(length: number) {
    this.filledTableChanged.emit(this.students?.length);
  }

  filterData(filterValues: any) {
    this.getStudentMarks(filterValues);
    this.filterValue = filterValues;
  }

  private getStudentMarks(filterValues) {
    this.isFiler = true;
    this.getAPIStart();
    this.studentEvaluationService.getStudentMarks(this.generateQuery(filterValues)).subscribe((res: StudentMarks[]) => {
      this.getApiDone();
      if (res) {
        this.initMarks(res);
      } else {
        this.students = [];
      }
    }, error => {
      this.spinner.hide();
      this.getApiDone();
      this.initMarks([]);
      this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
    });
  }

  private getAPIStart() {
    this.makeDisabled();
    this.saveClicked = false;
    this.filterCalled = true;
    this.spinner.show();
    this.loading = true;
  }

  private getApiDone() {
    this.spinner.hide();
    this.loading = false;
  }

  private generateQuery(filterValues) {
    const data = {
      classroomId: filterValues.classroomId,
      area: filterValues.area,
    };
    let query = CommonUtility.convertObjectToParams(data).toString();
    let subjectIds = '';
    if (Array.isArray(filterValues.subject)) {
      filterValues.subject.forEach(subjectId => {
        subjectIds = `${subjectIds}&subjectId=${subjectId}`;
      });
      this.groupBy = 'subjectId';
    } else if (filterValues.subject) {
      subjectIds = `&subjectId=${filterValues.subject}`;
    }
    query = `${query}${subjectIds}`;
    let examIds = '';
    if (filterValues?.examination?.exams?.length > 0) {
      filterValues.examination.exams.forEach(examId => {
        examIds = `${examIds}&examId=${examId}`;
      });
    }
    query = `${query}${examIds}`;
    let testIds = '';
    if (filterValues?.examination?.tests.length > 0) {
      filterValues.examination.tests.forEach(testId => {
        testIds = `${testIds}&testId=${testId}`;
      });
      if (filterValues?.examination?.tests.length > 1) {
        this.groupBy = 'testId';
      }
    }
    query = `${query}${testIds}`;
    let skillIds = '';
    if (Array.isArray(filterValues.skills)) {
      filterValues.skills.forEach(skillId => {
        skillIds = `${skillIds}&skillId=${skillId}`;
      });
      this.groupBy = 'skillId';
    } else if (filterValues.skills) {
      skillIds = `&skillId=${filterValues.skills}`;
    }
    return `${query}${skillIds}`;
  }

  public save() {
    const result: Marks[] = [];
    this.saveClicked = true;
    if (Array.isArray(this.students)) {
      for (const s of this.students) {
        if (Array.isArray(s?.marksList)) {
          for (let m = 0; m < s?.marksList.length; m++) {
            if (s?.marksList[m].isMapped != false) {
              if(s.marksList[m].marksScored == 0) {
                if(s?.marksList[m].isAbsent == 'Y' || s?.marksList[m].isAbsent == 'N') {
                  //do nothing
                } else {
                  s.marksList[m].isAbsent = s?.marksList[m].isAbsent == true ? 'Y' : 'N';
                }
              } else {
                if(s?.marksList[m].isAbsent == true || s?.marksList[m].isAbsent == false) {
                  s.marksList[m].isAbsent = 'N';
                }
              }
              result.push(s?.marksList[m]);
            }
            if (this.skillStatus !== SkillStatus.SKILL) {
              if (this.maxMarksBulkEdit[m] === null || this.maxMarksBulkEdit[m] === '') {
                this.isMaxMark[m] = true;
                return;
              } else {
                this.isMaxMark[m] = false;
              }
            }
            if (s?.marksList[m].marksScored > s?.marksList[m].maxMarks) {
              if (s?.marksList[m].isMapped != false) {
                this.toastr.error('Please enter marks less than max marks', 'Error');
                return;
              }
            }
            if ((!s?.marksList[m].skillId && ((s?.marksList[m].marksScored === null || s?.marksList[m].marksScored === '') || (s?.marksList[m].maxMarks === null))) && s?.marksList[m].isMapped != false) {
              // Swal.fire({
              //   title: `Warning`,
              //   text: "Please enter marks for all students",
              //   icon: 'warning',
              //   showCancelButton: false,
              //   confirmButtonColor: '#3085d6',
              //   confirmButtonText: 'Ok',
              //   allowOutsideClick: false
              // });
              // return;
              s.marksList[m].marksScored = null;
              // s.marksList[m].maxMarks = null;
            }
            if (s?.marksList[m].skillId && (!s?.marksList[m].grade || s?.marksList[m].grade === '') && s?.marksList[m].isMapped != false) {
              // Swal.fire({
              //   title: `Warning`,
              //   text: "Please enter marks for all students",
              //   icon: 'warning',
              //   showCancelButton: false,
              //   confirmButtonColor: '#3085d6',
              //   confirmButtonText: 'Ok',
              //   allowOutsideClick: false
              // });
              // return;
              s.marksList[m].grade = null;
            }
          }
        }
      }
    }
    console.log(result);
    this.spinner.show();
    this.studentEvaluationService.updateStudentMarks(result).subscribe((res: Marks[]) => {
      this.spinner.hide();
      this.makeDisabled();
      this.saveClicked = false;
      this.toastr.success('Student Marks added successfully', 'Success');
      this.getStudentMarks(this.filterValue);
      this.tableLengthChanged(this.students?.length);
    }, error => {
      this.spinner.hide();
      this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
    });
  }

  private initMarks(students: StudentMarks[]) {
    this.students = students;
    // this.header = [];
    // if (Array.isArray(this.students)) {
    //   for (const student of this.students) {
    //     if (student && Array.isArray(student.marksList)) {
    //       for (let i = 0; i < student.marksList.length; i++) {
    //         if (this.filterValue.subject && !Array.isArray(this.filterValue.subject) && student.marksList && student.marksList.length > 0) {
    //           this.header = student.marksList;
    //           this.isHeader = false;
    //           break;
    //         } else if (this.filterValue.subject && Array.isArray(this.filterValue.subject) && student.marksList && student.marksList.length > 0) {
    //           this.isHeader = true;
    //           this.header = student.marksList;
    //         }
    //       }
    //     }
    //   }
    // }
    this.checkSkillIdExist();
    this.tableLengthChanged(students?.length);
  }

  private checkSkillIdExist() {
    let skillCount = 0;
    let notSkillCount = 0;

    if (Array.isArray(this.students)) {
      for (const student of this.students) {
        if (student && Array.isArray(student.marksList)) {
          for (let i = 0; i < student.marksList.length; i++) {
            this.maxMarksBulkEdit[i] = student.marksList[i].maxMarks ? student.marksList[i].maxMarks : null;
            if(student.marksList[i].marksScored == 0) {
              student.marksList[i].isAbsent = student.marksList[i].isAbsent === 'Y' ? true : false;
            }
            if (student.marksList[i].skillId) {
              skillCount += 1;
            } else {
              notSkillCount += 1;
            }
          }
        }
      }
    }
    if (skillCount || notSkillCount) {
      if (skillCount === 0) {
        this.skillStatus = SkillStatus.NON_SKILL;
      } else if (notSkillCount === 0) {
        this.skillStatus = SkillStatus.SKILL;
      } else {
        this.skillStatus = SkillStatus.PARTIAL;
      }
    } else {
      this.skillStatus = SkillStatus.NONE;
    }
  }

  maxMarksBulkChanged(index) {
    if (!this.editable) { return; }
    if (Array.isArray(this.students)) {
      for (const student of this.students) {
        if (student && Array.isArray(student.marksList) && student.marksList[index]) {
          student.marksList[index].maxMarks = this.maxMarksBulkEdit[index];
        }
      }
    }
  }

  clearMarks() {
    if (this.students && this.students.length > 0) {
      for (let student of this.students) {
        if (student?.marksList && student?.marksList.length > 0) {
          this.maxMarksBulkEdit = [];
          for (let mark of student?.marksList) {
            if (this.skillStatus !== 'SKILL') {
              mark.marksScored = null;
              mark.isAbsent = null;
            } else {
              mark.grade = null;
            }
          }
        }
      }
    }
  }

  notifySkillConfig(notify: boolean) {
    if (notify) {
      this.notifySkillConfigMsg = true;
    } else {
      this.filterCalled = false;
      this.students = [];
      this.isFiler = false;
      this.editable = false;
      this.notifySkillConfigMsg = false;
    }
  }

  notifyExamConfig(notify: boolean) {
    if (notify) {
      this.notifyExamConfigMsg = true;
    } else {
      this.notifyExamConfigMsg = false;
    }
  }

  notifySubjectConfig(notify: boolean) {
    console.log(notify)
    if (notify) {
      this.notifySubjectConfigMsg = true;
    } else {
      this.notifySubjectConfigMsg = false;
    }
  }

  securityRights(group: string) {
    return this.roleService.securityRights(group);
  }
}
