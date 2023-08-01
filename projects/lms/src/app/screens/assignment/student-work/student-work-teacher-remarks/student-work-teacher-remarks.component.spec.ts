import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentWorkTeacherRemarksComponent } from './student-work-teacher-remarks.component';

describe('StudentWorkTeacherRemarksComponent', () => {
  let component: StudentWorkTeacherRemarksComponent;
  let fixture: ComponentFixture<StudentWorkTeacherRemarksComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StudentWorkTeacherRemarksComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StudentWorkTeacherRemarksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
