import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentFeeSummaryFilterComponent } from './student-fee-summary-filter.component';

describe('StudentFeeSummaryFilterComponent', () => {
  let component: StudentFeeSummaryFilterComponent;
  let fixture: ComponentFixture<StudentFeeSummaryFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StudentFeeSummaryFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StudentFeeSummaryFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
