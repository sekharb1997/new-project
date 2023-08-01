import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentSubjectMappingComponent } from './student-subject-mapping.component';

describe('StudentSubjectMappingComponent', () => {
  let component: StudentSubjectMappingComponent;
  let fixture: ComponentFixture<StudentSubjectMappingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StudentSubjectMappingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StudentSubjectMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
