import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEditFeeComponent } from './add-edit-fee.component';

describe('AddEditFeeComponent', () => {
  let component: AddEditFeeComponent;
  let fixture: ComponentFixture<AddEditFeeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddEditFeeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddEditFeeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
