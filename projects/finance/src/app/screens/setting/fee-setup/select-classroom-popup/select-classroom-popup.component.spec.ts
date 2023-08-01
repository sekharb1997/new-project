import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectClassroomPopupComponent } from './select-classroom-popup.component';

describe('SelectClassroomPopupComponent', () => {
  let component: SelectClassroomPopupComponent;
  let fixture: ComponentFixture<SelectClassroomPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SelectClassroomPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectClassroomPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
