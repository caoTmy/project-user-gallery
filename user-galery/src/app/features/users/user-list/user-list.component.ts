import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { UserService } from '../../../core/services/user.service';
import { ResourceService } from '../../../core/services/resource.service';
import { AlbumStorageService } from '../../../core/services/album-storage.service';
import { User } from '../../../core/models/user.model';
import { Album } from '../../../core/models/userResources.model';
import { CreateAlbumComponent } from '../create-album/create-album.component';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  standalone: false,
})
export class UserListComponent implements OnInit {
  @ViewChild(CreateAlbumComponent) createAlbumCmp?: CreateAlbumComponent;

  users$!: Observable<User[]>;
  albums = signal<Album[]>([]);
  selectedUser = signal<User | null>(null);
  dialogVisible = signal(false);
  dialogLoading = signal(false);
  newAlbumOpen = signal(false);

  constructor(
    private userService: UserService,
    private resourceService: ResourceService,
    private albumStorage: AlbumStorageService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.users$ = this.userService.getUsers();

    // TODO: remove — temporary createAlbum smoke test
    this.resourceService.createAlbum({ userId: 1, title: 'Test Album' }).subscribe({
      next: album => console.log('createAlbum OK:', album),
      error: err => console.error('createAlbum ERROR:', err),
    });
  }

  openAlbums(user: User): void {
    this.selectedUser.set(user);
    this.albums.set([]);
    this.dialogLoading.set(true);
    this.dialogVisible.set(true);
    this.newAlbumOpen.set(false);

    setTimeout(() => {
      this.dialogLoading.set(false);
    }, 350);

    this.resourceService.getAlbumsByUser(user.id).subscribe(albums => {
      const stored = this.albumStorage.getAlbumsForUser(user.id);
      this.albums.set([...albums, ...stored]);
    });
  }

  navigateToAlbum(albumId: number): void {
    const user = this.selectedUser();
    if (user) {
      this.router.navigate(['/users', user.id, 'albums', albumId]);
    }
  }

  onAlbumCreated(album: Album): void {
    this.albums.update(list => [...list, album]);
    this.newAlbumOpen.set(false);
  }
}
