import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignmentTeacherClassFilterComponent } from './assignment-teacher-filter.component';

describe('AssignmentTeacherClassFilterComponent', () => {
  let component: AssignmentTeacherClassFilterComponent;
  let fixture: ComponentFixture<AssignmentTeacherClassFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AssignmentTeacherClassFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AssignmentTeacherClassFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
