import { AssessmentService } from '@academic-core';
import { EventEmitter, Output } from '@angular/core';
import { Component, OnInit, Input } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Category, Exam, Subject } from 'models';
import { ExaminationService } from '../../../../core/service/examination.service';
import { MessageService } from 'projects/common/src/lib';
import { CommonUtility } from 'projects/common/src/lib/utilities/common';

@Component({
  selector: 'app-filter-box',
  templateUrl: './filter-box.component.html',
  styleUrls: ['./filter-box.component.scss']
})
export class FilterBoxComponent implements OnInit {

  @Input() queryParamObj: any;
  @Output() filter: EventEmitter<any> = new EventEmitter();
  @Output() notifySkillConfig: EventEmitter<any> = new EventEmitter();

  group = new FormGroup({
    classroomId: new FormControl(null, Validators.required),
    area: new FormControl(null, Validators.required),
    examination: new FormControl(null),
    subject: new FormControl(null, Validators.required),
    skills: new FormControl(null, Validators.required),
    singleExam: new FormControl(null),
  });
  areaList: any[] = [{
    id: "Scholastic",
    value: "Scholastic"
  }, {
    id: "Co-Scholastic",
    value: "CoScholastic"
  }, {
    id: "Discipline",
    value: "Discipline"
  }];
  noOfExams = 0;
  subjectsList: Subject[] = [];
  skills: Category[] = [];
  error: string;
  setForm = false;
  exams: Exam[];
  skillsAtClassLevel: Category[] = [];

  constructor(
    private assessmentService: AssessmentService,
    private messageService: MessageService,
    private examinationService: ExaminationService
  ) { }

  ngOnInit(): void {
    if (!CommonUtility.isEmpty(this.queryParamObj) && !CommonUtility.isObjectEmpty(this.queryParamObj)) {
      this.setFormData(this.queryParamObj);
    }
  }

  private setFormData(params) {
    let obj;
    if (params.examinationString) {
      obj = JSON.parse(params.examinationString);
    }
    let temp = {
      classroomId: params.classroomId,
      examId: params.examId,
      area: params.area,
      skills: params.skills,
      subject: params.subject,
      examination: obj
    }
    this.group.patchValue(temp);
    this.skills = [];
    let examinationFilled = 0;
    if (obj?.tests?.length) {
      examinationFilled = obj.tests.length;
    } else if (obj?.exams?.length) {
      examinationFilled = obj.exams.length;
    }
    this.noOfExams = examinationFilled;
    if (this.group.value.area === 'Scholastic') {
      this.getSubjects();
    } else {
      this.getSkills();
    }
    this.setForm = true;
    this.filterChanged();
  }

  classroomChanged(item: number) {
    if (!this.setForm) {
      this.group.patchValue({
        classroomId: item,
        examination: null,
        area: null,
        skills: null,
        subject: null
      });
      this.skills = [];
      this.noOfExams = 0;
    }
    this.exams = [];
    this.examinationService.getExaminationByClassroom({ classroomId: item, status: true }).subscribe((exams: Exam[]) => {
      this.exams = exams;
    });
    this.notifySkillConfig.emit(false);

  }

  examinationChanged(item: any) {
    if (!this.setForm) {
      if (item.tests?.length == 0 && item.exams?.length == 0) {
        this.group.patchValue({
          examination: null,
          subject: null,
        });
        if (this.group.value.area === 'Scholastic') {
          this.group.get('examination').setValidators(Validators.required);
          this.group.get('subject').setValidators(Validators.required);
          this.group.get('examination').updateValueAndValidity();
          this.group.get('subject').updateValueAndValidity();
        } else {
          this.group.get('examination').clearValidators();
          this.group.get('subject').clearValidators();
          this.group.get('examination').updateValueAndValidity();
          this.group.get('subject').updateValueAndValidity();
        }
      } else {
        this.group.patchValue({
          examination: item,
          subject: null,
        });
      }
      let examinationFilled = 0;
      if (item.tests?.length) {
        examinationFilled = item.tests.length;
      } else if (item.exams?.length) {
        examinationFilled = item.exams.length;
      }
      this.noOfExams = examinationFilled;
    }
    // this.notifySkillConfig.emit(false);
  }

  examChange = (exam) => {
    this.group.patchValue({
      examination: exam
    })
  }

  areaChangeEvent() {
    if (!this.setForm) {
      this.group.patchValue({
        skills: null,
        subject: null,
        singleExam: null
      });
      this.skills = [];
      if (this.group.value.area === 'Scholastic') {
        this.notifySkillConfig.emit(false);
        this.getSubjects();
        this.getSkills('areaChangeEvent');
      } else if (this.group.value.area === 'CoScholastic' || this.group.value.area === 'Discipline') {
        this.getSkills();
      } else {
        this.notifySkillConfig.emit(false);
      }
    }
  }

