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


// declare module '@capacitor-community/speech-recognition' {
//   export const SpeechRecognition: any;
// }


declare var SpeechRecognition: any;
declare var webkitSpeechRecognition: any;

@Component({
  selector: 'app-scan-dashboard',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './scan-dashboard.component.html',
  styleUrl: './scan-dashboard.component.css'
})
export class ScanDashboardComponent implements OnInit {
  results: any[] = [];
  query: string = '';
  customers : any[] = [];
  recognition: any; // SpeechRecognition instance
isListening: boolean = false;
isSpeaking = false;  // flag for UI

  recognizedText = '';
  

  
 constructor(private ngZone: NgZone) {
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
        this.query = transcript;
        this.isListening = false;
        console.log('Recognized (web):', transcript);
        this.search();
      });
    };

    this.recognition.onerror = (event: any) => {
      console.error('Speech recognition error (web):', event.error);
      this.ngZone.run(() => (this.isListening = false));
    };
  }
}


  ngOnInit(): void {

    this.customers = [
  { id: 1, name: 'John Doe', city: 'Pune', createdAt: '2023-08-01' },
  { id: 2, name: 'Jane Smith', city: 'Mumbai', createdAt: '2023-08-05' },
  { id: 3, name: 'Amit Sharma', city: 'Pune', createdAt: '2023-08-10' },
  { id: 4, name: 'Sneha Patil', city: 'Bangalore', createdAt: '2023-08-12' },
  { id: 5, name: 'Rahul Jain', city: 'Delhi', createdAt: '2023-08-14' },
  { id: 6, name: 'Meena Iyer', city: 'Chennai', createdAt: '2023-08-20' },
  { id: 7, name: 'Vikas Gupta', city: 'Pune', createdAt: '2023-08-21' },
  { id: 8, name: 'Neha Reddy', city: 'Hyderabad', createdAt: '2023-08-25' },
  { id: 9, name: 'Karan Singh', city: 'Pune', createdAt: '2023-08-27' },
  { id: 10, name: 'Rohit Verma', city: 'Mumbai', createdAt: '2023-08-30' },
  { id: 11, name: 'Abhay Desai', city: 'Ahmedabad', createdAt: '2023-09-01' },
  { id: 12, name: 'Bhavna Joshi', city: 'Surat', createdAt: '2023-09-03' },
  { id: 13, name: 'Chirag Mehta', city: 'Pune', createdAt: '2023-09-06' },
  { id: 14, name: 'Divya Upreti', city: 'Lucknow', createdAt: '2023-09-08' },
  { id: 15, name: 'Esha Kapoor', city: 'Delhi', createdAt: '2023-09-10' },
  { id: 16, name: 'Faisal Khan', city: 'Kolkata', createdAt: '2023-09-12' },
  { id: 17, name: 'Geeta Menon', city: 'Chennai', createdAt: '2023-09-15' },
  { id: 18, name: 'Harshit Sinha', city: 'Bangalore', createdAt: '2023-09-18' },
  { id: 19, name: 'Isha Rathi', city: 'Jaipur', createdAt: '2023-09-20' },
  { id: 20, name: 'Jayant Dubey', city: 'Indore', createdAt: '2023-09-22' },
  { id: 21, name: 'Kriti Rao', city: 'Pune', createdAt: '2023-09-25' },
  { id: 22, name: 'Lalit Dutta', city: 'Ranchi', createdAt: '2023-09-27' },
  { id: 23, name: 'Monika Singh', city: 'Mumbai', createdAt: '2023-09-29' },
  { id: 24, name: 'Nikhil Patel', city: 'Ahmedabad', createdAt: '2023-09-30' },
  { id: 25, name: 'Omkar Joshi', city: 'Surat', createdAt: '2023-10-02' },
  { id: 26, name: 'Priya Nair', city: 'Hyderabad', createdAt: '2023-10-04' },
  { id: 27, name: 'Quasar Ali', city: 'Bangalore', createdAt: '2023-10-07' },
  { id: 28, name: 'Ritika Sharma', city: 'Delhi', createdAt: '2023-10-09' },
  { id: 29, name: 'Sahil Agarwal', city: 'Kolkata', createdAt: '2023-10-11' },
  { id: 30, name: 'Tarun Grover', city: 'Pune', createdAt: '2023-10-13' }
];


// 👂 Initialize SpeechRecognition
    // const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    // if (SpeechRecognition) {
    //   this.recognition = new SpeechRecognition();
    //   this.recognition.lang = 'en-IN'; // or "en-US"
    //   this.recognition.interimResults = false;
    //   this.recognition.maxAlternatives = 1;

    //   // When speech is recognized
    //   this.recognition.onresult = (event: any) => {
    //     const transcript = event.results[0][0].transcript;
    //     console.log('Voice input:', transcript);
    //     this.ngZone.run(() => {
    //       this.query = transcript; // set input text
    //       this.search(); // run search automatically
    //     });
    //   };

    //   // Reset listening state
    //   this.recognition.onend = () => {
    //     this.ngZone.run(() => {
    //       this.isListening = false;
    //     });
    //   };
    // }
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
        this.query = this.recognizedText;
        this.search();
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
      console.log("Recognition started in browser");
    } else {
      alert('Speech recognition not supported in this browser. Try Chrome.');
    }
  }
}


