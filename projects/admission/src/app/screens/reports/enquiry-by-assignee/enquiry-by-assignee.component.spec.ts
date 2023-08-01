import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EnquiryByAssigneeComponent } from './enquiry-by-assignee.component';

describe('EnquiryByAssigneeComponent', () => {
  let component: EnquiryByAssigneeComponent;
  let fixture: ComponentFixture<EnquiryByAssigneeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EnquiryByAssigneeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EnquiryByAssigneeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
