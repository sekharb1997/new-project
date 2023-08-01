import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ShiftMappingPopupComponent } from './shift-mapping-popup.component';

describe('ShiftMappingPopupComponent', () => {
  let component: ShiftMappingPopupComponent;
  let fixture: ComponentFixture<ShiftMappingPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ShiftMappingPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ShiftMappingPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
