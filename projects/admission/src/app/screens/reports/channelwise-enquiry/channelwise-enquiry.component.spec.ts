import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChannelwiseEnquiryComponent } from './channelwise-enquiry.component';

describe('ChannelwiseEnquiryComponent', () => {
  let component: ChannelwiseEnquiryComponent;
  let fixture: ComponentFixture<ChannelwiseEnquiryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ChannelwiseEnquiryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChannelwiseEnquiryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
