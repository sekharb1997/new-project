import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StatuswiseEnquiryComponent } from './statuswise-enquiry.component';

describe('StatuswiseEnquiryComponent', () => {
  let component: StatuswiseEnquiryComponent;
  let fixture: ComponentFixture<StatuswiseEnquiryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StatuswiseEnquiryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StatuswiseEnquiryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
