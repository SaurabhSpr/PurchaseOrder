import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Po2Component } from './po2.component';

describe('Po2Component', () => {
  let component: Po2Component;
  let fixture: ComponentFixture<Po2Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Po2Component]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Po2Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
