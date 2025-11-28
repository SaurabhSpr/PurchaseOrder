import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
// PrimeNG Modules
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-main-page',
  standalone: true,
  imports: [CommonModule,
    CardModule,
    ButtonModule,
    TooltipModule],
  templateUrl: './main-page.component.html',
  styleUrl: './main-page.component.css'
})
export class MainPageComponent {

  constructor(private router: Router) {}

  navigateToPOApproveRejectPage(path: string) {
    this.router.navigate([path]);
  }
}