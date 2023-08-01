import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BiometricPunchReportComponent } from './biometric-punch-report.component';

describe('BiometricPunchReportComponent', () => {
  let component: BiometricPunchReportComponent;
  let fixture: ComponentFixture<BiometricPunchReportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BiometricPunchReportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BiometricPunchReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
