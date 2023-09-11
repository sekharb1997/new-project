import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { OrverdueSummeryComponent } from './orverdue-summery.component';

describe('OrverdueSummeryComponent', () => {
  let component: OrverdueSummeryComponent;
  let fixture: ComponentFixture<OrverdueSummeryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ OrverdueSummeryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OrverdueSummeryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
