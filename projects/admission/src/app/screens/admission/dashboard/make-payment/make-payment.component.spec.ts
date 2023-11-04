import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmissionMakePaymentComponent } from './make-payment.component';

describe('AdmissionMakePaymentComponent', () => {
  let component: AdmissionMakePaymentComponent;
  let fixture: ComponentFixture<AdmissionMakePaymentComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AdmissionMakePaymentComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdmissionMakePaymentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
