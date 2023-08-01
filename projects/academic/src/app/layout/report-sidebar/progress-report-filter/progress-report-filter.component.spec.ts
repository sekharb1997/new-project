import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProgressReportFilterComponent } from './progress-report-filter.component';

describe('ProgressReportFilterComponent', () => {
  let component: ProgressReportFilterComponent;
  let fixture: ComponentFixture<ProgressReportFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProgressReportFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProgressReportFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
