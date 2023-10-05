import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GradewiseFilterComponent } from './gradewise-filter.component';

describe('GradewiseFilterComponent', () => {
  let component: GradewiseFilterComponent;
  let fixture: ComponentFixture<GradewiseFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GradewiseFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GradewiseFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
