import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentAssignmentAnswerComponent } from './student-assignment-answer.component';

describe('StudentAssignmentAnswerComponent', () => {
  let component: StudentAssignmentAnswerComponent;
  let fixture: ComponentFixture<StudentAssignmentAnswerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StudentAssignmentAnswerComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StudentAssignmentAnswerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
