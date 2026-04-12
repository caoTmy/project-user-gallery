import { Component, OnInit, computed, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { HttpErrorResponse } from '@angular/common/http';
import { UserService } from '../../../core/services/user.service';
import { ResourceService } from '../../../core/services/resource.service';
import { AlbumStorageService } from '../../../core/services/album-storage.service';
import { User } from '../../../core/models/user.model';
import { Album, Photo } from '../../../core/models/userResources.model';

@Component({
  selector: 'app-user-detail',
  templateUrl: './user-detail.component.html',
  standalone: false,
})
export class UserDetailComponent implements OnInit {
  private readonly mockImages = [
    'mock/image-5.jpg',
    'mock/image-6.jpg',
    'mock/image-7.jpg',
  ];

  user = signal<User | null>(null);
  album = signal<Album | null>(null);
  photos = signal<Photo[]>([]);
  loading = signal(true);

  photosWithMock = computed(() =>
    this.photos().map((photo, i) => ({
      ...photo,
      mockImageUrl: this.mockImages[i % 3],
    }))
  );

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService,
    private resourceService: ResourceService,
    private albumStorage: AlbumStorageService
  ) {}

  ngOnInit(): void {
    const userId = Number(this.route.snapshot.paramMap.get('userId'));
    const albumId = Number(this.route.snapshot.paramMap.get('albumId'));

    const storedAlbums = this.albumStorage.getAlbumsForUser(userId);
    const storedAlbum = storedAlbums.find((a) => a.id === albumId) ?? null;

    const album$ = this.resourceService.getAlbumById(albumId).pipe(
      catchError((err: HttpErrorResponse) =>
        err.status === 404 ? of(storedAlbum as Album) : throwError(() => err)
      )
    );

    forkJoin({
      user: this.userService.getUserById(userId),
      album: album$,
      photos: this.resourceService.getPhotosByAlbum(albumId).pipe(catchError(() => of([]))),
    }).subscribe(({ user, album, photos }) => {
      this.user.set(user);
      this.album.set(album ?? storedAlbum);
      this.photos.set(photos);
      this.loading.set(false);
    });
  }

  goBack(): void {
    this.router.navigate(['/users']);
  }
}
