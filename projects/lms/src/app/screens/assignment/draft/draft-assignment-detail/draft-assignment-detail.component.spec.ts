import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DraftAssignmentDetailComponent } from './draft-assignment-detail.component';

describe('AssignmentDetailComponent', () => {
  let component: DraftAssignmentDetailComponent;
  let fixture: ComponentFixture<DraftAssignmentDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DraftAssignmentDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DraftAssignmentDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
