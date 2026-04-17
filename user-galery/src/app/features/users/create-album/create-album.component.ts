import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ResourceService } from '../../../core/services/resource.service';
import { AlbumStorageService } from '../../../core/services/album-storage.service';
import { Album } from '../../../core/models/userResources.model';

@Component({
  selector: 'app-create-album',
  templateUrl: './create-album.component.html',
  standalone: false,
})
export class CreateAlbumComponent {
  @Input() userId!: number;
  @Output() toggled = new EventEmitter<void>();
  @Output() albumCreated = new EventEmitter<Album>();

  constructor(
    private resourceService: ResourceService,
    private albumStorage: AlbumStorageService
  ) {}

  toggle(): void {
    this.toggled.emit();
  }

  submit(title: string): void {
    if (!title.trim()) return;

    const storedMax = this.albumStorage.getMaxId();

    if (storedMax !== null) {
      this.persist(storedMax + 1, title.trim());
    } else {
      this.resourceService.getAllAlbums().subscribe(albums => {
        const maxId = Math.max(...albums.map(a => a.id));
        this.persist(maxId + 1, title.trim());
      });
    }
  }

  private persist(id: number, title: string): void {
    const newAlbum: Album = { userId: this.userId, id, title };
    this.resourceService.createAlbum({ userId: this.userId, title }).subscribe({
      next: () => {
        this.albumStorage.addAlbum(newAlbum);
        this.albumCreated.emit(newAlbum);
      },
      error: err => console.error('createAlbum failed:', err),
    });
  }
}
