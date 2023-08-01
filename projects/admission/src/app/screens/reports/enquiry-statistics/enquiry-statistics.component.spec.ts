import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EnquiryStatisticsComponent } from './enquiry-statistics.component';

describe('EnquiryStatisticsComponent', () => {
  let component: EnquiryStatisticsComponent;
  let fixture: ComponentFixture<EnquiryStatisticsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EnquiryStatisticsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EnquiryStatisticsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
