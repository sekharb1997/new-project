import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEditDevicePopupComponent } from './add-edit-device-popup.component';

describe('AddEditDevicePopupComponent', () => {
  let component: AddEditDevicePopupComponent;
  let fixture: ComponentFixture<AddEditDevicePopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddEditDevicePopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddEditDevicePopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
