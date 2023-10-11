import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentMarksFilterComponent } from './student-marks-filter.component';

describe('StudentMarksFilterComponent', () => {
  let component: StudentMarksFilterComponent;
  let fixture: ComponentFixture<StudentMarksFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StudentMarksFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StudentMarksFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
