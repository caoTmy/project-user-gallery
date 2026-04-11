import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { UserListComponent } from './user-list/user-list.component';
import { FooterComponent } from './footer/footer.component';

const routes: Routes = [
  { path: '', component: UserListComponent },
];

@NgModule({
  declarations: [UserListComponent, FooterComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    ButtonModule,
    TableModule,
    DialogModule,
  ],
})
export class UsersModule {}
