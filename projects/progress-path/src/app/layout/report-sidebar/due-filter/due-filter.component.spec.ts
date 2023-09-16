import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DueFilterComponent } from './due-filter.component';

describe('DueFilterComponent', () => {
  let component: DueFilterComponent;
  let fixture: ComponentFixture<DueFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DueFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DueFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
