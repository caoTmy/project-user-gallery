import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ResourceService } from '../../../core/services/resource.service';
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

  constructor(private resourceService: ResourceService) {}

  toggle(): void {
    this.toggled.emit();
  }

  submit(title: string): void {
    if (!title.trim()) return;

    this.resourceService.getAllAlbums().subscribe(albums => {
      const maxId = Math.max(...albums.map(a => a.id));
      const newAlbum: Album = { userId: this.userId, id: maxId + 1, title: title.trim() };

      this.resourceService.createAlbum({ userId: this.userId, title: title.trim() }).subscribe({
        next: () => this.albumCreated.emit(newAlbum),
        error: err => console.error('createAlbum failed:', err),
      });
    });
  }
}
