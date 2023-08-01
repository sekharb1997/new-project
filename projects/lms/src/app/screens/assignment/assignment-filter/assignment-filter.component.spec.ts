import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignmentFilterBoxComponent } from './assignment-filter.component';

describe('AssignmentFilterBoxComponent', () => {
  let component: AssignmentFilterBoxComponent;
  let fixture: ComponentFixture<AssignmentFilterBoxComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AssignmentFilterBoxComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AssignmentFilterBoxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
