import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CopyFeeSetupComponent } from './copy-fee-setup.component';

describe('CopyFeeSetupComponent', () => {
  let component: CopyFeeSetupComponent;
  let fixture: ComponentFixture<CopyFeeSetupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CopyFeeSetupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CopyFeeSetupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
