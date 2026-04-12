import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateAlbumComponent } from './create-album.component';
import { ButtonModule } from 'primeng/button';
import { StyleClassModule } from 'primeng/styleclass';
import { InputTextModule } from 'primeng/inputtext';

describe('CreateAlbumComponent', () => {
  let fixture: ComponentFixture<CreateAlbumComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CreateAlbumComponent],
      imports: [ButtonModule, StyleClassModule, InputTextModule],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateAlbumComponent);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
