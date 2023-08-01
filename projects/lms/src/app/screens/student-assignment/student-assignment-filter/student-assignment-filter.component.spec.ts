import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentAssignmentFilterComponent } from './student-assignment-filter.component';

describe('StudentAssignmentFilterComponent', () => {
  let component: StudentAssignmentFilterComponent;
  let fixture: ComponentFixture<StudentAssignmentFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StudentAssignmentFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StudentAssignmentFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
