import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { guardianshipRoutes } from './lib.routes';

@NgModule({
  imports: [CommonModule, RouterModule.forChild(guardianshipRoutes)],
})
export class GuardianshipModule {}
