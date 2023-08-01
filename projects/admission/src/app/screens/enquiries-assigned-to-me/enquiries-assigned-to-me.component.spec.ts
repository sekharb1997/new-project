import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EnquiriesAssignedToMeComponent } from './enquiries-assigned-to-me.component';

describe('EnquiriesAssignedToMeComponent', () => {
  let component: EnquiriesAssignedToMeComponent;
  let fixture: ComponentFixture<EnquiriesAssignedToMeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EnquiriesAssignedToMeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EnquiriesAssignedToMeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
