import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentTeacherRemarksComponent } from './student-teacher-remarks.component';

describe('StudentTeacherRemarksComponent', () => {
  let component: StudentTeacherRemarksComponent;
  let fixture: ComponentFixture<StudentTeacherRemarksComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StudentTeacherRemarksComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StudentTeacherRemarksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
