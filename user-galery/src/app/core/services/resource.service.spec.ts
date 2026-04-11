import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { ResourceService } from './resource.service';

describe('ResourceService', () => {
  let service: ResourceService;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ResourceService],
    }).compileComponents();

    service = TestBed.inject(ResourceService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should GET albums from the correct URL', () => {
    service.getAlbumsByUser(1).subscribe();

    const req = httpMock.expectOne('https://jsonplaceholder.typicode.com/users/1/albums');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });
});
