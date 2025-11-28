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


// declare module '@capacitor-community/speech-recognition' {
//   export const SpeechRecognition: any;
// }


declare var SpeechRecognition: any;
declare var webkitSpeechRecognition: any;

@Component({
  selector: 'app-get-customer',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './get-customer.component.html',
  styleUrl: './get-customer.component.css'
})
export class GetCustomerComponent implements OnInit {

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
  

  
 constructor(private ngZone: NgZone,private dataService:DataService,private http:HttpClient) {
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
        this.customerNumber = transcript;
        this.isListening = false;
        console.log('Recognized (web):', transcript);
        this.onSearch();
      });
    };

    this.recognition.onerror = (event: any) => {
      console.error('Speech recognition error (web):', event.error);
      this.ngZone.run(() => (this.isListening = false));
    };
  }
}


  ngOnInit(): void {

    
  }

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
        // console.log('Results:', this.results);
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
        this.customerNumber = this.recognizedText;
        this.onSearch();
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
      console.log("Recognition started in browser",this.customerNumber);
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

  this.isSpeaking = true; // show the div

  try {
    if (Capacitor.isNativePlatform()) {
      // Native TTS
      TextToSpeech.speak({ text: text, lang: 'en-US', rate: 1.0 })
        .then(() => {
          this.ngZone.run(() => {
            this.isSpeaking = false; // hide after speaking
          });
        })
        .catch(err => {
          console.error('TTS error (native):', err);
          this.ngZone.run(() => { this.isSpeaking = false; });
        });
    } else {
      // Browser fallback
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 1.0;

      utterance.onend = () => {
        this.ngZone.run(() => {
          this.isSpeaking = false; // hide after speaking
        });
      };

      speechSynthesis.speak(utterance);
    }
  } catch (e) {
    console.error('Text-to-speech error:', e);
    this.ngZone.run(() => { this.isSpeaking = false; });
  }
}

// speak(text: string) {
//     if (!text) return;

//     try {
//       // Check if running on a native mobile platform
//       if (Capacitor.isNativePlatform()) {
//         TextToSpeech.speak({ text: text, lang: 'en-US', rate: 1.0 });
//       } else {
//         // Browser fallback using Web Speech API
//         const utterance = new SpeechSynthesisUtterance(text);
//         utterance.lang = 'en-US';
//         utterance.rate = 1.0;
//         speechSynthesis.speak(utterance);
//       }
//     } catch (e) {
//       console.error('Text-to-speech error:', e);
//     }
//   }


// Unified stop method
  stopSpeaking() {
    try {
      if (Capacitor.isNativePlatform()) {
        TextToSpeech.stop(); // stop on mobile
      } else if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel(); // stop on web
      }
    } catch (e) {
      console.error('Text-to-speech stop error:', e);
    }
    this.isSpeaking = false; // update UI
  }
repeatResults(): void {
  if (this.results.length > 0) {
    const names = this.results.map(r => r.name).join(', ');
    this.speak(`Repeating results. ${names}`);
  } else {
    this.speak("No results to repeat.");
  }
}


  


}
