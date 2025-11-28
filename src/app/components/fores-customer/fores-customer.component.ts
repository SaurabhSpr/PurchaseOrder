import { CommonModule } from '@angular/common';
import { Component, NgZone, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { wordsToNumbers } from 'words-to-numbers';
import Fuse from 'fuse.js';
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { SpeechRecognition as CapacitorSpeechRecognition } from '@capacitor-community/speech-recognition';
// import { SpeechRecognition as CapSpeechRecognition } from '@capacitor-community/speech-recognition';

// import { SpeechRecognition as CapSpeechRecognition, PermissionStatus } from '@capacitor-community/speech-recognition';
import { SpeechRecognition as CapSpeechRecognition } from '@capacitor-community/speech-recognition';
import { DataService } from '../../services/data.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ForesService } from '../../services/fores.service';

declare var SpeechRecognition: any;
declare var webkitSpeechRecognition: any;

import * as ExcelJS from 'exceljs';
import * as FileSaver from 'file-saver';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';


@Component({
  selector: 'app-fores-customer',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './fores-customer.component.html',
  styleUrl: './fores-customer.component.css'
})
export class ForesCustomerComponent implements OnInit {

  searchTerm: string = '';
  loading = false;
  error: string | null = null;

  customerNumber: string = '';
  searchQuery: string = '';
  customerData: any;
  errorMessage = '';
   query = '';

  results: any[] = [];
  // query: string = '';
  customers : any[] = [];
  recognition: any; // SpeechRecognition instance
isListening: boolean = false;
isSpeaking = false;  // flag for UI

  recognizedText = '';
  voices: SpeechSynthesisVoice[] = [];
  

  
 constructor(private ngZone: NgZone,private dataService:DataService,private http:HttpClient,private foresService:ForesService) {
  const WebSpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  if (WebSpeechRecognition) {
    this.recognition = new WebSpeechRecognition();
    this.recognition.lang = 'en-US';
    this.recognition.continuous = false;
    this.recognition.interimResults = false;

    this.recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      this.ngZone.run(() => {
        this.recognizedText = transcript;
        this.searchTerm = transcript;
        this.isListening = false;
        console.log('Recognized (web):', transcript);
        this.onForesCustomerSearch();
      });
    };

    this.recognition.onerror = (event: any) => {
      console.error('Speech recognition error (web):', event.error);
      this.ngZone.run(() => (this.isListening = false));
    };
  }
}


  ngOnInit(): void {

    window.speechSynthesis.cancel();
    this.preloadVoices();
  }

  // email wp
  shareViaEmail(customer: any): void {
  const subject = encodeURIComponent(`Customer Details: ${customer.Name}`);
  const body = encodeURIComponent(
    `Here are the details of the customer:\n\n` +
    `Customer Number: ${customer.Customer}\n` +
    `Name: ${customer.Name}\n` +
    `City: ${customer.City}\n` +
    `Country: ${customer.Country}\n\n` +
    `Shared via Customer Search App`
  );

  window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
}

shareViaWhatsApp(customer: any): void {
  const message = encodeURIComponent(
    `Customer Details:\n` +
    `Customer Number: ${customer.Customer}\n` +
    `Name: ${customer.Name}\n` +
    `City: ${customer.City}\n` +
    `Country: ${customer.Country}\n\n` +
    `Shared via Customer Search App`
  );

  // For WhatsApp Web or Mobile
  window.open(`https://wa.me/?text=${message}`, '_blank');
}

  // end email wp

// pdf
exportToPDF() {
    const doc = new jsPDF();
    doc.text('Customer Search Results', 14, 10);

    autoTable(doc, {
      head: [['Customer', 'Name', 'City', 'Country']],
      body: this.results.map((item) => [
        item.Customer,
        item.Name,
        item.City,
        item.Country,
      ]),
      theme: 'grid',
    });

    doc.save('Customer_Results.pdf');
  }
// end pdf
// excel sheet
async exportToExcel() {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Customers');

    // Define headers
    worksheet.columns = [
      { header: 'Customer', key: 'Customer', width: 25 },
      { header: 'Name', key: 'Name', width: 25 },
      { header: 'City', key: 'City', width: 20 },
      { header: 'Country', key: 'Country', width: 20 },
    ];

    // Add data rows
    this.results.forEach((item) => {
      worksheet.addRow(item);
    });

    // Style header
    worksheet.getRow(1).eachCell((cell) => {
      cell.font = { bold: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE5E5E5' },
      };
    });

    // Generate file
    const buffer = await workbook.xlsx.writeBuffer();
    FileSaver.saveAs(
      new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
      'Customer_Results.xlsx'
    );
  }
// end excel sheet
  // sorting
searchFilter: string = '';
sortColumn: string = '';
sortDirection: 'asc' | 'desc' = 'asc';

get filteredResults() {
  let filtered = this.results;

  // Apply filtering
  if (this.searchFilter.trim()) {
    const term = this.searchFilter.toLowerCase();
    filtered = filtered.filter(item =>
      item.Customer?.toLowerCase().includes(term) ||
      item.Name?.toLowerCase().includes(term) ||
      item.City?.toLowerCase().includes(term) ||
      item.Country?.toLowerCase().includes(term)
    );
  }

  // Apply sorting
  if (this.sortColumn) {
    filtered = [...filtered].sort((a, b) => {
      const valA = a[this.sortColumn]?.toLowerCase() || '';
      const valB = b[this.sortColumn]?.toLowerCase() || '';
      return this.sortDirection === 'asc'
        ? valA.localeCompare(valB)
        : valB.localeCompare(valA);
    });
  }

  return filtered;
}

sortBy(column: string) {
  if (this.sortColumn === column) {
    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
  } else {
    this.sortColumn = column;
    this.sortDirection = 'asc';
  }
}

  // end sorting


  preloadVoices() {
    window.speechSynthesis.cancel();

    const load = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      if (availableVoices.length) {
        this.voices = availableVoices;
        console.log('Voices loaded:', this.voices.map(v => v.name));
      } else {
        setTimeout(load, 200);
      }
    };

    window.speechSynthesis.onvoiceschanged = () => {
      this.voices = window.speechSynthesis.getVoices();
      console.log('Voices changed:', this.voices.map(v => v.name));
    };

    load();
  }
  // fores start 00000000000000000000000000000000000000000000000000000000000000000000

  //  onForesCustomerSearch(): void {
  //     console.log("button click 11",this.searchTerm);
  //   if (!this.searchTerm.trim()) {
  //     this.error = 'Please enter a search keyword';
  //     return;
  //   }

  //   this.loading = true;
  //   this.error = null;

  //   this.foresService.getCustomersBySearch(this.searchTerm).subscribe({
  //     next: (response) => {
  //       this.loading = false;
  //       this.results = response?.d?.results || [];
  //       console.log("resulttttt click 2222",this.results);
  //        this.isSpeaking = true;
  //        // Prepare text for speaking
  //     if (this.results.length > 0) {
  //       let speechText = `I found ${this.results.length} customer based on the Name and City }. `;
  //       this.results.forEach((c:any) => {
  //         // const createdDate = this.convertSapDateToSpeech(c.CreatedOn);
  //         speechText += `Customer Number ${c.Customer} Name ${c.Name} from ${c.City}, ${c.Country} `;
  //       });
  //       this.speak(speechText);
  //     } else {
  //       this.speak('No customer data found.');
  //     }
  //     },
  //     error: (err) => {
  //       this.loading = false;
  //       this.error = 'Failed to fetch data from SAP OData';
  //       console.error(err);
  //       this.errorMessage = 'Failed to fetch customer data';
  //       this.customerData = [];
  //       this.speak(this.errorMessage);
  //     }
  //   });
  // }
  // fores natural language model impl ***********************************************