// async startListening() {
//   console.log('Mic button clicked');
//   if (Capacitor.isNativePlatform()) {
//     // ✅ Native mobile path
//     try {
//       // ✅ Check permission
//       let hasPermission = await SpeechRecognition.hasPermission();
//       if (!hasPermission.permission) {
//         hasPermission = await SpeechRecognition.requestPermission();
//         if (!hasPermission.permission) {
//           console.warn('Permission denied');
//           return;
//         }
//       }

//       this.isListening = true;

//       // ✅ Start listening
//       const result = await SpeechRecognition.start({
//         language: 'en-US',
//         popup: false
//       });

//       // ✅ Handle recognized text
//       if (result && result.matches && result.matches.length > 0) {
//         this.recognizedText = result.matches[0];
//         console.log("speeechhhhhhhhh",this.recognizedText);
//       }
//     } catch (e) {
//       console.error('Speech recognition error:', e);
//       this.isListening = false;
//     }
//   } else {
//     // 🌐 Browser path
//     if (this.recognition) {
//       this.isListening = true;
//       this.recognition.start();
//       console.log("nrooooooooooooooo");
//     } else {
//       alert('Speech recognition not supported in this browser. Try Chrome.');
//     }
//   }
// }


// startListening() {
//     if (this.recognition) {
//       this.isListening = true;
//       this.recognition.start();
//     } else {
//       alert('Speech recognition not supported in this browser. Try Chrome.');
//     }
//   }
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
  // 7️⃣ If nothing matched → fallback global search
  // if (results.length === 0) {
  //   results = this.customers.filter(c =>
  //     Object.values(c).some((val:any) => val.toString().toLowerCase().includes(q))
  //   );
  // }
  // -----------------------------
  // 7️⃣ Fallback global search (works for "john", "patil", "mumbai", "2023")
  // if (!targetId && !city && !name && !targetDate && !latestCount) {
  //   results = this.customers.filter(c =>
  //     Object.values(c).some((val:any) =>
  //       val.toString().toLowerCase().includes(q)
  //     )
  //   );
  // }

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

    try {
      // Check if running on a native mobile platform
      if (Capacitor.isNativePlatform()) {
        TextToSpeech.speak({ text: text, lang: 'en-US', rate: 1.0 });
      } else {
        // Browser fallback using Web Speech API
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = 1.0;
        speechSynthesis.speak(utterance);
      }
    } catch (e) {
      console.error('Text-to-speech error:', e);
    }
  }

// speak(text: string): void {
//   if ('speechSynthesis' in window) {
//     // stop old speech
//     window.speechSynthesis.cancel();

//     const utterance = new SpeechSynthesisUtterance(text);
//     utterance.lang = 'en-US';
//     utterance.rate = 1;
//     utterance.pitch = 1;

//     // 🔔 mark speaking started
//     utterance.onstart = () => {
//       this.isSpeaking = true;
//     };

//     // 🔔 mark speaking ended or cancelled
//     utterance.onend = () => {
//       this.isSpeaking = false;
//     };
//     utterance.onerror = () => {
//       this.isSpeaking = false;
//     };

//     window.speechSynthesis.speak(utterance);
//   }
// }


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
// stopSpeaking(): void {
//   if ('speechSynthesis' in window) {
//     window.speechSynthesis.cancel();
//     this.isSpeaking = false; // update UI
//   }
// }
// speak(text: string): void {
//   if ('speechSynthesis' in window) {
//     // 🛑 Stop any previous speech
//     window.speechSynthesis.cancel();

