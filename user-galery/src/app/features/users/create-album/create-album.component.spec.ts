import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CreateAlbumComponent } from './create-album.component';
import { ResourceService } from '../../../core/services/resource.service';
import { AlbumStorageService } from '../../../core/services/album-storage.service';
import { ButtonModule } from 'primeng/button';
import { StyleClassModule } from 'primeng/styleclass';
import { InputTextModule } from 'primeng/inputtext';

describe('CreateAlbumComponent', () => {
  let fixture: ComponentFixture<CreateAlbumComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    sessionStorage.clear();

    await TestBed.configureTestingModule({
      declarations: [CreateAlbumComponent],
      imports: [ButtonModule, StyleClassModule, InputTextModule, HttpClientTestingModule],
      providers: [ResourceService, AlbumStorageService],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(CreateAlbumComponent);
    fixture.componentInstance.userId = 6;
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.clear();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should write in session storage with the expected value structure', () => {
    sessionStorage.setItem('album_max_id', '100');

    fixture.componentInstance.submit('THIS is new');

    const req = httpMock.expectOne('https://jsonplaceholder.typicode.com/albums');
    expect(req.request.method).toBe('POST');
    req.flush({ userId: 6, id: 101, title: 'THIS is new' });

    const stored = sessionStorage.getItem('user_albums_6');
    expect(stored).toBe(JSON.stringify([{ userId: 6, id: 101, title: 'THIS is new' }]));
  });
});
