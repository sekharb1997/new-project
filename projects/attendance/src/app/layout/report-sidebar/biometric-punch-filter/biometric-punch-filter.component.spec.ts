import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BiometricPunchFilterComponent } from './biometric-punch-filter.component';

describe('BiometricPunchFilterComponent', () => {
  let component: BiometricPunchFilterComponent;
  let fixture: ComponentFixture<BiometricPunchFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BiometricPunchFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BiometricPunchFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
