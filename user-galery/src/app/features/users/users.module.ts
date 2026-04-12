import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { GalleriaModule } from 'primeng/galleria';
import { StyleClassModule } from 'primeng/styleclass';
import { InputTextModule } from 'primeng/inputtext';
import { UserListComponent } from './user-list/user-list.component';
import { UserDetailComponent } from './user-detail/user-detail.component';
import { FooterComponent } from './footer/footer.component';
import { CreateAlbumComponent } from './create-album/create-album.component';

const routes: Routes = [
  { path: '', component: UserListComponent },
  { path: ':userId/albums/:albumId', component: UserDetailComponent },
];

@NgModule({
  declarations: [UserListComponent, UserDetailComponent, FooterComponent, CreateAlbumComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    ButtonModule,
    TableModule,
    DialogModule,
    GalleriaModule,
    StyleClassModule,
    InputTextModule,
  ],
})
export class UsersModule {}
