import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ConcessionReportFilterComponent } from './concession-report-filter.component';

describe('ConcessionReportFilterComponent', () => {
  let component: ConcessionReportFilterComponent;
  let fixture: ComponentFixture<ConcessionReportFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ConcessionReportFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ConcessionReportFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
