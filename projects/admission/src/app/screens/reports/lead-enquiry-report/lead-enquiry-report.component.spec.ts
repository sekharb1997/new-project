import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LeadEnquiryReportComponent } from './lead-enquiry-report.component';

describe('LeadEnquiryReportComponent', () => {
  let component: LeadEnquiryReportComponent;
  let fixture: ComponentFixture<LeadEnquiryReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ LeadEnquiryReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LeadEnquiryReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
