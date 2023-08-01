import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TeacherRemarksComponent } from './teacher-remarks.component';

describe('TeacherRemarksComponent', () => {
  let component: TeacherRemarksComponent;
  let fixture: ComponentFixture<TeacherRemarksComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TeacherRemarksComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TeacherRemarksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
