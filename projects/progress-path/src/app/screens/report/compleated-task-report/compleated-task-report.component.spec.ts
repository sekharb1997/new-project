import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CompleatedTaskReportComponent } from './compleated-task-report.component';

describe('CompleatedTaskReportComponent', () => {
  let component: CompleatedTaskReportComponent;
  let fixture: ComponentFixture<CompleatedTaskReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CompleatedTaskReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CompleatedTaskReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
