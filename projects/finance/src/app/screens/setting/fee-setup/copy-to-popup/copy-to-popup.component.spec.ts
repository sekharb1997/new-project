import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CopyToPopupComponent } from './copy-to-popup.component';

describe('CopyToPopupComponent', () => {
  let component: CopyToPopupComponent;
  let fixture: ComponentFixture<CopyToPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CopyToPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CopyToPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
