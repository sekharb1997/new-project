import { Component, OnInit, Input } from '@angular/core';
import { AssignmentStudentMapping, Assignment } from 'models';
import { EventEmitter, Output } from '@angular/core';


@Component({
  selector: 'app-student-assignment-categories-accordion',
  templateUrl: './student-assignment-categories-accordion.component.html',
  styleUrls: ['./student-assignment-categories-accordion.component.scss']
})
export class StudentAssignmentCategoriesAccordionComponent implements OnInit {

  @Input() studentsList: AssignmentStudentMapping[];
  @Input() studentsStatus: String;
  @Output() filter: EventEmitter<AssignmentStudentMapping> = new EventEmitter();
  @Input() idBodyVisible: boolean = false;
  @Output() otherAccordionVisible: EventEmitter<boolean> = new EventEmitter();

  @Input() selectedAssignment: AssignmentStudentMapping;

  constructor() { }

  ngOnInit(): void {
    // console.log("Sudent Assignment ", this.selectedAssignment, this.studentsList)
  }

  actionButton(event) {
    event.stopPropagation();
  }

  selectStudent(student) {
    this.selectedAssignment = student;
    this.filter.emit(student);
  }

  otherAccordionVisibleResp() {
    this.otherAccordionVisible.emit();
  }

}
