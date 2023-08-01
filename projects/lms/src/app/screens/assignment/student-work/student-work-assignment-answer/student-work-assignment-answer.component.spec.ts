import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentWorkAssignmentAnswerComponent } from './student-work-assignment-answer.component';

describe('StudentWorkAssignmentAnswerComponent', () => {
  let component: StudentWorkAssignmentAnswerComponent;
  let fixture: ComponentFixture<StudentWorkAssignmentAnswerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StudentWorkAssignmentAnswerComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StudentWorkAssignmentAnswerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
