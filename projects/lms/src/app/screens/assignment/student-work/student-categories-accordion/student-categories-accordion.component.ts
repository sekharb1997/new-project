import { Component, OnInit, Input } from '@angular/core';
import { AssignmentStudentMapping, Assignment } from 'models';
import { EventEmitter, Output } from '@angular/core';


@Component({
  selector: 'app-student-categories-accordion',
  templateUrl: './student-categories-accordion.component.html',
  styleUrls: ['./student-categories-accordion.component.scss']
})
export class StudentCategoriesAccordionComponent implements OnInit {

  @Input() studentsList: AssignmentStudentMapping[];
  @Input() studentsStatus: String;
  @Output() filter: EventEmitter<AssignmentStudentMapping> = new EventEmitter();
  @Input() idBodyVisible: boolean = false;
  @Output() otherAccordionVisible: EventEmitter<boolean> = new EventEmitter();

  @Input() selectedStudent: AssignmentStudentMapping;

  constructor() { }

  ngOnInit(): void {
  }

  actionButton(event) {
    event.stopPropagation();
  }

  selectStudent(student) {
    this.selectedStudent = student;
    this.filter.emit(student);
  }

  otherAccordionVisibleResp() {
    this.otherAccordionVisible.emit();
  }

}
