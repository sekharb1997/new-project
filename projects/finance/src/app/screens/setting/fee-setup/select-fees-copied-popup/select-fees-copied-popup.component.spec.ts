import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectFeesCopiedPopupComponent } from './select-fees-copied-popup.component';

describe('SelectFeesCopiedPopupComponent', () => {
  let component: SelectFeesCopiedPopupComponent;
  let fixture: ComponentFixture<SelectFeesCopiedPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SelectFeesCopiedPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectFeesCopiedPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