//     const utterance = new SpeechSynthesisUtterance(text);
//     utterance.lang = 'hi-IN';  // Language
//     utterance.rate = 1;        // Speed
//     utterance.pitch = 1;       // Pitch
//     window.speechSynthesis.speak(utterance);
//   } else {
//     console.warn('Speech Synthesis not supported in this browser.');
//   }
// }

// speak(text: string): void {
//   if ('speechSynthesis' in window) {
//     const utterance = new SpeechSynthesisUtterance(text);
//     utterance.lang = 'en-US';  // You can set language (hi-IN for Hindi, etc.)
//     utterance.rate = 1;        // Speed (0.5 = slow, 1 = normal, 2 = fast)
//     utterance.pitch = 1;       // Voice pitch
//     window.speechSynthesis.speak(utterance);
//   } else {
//     console.warn('Speech Synthesis not supported in this browser.');
//   }
// }
repeatResults(): void {
  if (this.results.length > 0) {
    const names = this.results.map(r => r.name).join(', ');
    this.speak(`Repeating results. ${names}`);
  } else {
    this.speak("No results to repeat.");
  }
}

  
// search() {
//   const q = this.query.toLowerCase().trim();
//   let results = [...this.customers]; // start with all customers

//   // -------------------------------
//   // 1️⃣ Extract Name
//   let name: string | null = null;
//   const nameMatch = q.match(/name\s+([a-z]+)/i);
//   if (nameMatch) {
//     name = nameMatch[1].toLowerCase();
//   }

//   // -------------------------------
//   // 2️⃣ Extract City
//   let cities: string[] = [];

//   // Case 1: 'from'
//   if (q.includes('from')) {
//     cities = q
//       .split('from')[1]
//       .split(/and|,|or/)
//       .map(c => c.trim().toLowerCase())
//       .filter(c => c.length > 0);
//   } else {
//     // Case 2: 'only' or 'city'
//     const cityMatch = q.match(/(?:only|city)\s+([a-zA-Z]+)/g);
//     if (cityMatch) {
//       cities = cityMatch.map(m => m.split(' ')[1].toLowerCase());
//     }
//   }

//   // Case 3: fallback to match city names directly from query
//   if (cities.length === 0) {
//     const possibleCities = this.customers.map(c => c.city.toLowerCase());
//     cities = possibleCities.filter(city => q.includes(city));
//   }

//   // -------------------------------
//   // 3️⃣ Extract Date (DD-MM-YYYY)
//   let targetDate: string | null = null;
//   const dateMatch = q.match(/\d{2}-\d{2}-\d{4}/);
//   if (dateMatch) {
//     targetDate = dateMatch[0];
//   }

//   // -------------------------------
//   // 4️⃣ Extract Latest N
//   let latestCount: number | null = null;
//   const latestMatch = q.match(/latest\s+(\d+)/);
//   if (latestMatch) {
//     latestCount = parseInt(latestMatch[1], 10);
//   }

//   // -------------------------------
//   // 5️⃣ Extract ID
//   let targetId: number | null = null;
//   const idMatch = q.match(/\bid\s*(\d+)/);
//   if (idMatch) {
//     targetId = parseInt(idMatch[1], 10);
//   }

//   // -------------------------------
//   // 6️⃣ Apply filters step by step
//   if (name) {
//     results = results.filter(c => c.name.toLowerCase().includes(name!));
//   }

//   if (cities.length > 0) {
//     results = results.filter(c => cities.includes(c.city.toLowerCase()));
//   }

//   if (targetDate) {
//     results = results.filter(c => c.createdAt === targetDate);
//   }

//   if (targetId) {
//     results = results.filter(c => c.id === targetId);
//   }

//   // -------------------------------
//   // 7️⃣ Apply latest N filter
//   if (latestCount) {
//     results = results
//       .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
//       .slice(0, latestCount);
//   }

//   // -------------------------------
//   // 8️⃣ Fallback: if query contains any text that matches name or city
//   if (!name && cities.length === 0 && !targetDate && !targetId && !latestCount) {
//     results = results.filter(c => 
//       c.name.toLowerCase().includes(q) || 
//       c.city.toLowerCase().includes(q)
//     );
//   }

