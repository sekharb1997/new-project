import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignmentWiseReportComponent } from './assignment-wise-report.component';

describe('AssignmentWiseReportComponent', () => {
  let component: AssignmentWiseReportComponent;
  let fixture: ComponentFixture<AssignmentWiseReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AssignmentWiseReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AssignmentWiseReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
