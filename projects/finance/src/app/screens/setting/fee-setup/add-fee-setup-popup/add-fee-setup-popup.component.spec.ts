import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddFeeSetupPopupComponent } from './add-fee-setup-popup.component';

describe('AddFeeSetupPopupComponent', () => {
  let component: AddFeeSetupPopupComponent;
  let fixture: ComponentFixture<AddFeeSetupPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddFeeSetupPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddFeeSetupPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