//   // -------------------------------
// // 4️⃣ Global search: match query across all fields
// if (!name && cities.length === 0 && !targetDate && !targetId && !latestCount) {
//   results = results.filter(c => 
//     Object.values(c).some(value => 
//       value !== null && value !== undefined && value.toString().toLowerCase().includes(q)
//     )
//   );
// }
// // Fallback: fuzzy natural search
//   const fuse = new Fuse(this.customers, {
//     keys: ['id', 'name', 'city', 'createdAt'],
//     threshold: 0.4,
//   });
//   results = fuse.search(q).map(res => res.item);


//   // -------------------------------
//   this.results = results;
// }


// search() {
//   const q = this.query.toLowerCase().trim();
//   let results = [...this.customers]; // start with all customers

//   // -------------------------------
//   // 1️⃣ Extract Name
//   let name: string | null = null;
//   const nameMatch = q.match(/name\s+([a-z]+)/i);
//   if (nameMatch) {
//     name = nameMatch[1].toLowerCase();
//   }

//   // -------------------------------
//   // 2️⃣ Extract City
//   let cities: string[] = [];

//   // Case 1: 'from'
//   if (q.includes('from')) {
//     cities = q
//       .split('from')[1]
//       .split(/and|,|or/)
//       .map(c => c.trim().toLowerCase())
//       .filter(c => c.length > 0);
//   } else {
//     // Case 2: 'only' or 'city'
//     const cityMatch = q.match(/(?:only|city)\s+([a-zA-Z]+)/g);
//     if (cityMatch) {
//       cities = cityMatch.map(m => m.split(' ')[1].toLowerCase());
//     }
//   }

//   // -------------------------------
//   // 3️⃣ Extract Date (DD-MM-YYYY)
//   let targetDate: string | null = null;
//   const dateMatch = q.match(/\d{2}-\d{2}-\d{4}/);
//   if (dateMatch) {
//     targetDate = dateMatch[0];
//   }

//   // -------------------------------
//   // 4️⃣ Extract Latest N
//   let latestCount: number | null = null;
//   const latestMatch = q.match(/latest\s+(\d+)/);
//   if (latestMatch) {
//     latestCount = parseInt(latestMatch[1], 10);
//   }

//   // -------------------------------
//   // 5️⃣ Extract ID
//   let targetId: number | null = null;
//   const idMatch = q.match(/\bid\s*(\d+)/);
//   if (idMatch) {
//     targetId = parseInt(idMatch[1], 10);
//   }

//   // -------------------------------
//   // 6️⃣ Apply filters step by step
//   if (name) {
//     results = results.filter(c => c.name.toLowerCase().includes(name!));
//   }

//   if (cities.length > 0) {
//     results = results.filter(c => cities.includes(c.city.toLowerCase()));
//   }

//   if (targetDate) {
//     results = results.filter(c => c.createdAt === targetDate);
//   }

//   if (targetId) {
//     results = results.filter(c => c.id === targetId);
//   }

//   // -------------------------------
//   // 7️⃣ Apply latest N filter
//   if (latestCount) {
//     results = results
//       .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
//       .slice(0, latestCount);
//   }

//   this.results = results;
// }

//   search() {
//   const q = this.query.toLowerCase().trim();
//   let results = [...this.customers]; // start with all customers

//   // -------------------------------
//   // 1. Extract name filter
//   let name: string | null = null;
//   const nameMatch = q.match(/name\s+([a-z]+)/i);
//   if (nameMatch) {
//     name = nameMatch[1].toLowerCase();
//   }

//   // -------------------------------
//   // 2. Extract city filter
//   let cities: string[] = [];
//   if (q.includes('from')) {
//     cities = q
//       .split('from')[1]        // everything after "from"
//       .split(/and|,|or/)       // split by multiple cities
//       .map(c => c.trim().toLowerCase())
//       .filter(c => c.length > 0);
//   }

//   // -------------------------------
//   // 3. Apply filters step by step
//   if (name) {
//     results = results.filter(c => c.name.toLowerCase().includes(name!));
//   }

//   if (cities.length > 0) {
//     results = results.filter(c => cities.includes(c.city.toLowerCase()));
//   }

//   // -------------------------------
//   // 4. Date filter
//   const dateMatch = q.match(/\d{2}-\d{2}-\d{4}/);
//   if (dateMatch) {
//     const targetDate = dateMatch[0];
//     results = results.filter(c => c.createdAt === targetDate);
//   }

