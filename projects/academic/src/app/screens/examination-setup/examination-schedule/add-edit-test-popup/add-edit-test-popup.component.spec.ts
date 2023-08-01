import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEditTestPopupComponent } from './add-edit-test-popup.component';

describe('AddEditTestPopupComponent', () => {
  let component: AddEditTestPopupComponent;
  let fixture: ComponentFixture<AddEditTestPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddEditTestPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddEditTestPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