//   onForesCustomerSearch(): void {
//   if (!this.searchTerm.trim()) {
//     this.error = 'Please enter a search keyword';
//     return;
//   }

//   this.loading = true;
//   this.error = null;

//   const parsedFilter = this.parseNaturalQuery(this.searchTerm);
//   console.log('Generated Filter:', parsedFilter);

//   this.foresService.getCustomersByNaturalFilter(parsedFilter).subscribe({
//     next: (response) => {
//       this.loading = false;
//       this.results = response?.d?.results || [];
//       // your speech synthesis part continues here...
//     },
//     error: (err) => {
//       this.loading = false;
//       this.error = 'Failed to fetch data from SAP OData';
//     }
//   });
// }

// onForesCustomerSearch(): void {
//   if (!this.searchTerm || !this.searchTerm.trim()) {
//     this.error = 'Please enter a search keyword';
//     return;
//   }

//   this.loading = true;
//   this.error = null;

//   const odataFilter = this.parseNaturalQuery(this.searchTerm);
//   // If parseNaturalQuery returned empty, you can short-circuit or use a default.
//   if (!odataFilter) {
//     this.loading = false;
//     this.results = [];
//     this.speak('No search terms detected.');
//     return;
//   }

//   this.foresService.getCustomersByNaturalFilter(odataFilter).subscribe({
//     next: (response) => {
//       this.loading = false;
//       this.results = response?.d?.results || [];
//       // ... speak results etc.
//     },
//     error: (err) => {
//       this.loading = false;
//       this.error = 'Failed to fetch data from SAP OData';
//     }
//   });
// }
/** Main search function */
 /** --- Main search handler --- */
  onForesCustomerSearch(): void {
    console.log("button click 11", this.searchTerm);

    if (!this.searchTerm.trim()) {
      this.error = 'Please enter a search keyword';
      this.speak(this.error);
      return;
    }

    this.loading = true;
    this.error = null;

    // 🔍 Build OData filter from natural language
    const odataFilter = this.parseNaturalQuery(this.searchTerm);

    this.foresService.getCustomersByNaturalFilter(odataFilter).subscribe({
      next: (response) => {
        this.loading = false;
        this.results = response?.d?.results || [];
        console.log("resulttttt click 2222", this.results,JSON.stringify(this.results));
        this.isSpeaking = true;

        // 🗣️ Prepare speech output
        if (this.results.length > 0) {
          let speechText = `I found ${this.results.length} customers based on your request. `;
          this.results.forEach((c: any) => {
            speechText += `Customer Number ${c.Customer}, Name ${c.Name}, from ${c.City}, ${c.Country}. `;
          });
          this.speak(speechText);
        } else {
          this.speak('No customer data found.Please search agian with proper keyword');
          this.isSpeaking = false;
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Failed to fetch data from SAP OData';
        console.error(err);
        this.errorMessage = 'Failed to fetch customer data';
        this.customerData = [];
        this.speak(this.errorMessage);
      }
    });
  }

// parseNaturalQuery(query: string): string {
//   query = query.toLowerCase().trim();

//   let filters: string[] = [];

//   // City-based
//   const cityMatch = query.match(/from\s+([a-zA-Z\s]+)/);
//   if (cityMatch) {
//     const city = cityMatch[1].trim().replace(/'/g, "''");
//     filters.push(`substringof('${city}',City)`);
//   }

//   // Name-based
//   const nameMatch = query.match(/name\s+(is|equals|like)\s+([a-zA-Z\s]+)/);
//   if (nameMatch) {
//     const name = nameMatch[2].trim().replace(/'/g, "''");
//     filters.push(`substringof('${name}',Name)`);
//   }

//   // Country-based
//   const countryMatch = query.match(/in\s+([a-zA-Z\s]+)/);
//   if (countryMatch) {
//     const country = countryMatch[1].trim().replace(/'/g, "''");
//     filters.push(`substringof('${country}',Country)`);
//   }

//   // Fallback: basic full search
//   if (filters.length === 0) {
//     const terms = query.split(/\s+/);
//     const basicFilters = terms.map(t =>
//       `(substringof('${t}',Customer) or substringof('${t}',Name) or substringof('${t}',City) or substringof('${t}',Country))`
//     );
//     filters.push(basicFilters.join(' and '));
//   }

//   return filters.join(' and ');
// }

// parseNaturalQuery(query: string): string {
//   query = query.toLowerCase().trim();

//   let filters: string[] = [];

//   // --- City detection (from <city>) ---
//   const cityMatches = query.matchAll(/\bfrom\s+([a-zA-Z\s]+)/g);
//   for (const match of cityMatches) {
//     const city = match[1].trim().replace(/'/g, "''");
//     filters.push(`substringof('${city}',City)`);
//   }

//   // --- Country detection (in <country>) ---
//   const countryMatches = query.matchAll(/\bin\s+([a-zA-Z\s]+)/g);
//   for (const match of countryMatches) {
//     const country = match[1].trim().replace(/'/g, "''");
//     filters.push(`substringof('${country}',Country)`);
//   }

//   // --- Name detection (name like/is/equals <name>) ---
//   const nameMatches = query.matchAll(/\bname\s+(?:is|equals|like)?\s*([a-zA-Z\s]+)/g);
//   for (const match of nameMatches) {
//     const name = match[1].trim().replace(/'/g, "''");
//     filters.push(`substringof('${name}',Name)`);
//   }

//   // --- Customer number or ID ---
//   const customerNumberMatch = query.match(/\bcustomer\s+(?:number|id|code)?\s*([0-9]+)/);
//   if (customerNumberMatch) {
//     const custNum = customerNumberMatch[1].trim();
//     filters.push(`Customer eq '${custNum}'`);
//   }

//   // --- If no recognized patterns, fallback to broad search ---
//   if (filters.length === 0) {
//     const terms = query.split(/\s+/);
//     const basicFilters = terms.map(t =>
//       `(substringof('${t}',Customer) or substringof('${t}',Name) or substringof('${t}',City) or substringof('${t}',Country))`
//     );
//     filters.push(basicFilters.join(' and '));
//   }

//   // Join all detected filters with AND → all conditions must match
//   const finalFilter = filters.join(' and ');

//   console.log('Generated OData Filter:', finalFilter);
//   return finalFilter;
// }


/** parseNaturalQuery: robust multi-condition parser for NL queries */
// parseNaturalQuery(queryRaw: string): string {
//   if (!queryRaw || !queryRaw.trim()) return '';

//   const query = queryRaw.trim();

//   // normalize spaces and remove trailing punctuation
//   const normalized = query.replace(/\s+/g, ' ').replace(/[.,;!?]$/,'').toLowerCase();

//   const filters: string[] = [];

//   // Utility to escape single quotes for OData
//   const esc = (s: string) => s.replace(/'/g, "''");

//   // --- Patterns using lookahead so they stop before the next keyword ---
//   // name: matches "name X", "named X", "with name X", "whose name is X", stops at next keyword
//   const nameRegex = /\b(?:with\s+name|whose\s+name(?:\s+is)?|name(?:\s+is|\s+like|\s+equals|\s+)?|named)\s+([^\n\r]+?)(?=\s+(?:from|in|at|with|whose|and|or|$))/i;
//   const nameMatch = normalized.match(nameRegex);
//   if (nameMatch) {
//     const name = nameMatch[1].trim();
//     if (name) filters.push(`substringof('${esc(name)}',Name)`);
//   }

//   // city: matches "from X", "in X", "at X", "located in X"
//   const cityRegex = /\b(?:from|in|at|located\s+in)\s+([^\n\r]+?)(?=\s+(?:with|whose|named|name|in|from|and|or|$))/i;
//   // Note: 'in' is ambiguous with country; we'll add country detection too and keep both if present.
//   const cityMatch = normalized.match(cityRegex);
//   if (cityMatch) {
//     const city = cityMatch[1].trim();
//     if (city) filters.push(`substringof('${esc(city)}',City)`);
//   }

//   // country: explicit "in <country>" but only if the matched token looks like a country (we'll accept words longer than 2 chars)
//   // To avoid capturing "in pune" as country when city detection already took it, we'll allow duplication - OData `and` will still work.
//   const countryRegex = /\b(?:in|in the country of)\s+([^\n\r]+?)(?=\s+(?:from|with|whose|name|named|and|or|$))/i;
//   const countryMatch = normalized.match(countryRegex);
//   if (countryMatch) {
//     const country = countryMatch[1].trim();
//     if (country) filters.push(`substringof('${esc(country)}',Country)`);
//   }

//   // Customer id/number detection (digits)
//   const custNumRegex = /\bcustomer(?:\s+(?:id|number|no|code))?\s*[:#]?\s*([0-9]+)/i;
//   const custNumMatch = normalized.match(custNumRegex);
//   if (custNumMatch) {
//     const id = custNumMatch[1].trim();
//     if (id) filters.push(`Customer eq '${esc(id)}'`);
//   }

//   // --- If nothing or too little detected, fallback to broad full-text across fields ---
//   // But we should still merge uncovered words into fallback terms.
//   if (filters.length === 0) {
//     // fallback: split on spaces, ignore very common stopwords
//     const stopwords = new Set(['find','show','give','customers','customer','all','from','in','with','name','named','the','for','who','whose','where','and','or']);
//     const terms = normalized.split(/\s+/).filter(t => t && !stopwords.has(t));
//     if (terms.length > 0) {
//       const basicFilters = terms.map(t =>
//         `(substringof('${esc(t)}',Customer) or substringof('${esc(t)}',Name) or substringof('${esc(t)}',City) or substringof('${esc(t)}',Country))`
//       );
//       filters.push(basicFilters.join(' and '));
//     } else {
//       // no meaningful terms: empty filter => return blank (or you can return a filter that returns nothing)
//       return '';
//     }
//   }

//   // Join all conditions with and → all must match
//   const finalFilter = filters.join(' and ');
//   console.log('parseNaturalQuery(', queryRaw, ') ->', finalFilter);
//   return finalFilter;
// }

/** Natural language to OData filter parser (robust version) */
  parseNaturalQuery(queryRaw: string): string {
    if (!queryRaw || !queryRaw.trim()) return '';

    const query = queryRaw.trim();
    const normalized = query.replace(/\s+/g, ' ').replace(/[.,;!?]$/,'').toLowerCase();
    const filters: string[] = [];
    const esc = (s: string) => s.replace(/'/g, "''");

    const nameRegex = /\b(?:with\s+name|whose\s+name(?:\s+is)?|name(?:\s+is|\s+like|\s+equals|\s+)?|named)\s+([^\n\r]+?)(?=\s+(?:from|in|at|with|whose|and|or|$))/i;
    const cityRegex = /\b(?:from|in|at|located\s+in)\s+([^\n\r]+?)(?=\s+(?:with|whose|named|name|in|from|and|or|$))/i;
    const countryRegex = /\b(?:in|in the country of)\s+([^\n\r]+?)(?=\s+(?:from|with|whose|name|named|and|or|$))/i;
    const custNumRegex = /\bcustomer(?:\s+(?:id|number|no|code))?\s*[:#]?\s*([0-9]+)/i;

    const nameMatch = normalized.match(nameRegex);
    if (nameMatch) filters.push(`substringof('${esc(nameMatch[1].trim())}',Name)`);

    const cityMatch = normalized.match(cityRegex);
    if (cityMatch) filters.push(`substringof('${esc(cityMatch[1].trim())}',City)`);

    const countryMatch = normalized.match(countryRegex);
    if (countryMatch) filters.push(`substringof('${esc(countryMatch[1].trim())}',Country)`);

    const custNumMatch = normalized.match(custNumRegex);
    if (custNumMatch) filters.push(`Customer eq '${esc(custNumMatch[1].trim())}'`);

    if (filters.length === 0) {
      const stopwords = new Set(['find','show','give','customers','customer','all','from','in','with','name','named','the','for','who','whose','where','and','or','id','number']);
      const terms = normalized.split(/\s+/).filter(t => t && !stopwords.has(t));
      if (terms.length > 0) {
        const basicFilters = terms.map(t =>
          `(substringof('${esc(t)}',Customer) or substringof('${esc(t)}',Name) or substringof('${esc(t)}',City) or substringof('${esc(t)}',Country))`
        );
        filters.push(basicFilters.join(' and '));
      } else {
        return '';
      }
    }

    const finalFilter = filters.join(' and ');
    console.log('parseNaturalQuery ->', finalFilter);
    return finalFilter;
  }



  // ENd fores natural language model impl ***********************************************
  // fores end ))))))00000000000000000000000000000000000000000000000000000000000000

  fetchCustomer(customerNumber: string) {
    console.log("1st number",customerNumber);
    if (!customerNumber.trim()) {
      this.errorMessage = 'Please enter a valid Customer Number';
      return;
    }

    this.dataService.getCustomerByNumber(customerNumber).subscribe({
      next: (response: any) => {
        this.customerData = response.d.results; // SAP OData format
        this.errorMessage = '';
        // Prepare text for speaking
      if (this.customerData.length > 0) {
        let speechText = `I found ${this.customerData.length} customer${this.customerData.length > 1 ? 's' : ''}. `;
        this.customerData.forEach((c:any) => {
          const createdDate = this.convertSapDateToSpeech(c.CreatedOn);
          speechText += `Customer Number ${c.CustomerNumber} Name ${c.CustomerName} from ${c.City}, ${c.Country}, created on ${createdDate}. `;
        });
        this.speak(speechText);
      } else {
        this.speak('No customer data found.');
      }
      },
      error: (err) => {
        console.error('Error fetching customer:', err);
        this.errorMessage = 'Failed to fetch customer data';
        this.customerData = [];
        this.speak(this.errorMessage);
      }
    });
    // if (this.customerData.length > 0) {
    //   let speechText = `I found ${this.customerData.length} customer${this.customerData.length > 1 ? 's' : ''}. `;
    //   this.customerData.forEach((c:any) => {
    //     speechText += `Customer Number ${c.CustomerNumber}: ${c.CustomerName} from ${c.City}, created on ${c.CreatedOn}. `;
    //   });
    //   this.speak(speechText);
    // } else {
    //   this.speak("Sorry, no results found.");
    // }
  }

  onSearch() {
    // this.fetchCustomer(this.customerNumber);
    this.searchGlobally(this.customerNumber);
  }


  searchGlobally(searchQuery: string) {
    console.log("queryyyy",searchQuery);
    if (!searchQuery.trim()) {
      this.errorMessage = 'Please enter a valid Customer';
      return;
    }
    console.log("queryyyy33333333333333333333",searchQuery);
    this.dataService.getGlobalSearch(searchQuery).subscribe({
      next: (res: any) => {
        this.customerData = res?.d?.results || [];
        console.log('Results:', this.results);
        this.isSpeaking = true;
         // Prepare text for speaking
      if (this.customerData.length > 0) {
        let speechText = `I found ${this.customerData.length} customer${this.customerData.length > 1 ? 's' : ''}. `;
        this.customerData.forEach((c:any) => {
          const createdDate = this.convertSapDateToSpeech(c.CreatedOn);
          speechText += `Customer Number ${c.CustomerNumber} Name ${c.CustomerName} from ${c.City}, ${c.Country}, created on ${createdDate}. `;
        });
        this.speak(speechText);
      } else {
        this.speak('No customer data found.');
      }
      },
      error: (err) => {
        console.error('Error fetching customer:', err);
        this.errorMessage = 'Failed to fetch customer data';
        this.customerData = [];
        this.speak(this.errorMessage);
      }
    });
  }

//   getCustomerData() {
//     this.customerNumber='1100000001';
//   if (!this.customerNumber.trim()) {
//     this.errorMessage = 'Please enter a valid Customer Number';
//     return;
//   }

//   this.dataService.getCustomerByNumber(this.customerNumber).subscribe({
//     next: (data) => {
//       console.log('SAP Response:', data);
//       const results = data?.d?.results || [];

//       // Transform SAP data into your table format
//       this.results = results.map((item: any, index: number) => ({
//         id: item.CustomerNumber,
//         name: item.CustomerName,
//         city: item.City,
//         createdAt: this.formatSapDate(item.CreatedOn)
//       }));

//       this.errorMessage = this.results.length ? '' : 'No customer data found';
//     },
//     error: (err) => {
//       console.error('Error fetching customer data:', err);
//       this.errorMessage = 'Error fetching customer data';
//     }
//   });
// }
convertSapDate(sapDate: string): string {
  if (!sapDate) return '';
  // Extract the number inside /Date(...)
  const timestamp = parseInt(sapDate.replace(/\/Date\((\d+)\)\//, '$1'), 10);
  const date = new Date(timestamp);

  // Format as DD-MM-YYYY or any format you like
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0'); // Months are 0-based
  const year = date.getFullYear();

  return `${day}-${month}-${year}`;
}

convertSapDateToSpeech(sapDate: string): string {
  if (!sapDate) return '';
  const timestamp = parseInt(sapDate.replace(/\/Date\((\d+)\)\//, '$1'), 10);
  const date = new Date(timestamp);

  const day = date.getDate();
  const year = date.getFullYear();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const month = monthNames[date.getMonth()]; // 0-based months

  return `${day} ${month} ${year}`; // Example: "17 December 2024"
}


async startListening() {
  console.log('Mic button clicked');

  if (Capacitor.isNativePlatform()) {
    try {
      // ✅ Check permissions
      const permission = await CapSpeechRecognition.checkPermissions();

      if (permission.speechRecognition !== 'granted') {
        const request = await CapSpeechRecognition.requestPermissions();
        if (request.speechRecognition !== 'granted') {
          console.warn('Permission denied');
          return;
        }
      }

      this.isListening = true;

      // ✅ Start listening
      const result = await CapSpeechRecognition.start({
        language: 'en-US',
        popup: false
      });

      if (result.matches?.length) {
        this.recognizedText = result.matches[0];
        console.log("Recognized (mobile):", this.recognizedText);
        this.searchTerm = this.recognizedText;
        this.onForesCustomerSearch();
      }

      this.isListening = false;

    } catch (e) {
      console.error('Speech recognition error (mobile):', e);
      this.isListening = false;
    }
  } else {
    // 🌐 Browser path
    if (this.recognition) {
      this.isListening = true;
      this.recognition.start();
      console.log("Recognition started in browser",this.searchTerm);
    } else {
      alert('Speech recognition not supported in this browser. Try Chrome.');
    }
  }
}

search() {
  const q = this.query.toLowerCase().trim();
  let results = [...this.customers];

  
  // -----------------------------
  // 1️⃣ Extract "latest N"
  const latestMatch = q.match(/latest\s+(\d+)/);
  let latestCount: number | null = latestMatch ? parseInt(latestMatch[1], 10) : null;

  const numberWords: { [key: string]: number } = {
  one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15,
  sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  twenty: 20, thirty: 30, forty: 40, fifty: 50,
  sixty: 60, seventy: 70, eighty: 80, ninety: 90
};

function parseNumberWords(text: string): number {
  const parts = text.toLowerCase().split(/\s+/);
  let total = 0;
  parts.forEach(p => {
    if (numberWords[p]) {
      total += numberWords[p];
    }
  });
  return total;
}

// Example usage
const latestWordMatch = q.match(/latest\s+([a-z\s]+)/i);
if (latestWordMatch) {
  latestCount = parseNumberWords(latestWordMatch[1].trim());
}



  // -----------------------------
  // 2️⃣ Extract ID
  const idMatch = q.match(/\bcustomer\s*(\d+)/);
  let targetId: number | null = idMatch ? parseInt(idMatch[1], 10) : null;

  // -----------------------------
  // 3️⃣ Extract Date (DD-MM-YYYY or YYYY-MM-DD)
  const dateMatch = q.match(/\d{2}-\d{2}-\d{4}|\d{4}-\d{2}-\d{2}/);
  let targetDate: string | null = dateMatch ? dateMatch[0] : null;

  // -----------------------------
  // 4️⃣ Extract City (after "from <city>")
  let city: string | null = null;
  const cityMatch = q.match(/from\s+([a-zA-Z]+)/);
  if (cityMatch) {
    city = cityMatch[1];
  }

  // -----------------------------
  
  // 5️⃣ Extract Name (after "name" or "named")
  let name: string | null = null;
  const nameMatch = q.match(/name(?:d)?\s+([a-zA-Z]+)/);
  if (nameMatch) {
    name = nameMatch[1];
  }

  // -----------------------------
  // 6️⃣ Apply filters
  if (targetId) {
    results = results.filter(c => c.id === targetId);
  }

  if (city) {
    results = results.filter(c => c.city.toLowerCase().includes(city!.toLowerCase()));
  }

  if (name) {
    results = results.filter(c => c.name.toLowerCase().includes(name!.toLowerCase()));
  }

  if (targetDate) {
    results = results.filter(c => c.createdAt.startsWith(targetDate));
  }

  if (latestCount) {
    results = results
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, latestCount);
  }


  // -----------------------------
  // 7️⃣ Global + Fuzzy search fallback
  if (!targetId && !city && !name && !targetDate && !latestCount) {
    const fuse = new Fuse(this.customers, {
      keys: ['id', 'name', 'city', 'createdAt'],
      threshold: 0.4, // fuzziness level
    });

    results = fuse.search(q).map(res => res.item);

    // If Fuse finds nothing, try a simple global contains search
    if (results.length === 0) {
      results = this.customers.filter(c =>
        Object.values(c).some((val:any)=>
          val.toString().toLowerCase().includes(q)
        )
      );
    }
  }

  this.results = results;
  console.log("resulttt recorddddd",this.results);
  this.isSpeaking = true;
// 🗣️ Speak results
if (this.results.length > 0) {
  let speechText = `I found ${this.results.length} customer${this.results.length > 1 ? 's' : ''}. `;
  this.results.forEach(c => {
    speechText += `Customer ${c.id}: ${c.name} from ${c.city}, created on ${c.createdAt}. `;
  });
  this.speak(speechText);
} else {
  this.speak("Sorry, no results found.");
}
}

speak(text: string) {
  if (!text) return;

  const synth = window.speechSynthesis;

  // Split the text into sentences for proper queueing
  const sentences = text.match(/[^\.!\?]+[\.!\?]?/g) || [text];

  function getFemaleVoice() {
    const voices = synth.getVoices();
    return voices.find(v => v.name.toLowerCase().includes('female')) || voices[0];
  }

  function speakQueue(index: number) {
    if (index >= sentences.length) return;

    const utterance = new SpeechSynthesisUtterance(sentences[index].trim());
    const voice = getFemaleVoice();

    utterance.voice = voice;
    utterance.lang = voice.lang || 'en-US';
    utterance.rate = 1;
    utterance.pitch = 1;

    utterance.onend = () => speakQueue(index + 1);
    synth.speak(utterance);
  }

  if (synth.getVoices().length > 0) {
    speakQueue(0);
  } else {
    synth.onvoiceschanged = () => speakQueue(0);
  }
}


// speak(text: string) {
//   if (!text) return;

//   this.isSpeaking = true; // show the div

//   try {
//     if (Capacitor.isNativePlatform()) {
//       // Native TTS
//       TextToSpeech.speak({ text: text, lang: 'hi-IN', rate: 1.0 })  //hi-IN en-US
//         .then(() => {
//           this.ngZone.run(() => {
//             this.isSpeaking = false; // hide after speaking
//           });
//         })
//         .catch(err => {
//           console.error('TTS error (native):', err);
//           this.ngZone.run(() => { this.isSpeaking = false; });
//         });
//     } else {
//       // Browser fallback
//       const utterance = new SpeechSynthesisUtterance(text);
//       utterance.lang = 'en-US';
//       utterance.rate = 1.0;

//       utterance.onend = () => {
//         this.ngZone.run(() => {
//           this.isSpeaking = false; // hide after speaking
//         });
//       };

//       speechSynthesis.speak(utterance);
//     }
//   } catch (e) {
//     console.error('Text-to-speech error:', e);
//     this.ngZone.run(() => { this.isSpeaking = false; });
//   }
// }



// Unified stop method
stopSpeaking() {
    try {
      if (Capacitor.isNativePlatform()) {
        TextToSpeech.stop(); // Stop on mobile (Capacitor)
      } else if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel(); // Stop on web
      }
    } catch (e) {
      console.error('Text-to-speech stop error:', e);
    }

    this.isSpeaking = false; // Update UI and logic
  }
  // stopSpeaking() {
  //   try {
  //     if (Capacitor.isNativePlatform()) {
  //       TextToSpeech.stop(); // stop on mobile
  //     } else if ('speechSynthesis' in window) {
  //       window.speechSynthesis.cancel(); // stop on web
  //     }
  //   } catch (e) {
  //     console.error('Text-to-speech stop error:', e);
  //   }
  //   this.isSpeaking = false; // update UI
  // }
repeatResults(): void {
  if (this.results.length > 0) {
    const names = this.results.map(r => r.name).join(', ');
    this.speak(`Repeating results. ${names}`);
  } else {
    this.speak("No results to repeat.");
  }
}


  


}
