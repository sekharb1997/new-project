import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEditFeeSetupPopupComponent } from './add-edit-fee-setup-popup.component';

describe('AddEditFeeSetupPopupComponent', () => {
  let component: AddEditFeeSetupPopupComponent;
  let fixture: ComponentFixture<AddEditFeeSetupPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddEditFeeSetupPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddEditFeeSetupPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