  private getSubjects() {
    const data = {
      classroomId: this.group.value.classroomId,
      subjectId: this.group.value.subject,
      area: this.group.value.area,
    };
    this.assessmentService.getSubjectsByClassroomId(data).subscribe((res: Subject[]) => {
      this.subjectsList = res;
    }, error => {
      this.subjectsList = [];
      this.error = error;
      this.messageService.error(error?.error?.status, error?.error?.message, 'Error');
    });
  }

  removeValidators = () => {
    const validators = ['subject', 'skills', 'classroomId', 'area'];
    validators.forEach(element => {
      this.group.get(element).clearValidators();
      this.group.get(element).updateValueAndValidity();
    });
  }

  setValidators = () => {
    const validators = ['subject', 'skills', 'classroomId', 'area'];
    validators.forEach(element => {
      this.group.get(element).setValidators(Validators.required);
      this.group.get(element).updateValueAndValidity();
    });
  }

  subjectChangeEvent() {
    this.notifySkillConfig.emit(false);
    if (!this.setForm) {
      this.group.patchValue({
        skills: null,
        subject: this.group.value.subject
      });
      this.skills = [];
      if (this.group.value.subject) {
        this.getSkills('subjectChangeEvent');
      }
      if (this.group.value.area === 'Scholastic') {
        this.group.get('subject').setValidators(Validators.required);
        this.group.get('subject').updateValueAndValidity();
      } else {
        this.group.get('subject').clearValidators();
        this.group.get('subject').updateValueAndValidity();
      }
    }
  }

  private getSkills(triggerOrigin?: string) {
    let data = {
      classroomId: this.group.value.classroomId,
      subjectId: this.group.value.subject,
      area: this.group.value.area
    }
    if (triggerOrigin && triggerOrigin === 'areaChangeEvent') {
      delete data.subjectId;
    }
    this.assessmentService.getSkills(data).subscribe((result: any[]) => {
      this.skills = result;
      if (result.length && (triggerOrigin && triggerOrigin === 'areaChangeEvent')) {
        this.skillsAtClassLevel = result;
      }
      if ((this.group.value.area === 'CoScholastic' || this.group.value.area === 'Discipline') && this.skills?.length === 0) {
        this.notifySkillConfig.emit(true);
      } 
      /* else {
        this.notifySkillConfig.emit(!this.skills.length);
      } */
    }, _error => {
      if (this.group.value.area !== 'Scholastic' && this.skillsAtClassLevel.length > 0 && this.skills.length === 0 && _error.status == 406) {
        this.notifySkillConfig.emit(true);
      }
      if ((this.group.value.area === 'CoScholastic' || this.group.value.area === 'Discipline') && this.skills.length === 0) {
        this.notifySkillConfig.emit(true);

      }
      if (this.group.value.area === 'Scholastic' && this.skillsAtClassLevel.length > 0 && this.skills.length === 0 && (triggerOrigin && triggerOrigin === 'subjectChangeEvent')) {
        this.notifySkillConfig.emit(true);

      }
      if ((!this.skillsAtClassLevel.length && !this.skills.length && this.group.value.area === 'Scholastic') && (this.skillsAtClassLevel.length > 0 || this.noOfExams > 1) ? !!this.group.value?.subject : !!this.group.value?.subject?.length) {
        this.removeValidators();
      } else {
        this.setValidators();
      }

      this.skills = [];
      // this.skillsAtClassLevel = [];
    })
  }

  skillChanged(items: number[]) {
    if (!this.setForm) {
      this.group.patchValue({
        skills: items
      });
    }
    const condition = ((this.group.value.area === 'CoScholastic' || this.group.value.area === 'Discipline') && this.skills.length && this.group.value.skills.length);
    if (condition) {
      this.removeValidators();
    } else if (!condition) {
      this.setValidators();
    }
  }

  filterChanged() {
    if (((this.skills && this.skills.length > 0) || this.group.value.area === 'CoScholastic') && (!this.group.value.skills || this.group.value.skills.length === 0)) {
      return;
    }
    if (!this.group.value.examination.hasOwnProperty('exams')) {
      const exams = [];
      exams.push(this.group.value.examination.examId);
      const tests = [];
      this.group.patchValue({
        examination: {
          exams,
          tests
        }
      })
    }
    this.filter.emit(this.group.value);
  }

}
