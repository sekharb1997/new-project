import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmissionFeeComponent } from './admission-fee.component';

describe('AdmissionFeeComponent', () => {
  let component: AdmissionFeeComponent;
  let fixture: ComponentFixture<AdmissionFeeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AdmissionFeeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdmissionFeeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
