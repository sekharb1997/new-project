import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GradewiseEnquiryComponent } from './gradewise-enquiry.component';

describe('GradewiseEnquiryComponent', () => {
  let component: GradewiseEnquiryComponent;
  let fixture: ComponentFixture<GradewiseEnquiryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GradewiseEnquiryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GradewiseEnquiryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
