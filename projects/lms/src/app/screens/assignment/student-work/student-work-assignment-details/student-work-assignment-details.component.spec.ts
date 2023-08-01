import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentWorkAssignmentDetailsComponent } from './student-work-assignment-details.component';

describe('StudentWorkAssignmentDetailsComponent', () => {
  let component: StudentWorkAssignmentDetailsComponent;
  let fixture: ComponentFixture<StudentWorkAssignmentDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StudentWorkAssignmentDetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StudentWorkAssignmentDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
