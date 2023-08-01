import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EnquiryByDateRangeComponent } from './enquiry-by-date-range.component';

describe('EnquiryByDateRangeComponent', () => {
  let component: EnquiryByDateRangeComponent;
  let fixture: ComponentFixture<EnquiryByDateRangeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EnquiryByDateRangeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EnquiryByDateRangeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
