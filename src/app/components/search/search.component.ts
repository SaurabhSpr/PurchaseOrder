import { CommonModule } from '@angular/common';
import { Component, NgZone, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../services/data.service';
import { SEARCH_CONFIG } from '../../shared/search.config';
import Fuse from 'fuse.js';

import customers from '../../../../src/assets/customers.json';
import vendors from '../../../../src/assets/vendors.json';
import purchaseOrders from '../../../../src/assets/purchaseOrders.json';
import salesOrders from '../../../../src/assets/salesOrders.json';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './search.component.html',
  styleUrl: './search.component.css'
})
export class SearchComponent implements OnInit {
  searchTerm: string = '';
  filteredResults: any[] = [];
  query = '';
  results: any[] = [];

  fuse!: Fuse<any>;

  datasets = {
    customers,
    vendors,
    purchaseOrders,
    salesOrders
  };

  constructor(private dataService: DataService) {}
  ngOnInit(): void {
    // Initialize Fuse.js
    const options = {
      keys: ['type', 'data.vendorName', 'data.city', 'data.poNumber', 'data.vendor'], 
      threshold: 0.4, // Adjust for fuzziness
    };
    this.fuse = new Fuse(this.results, options);

    // Initially show all
    this.filteredResults = this.results;
  }

  // onSearch() {
  //   this.results = [];

  //   Object.entries(SEARCH_CONFIG).forEach(([type, config]) => {
  //     const dataset = this.datasets[config.data as keyof typeof this.datasets];

  //     if (dataset) {
  //       const matches = this.dataService.search(dataset: any[], this.query, config.keys);
  //       this.results.push(...matches.map(r => ({ type, data: r })));
  //     }
  //   });
  // }
//   onSearch() {
//   this.results = [];

//   Object.entries(SEARCH_CONFIG).forEach(([type, config]) => {
//     const dataset = this.datasets[config.data as keyof typeof this.datasets] as any[];

//     if (dataset) {
//       const matches = this.dataService.search(dataset, this.query, config.keys);
//       this.results.push(...matches.map(r => ({ type, data: r })));
//     }
//     console.log("resulttttt",this.results,JSON.stringify(this.results));
//   });
// }
objectKeys = Object.keys;
onSearch() {
  // Step 1: Build results from your datasets
  this.results = [];
  Object.entries(SEARCH_CONFIG).forEach(([type, config]) => {
    const dataset = this.datasets[config.data as keyof typeof this.datasets] as any[];
    if (dataset) {
      const matches = this.dataService.search(dataset, this.query, config.keys);
      this.results.push(...matches.map(r => ({ type, data: r })));
    }
  });

  // Step 2: Fuse.js fuzzy search on these results
  if (!this.query) {
    this.filteredResults = this.results;
    return;
  }

  // Initialize Fuse with your current results
  const options = {
    keys: ['type', ...Object.values(SEARCH_CONFIG).flatMap(c => c.keys.map(k => `data.${k}`))],
    threshold: 0.4,
  };
  this.fuse = new Fuse(this.results, options);

  // Search with Fuse
  const fuseResults = this.fuse.search(this.query);
  this.filteredResults = fuseResults.map(r => r.item);
}


  // Highlight matches
  highlight(text: string) {
  if (!this.query) return text;
  const regex = new RegExp(`(${this.query})`, 'gi');
  return String(text).replace(regex, `<mark>$1</mark>`);
}


}
