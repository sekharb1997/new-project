import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CampaignAreawiseEnquiryComponent } from './campaign-areawise-enquiry.component';

describe('CampaignAreawiseEnquiryComponent', () => {
  let component: CampaignAreawiseEnquiryComponent;
  let fixture: ComponentFixture<CampaignAreawiseEnquiryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CampaignAreawiseEnquiryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CampaignAreawiseEnquiryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
