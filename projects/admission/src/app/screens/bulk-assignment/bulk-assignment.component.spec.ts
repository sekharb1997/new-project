import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkAssignmentComponent } from './bulk-assignment.component';

describe('BulkAssignmentComponent', () => {
  let component: BulkAssignmentComponent;
  let fixture: ComponentFixture<BulkAssignmentComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BulkAssignmentComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BulkAssignmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