//   // -------------------------------
//   // 5. Latest N customers
//   if (q.includes('latest')) {
//     const count = parseInt(q.match(/\d+/)?.[0] || '1', 10);
//     results = results
//       .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
//       .slice(0, count);
//   }

//   // -------------------------------
//   // 6. ID filter
//   if (q.includes('id')) {
//     const id = parseInt(q.match(/\d+/)?.[0] || '0', 10);
//     results = results.filter(c => c.id === id);
//   }

//   this.results = results;
// }

//   search() {
//   const q = this.query.toLowerCase().trim();
//   let results = [...this.customers]; // start with all customers

//   // 1. City filter
//   if (q.includes('from')) {
//     const cities = q
//       .replace('customers from', '')
//       .replace('customer from', '')
//       .split(/and|,|or/)  // split by multiple cities
//       .map(c => c.trim().toLowerCase())
//       .filter(c => c.length > 0);

//     results = results.filter(c => cities.includes(c.city.toLowerCase()));
//   }

//   // 2. Date filter (supports format dd-mm-yyyy)
//   const dateMatch = q.match(/\d{2}-\d{2}-\d{4}/);
//   if (dateMatch) {
//     const targetDate = dateMatch[0];
//     results = results.filter(c => c.createdAt === targetDate);
//   }

//   // 3. Latest N customers
//   if (q.includes('latest')) {
//     const count = parseInt(q.match(/\d+/)?.[0] || '1', 10);
//     results = results
//       .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
//       .slice(0, count);
//   }

//   // 4. ID filter
//   if (q.includes('id')) {
//     const id = parseInt(q.match(/\d+/)?.[0] || '0', 10);
//     results = results.filter(c => c.id === id);
//   }

//   // 5. Name filter
//   if (q.includes('name')) {
//     const name = q.replace('customer name', '').trim();
//     results = results.filter(c => c.name.toLowerCase().includes(name));
//   }

//   this.results = results;
// }


//   search() {
//   const q = this.query.toLowerCase().trim();

//   if (q.includes('latest')) {
//     // e.g. "latest 2 customers"
//     const count = parseInt(q.match(/\d+/)?.[0] || '1', 10);
//     this.results = [...this.customers]
//       .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
//       .slice(0, count);

//   } else if (q.includes('id')) {
//     // e.g. "customer with id 5"
//     const id = parseInt(q.match(/\d+/)?.[0] || '0', 10);
//     this.results = this.customers.filter(c => c.id === id);

//   } else if (q.includes('name')) {
//     // e.g. "customer name John"
//     const name = q.replace('customer name', '').trim();
//     this.results = this.customers.filter(c => c.name.toLowerCase().includes(name));

//   } else if (q.includes('from')) {
//     // e.g. "customer from mumbai and pune"
//     const cities = q
//       .replace('customers from', '')
//       .replace('customer from', '')
//       .split(/and|,|or/)  // split by and/or/comma
//       .map(c => c.trim().toLowerCase())
//       .filter(c => c.length > 0);

//     this.results = this.customers.filter(c => 
//       cities.includes(c.city.toLowerCase())
//     );

//   } else {
//     this.results = [];
//   }
// }

  // Main search processor
  // search() {
  //   const q = this.query.toLowerCase().trim();

  //   if (q.includes('latest')) {
  //     // e.g. "latest 2 customers"
  //     const count = parseInt(q.match(/\d+/)?.[0] || '1', 10);
  //     this.results = [...this.customers]
  //       .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  //       .slice(0, count);
  //   } else if (q.includes('id')) {
  //     // e.g. "customer with id 5"
  //     const id = parseInt(q.match(/\d+/)?.[0] || '0', 10);
  //     this.results = this.customers.filter(c => c.id === id);
  //   } else if (q.includes('name')) {
  //     // e.g. "customer name John"
  //     const name = q.replace('customer name', '').trim();
  //     this.results = this.customers.filter(c => c.name.toLowerCase().includes(name));
  //   } else if (q.includes('pune') || q.includes('mumbai') || q.includes('delhi')) {
  //     // e.g. "customers from Pune"
  //     const city = q.split(' ').pop() || '';
  //     this.results = this.customers.filter(c => c.city.toLowerCase() === city.toLowerCase());
  //   } else {
  //     this.results = [];
  //   }
  // }

  


}
