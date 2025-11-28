import { CommonModule } from '@angular/common';
import { Component, NgZone, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import Fuse from 'fuse.js';
import { DataService } from '../../services/data.service';
import { ForesService } from '../../services/fores.service';
import { HttpClient } from '@angular/common/http';

declare var SpeechRecognition: any;
declare var webkitSpeechRecognition: any;

@Component({
  selector: 'app-fores-test',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './fores-test.component.html',
  styleUrls: ['./fores-test.component.css']
})
export class ForesTestComponent implements OnInit {

  // ---------------------------
  // UI / State variables
  // ---------------------------
  searchTerm: string = '';
  query: string = '';
  results: any[] = [];
  customers: any[] = [];
  recognizedText: string = '';
  isListening: boolean = false;
  isSpeaking: boolean = false;
  error: string | null = null;
  errorMessage: string = '';
  loading = false;
  customerData: any;

  // ---------------------------
  // Speech
  // ---------------------------
  recognition: any;
  voices: SpeechSynthesisVoice[] = [];

  constructor(private ngZone: NgZone, private dataService: DataService, private foresService: ForesService,private http:HttpClient) {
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
    this.preloadVoices();
  }


  // test
//   speak(text: string) {
//   if (!text) return;
  
//   const synth = window.speechSynthesis;
  
//   function getFemaleVoice() {
//     const voices = synth.getVoices();
//     return voices.find(v => v.name.toLowerCase().includes('female')) || voices[0];
//   }

//   function speakNow() {
//     const voice = getFemaleVoice();
//     const utterance = new SpeechSynthesisUtterance(text);
//     utterance.voice = voice;
//     utterance.lang = voice.lang || 'en-US';
//     utterance.rate = 1;
//     utterance.pitch = 1;
//     utterance.onend = () => console.log('Speech finished');
//     synth.speak(utterance);
//   }

//   if (synth.getVoices().length > 0) {
//     speakNow();
//   } else {
//     synth.onvoiceschanged = speakNow;
//   }
// }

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


  // ---------------------------
  // Browser-only TTS
  // ---------------------------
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

//   speak(text:any) {
//   if (!text) return;
  
//   const synth = window.speechSynthesis;
  
//   function getFemaleVoice() {
//     const voices = synth.getVoices();
//     return voices.find(v => v.name.toLowerCase().includes('female')) || voices[0];
//   }

//   function speakNow() {
//     const voice = getFemaleVoice();
//     const utterance = new SpeechSynthesisUtterance(text);
//     utterance.voice = voice;
//     utterance.lang = voice.lang || 'en-US';
//     utterance.rate = 1;
//     utterance.pitch = 1;
//     utterance.onend = () => console.log('Speech finished');
//     synth.speak(utterance);
//   }

//   if (synth.getVoices().length > 0) {
//     speakNow();
//   } else {
//     synth.onvoiceschanged = speakNow;
//   }
// }



// async speak(text: string) {
//   if (!text) return;
//   this.isSpeaking = true;

//   if (!('speechSynthesis' in window)) {
//     console.warn('Speech Synthesis not supported.');
//     this.isSpeaking = false;
//     return;
//   }

//   try {
//     const voice = await this.getFemaleVoice(); // wait for female voice

//     const utterance = new SpeechSynthesisUtterance(text);
//     utterance.voice = voice;
//     utterance.lang = voice.lang || 'en-US';
//     utterance.rate = 1;
//     utterance.pitch = 1;

//     utterance.onend = () => {
//       this.ngZone.run(() => (this.isSpeaking = false));
//     };

//     window.speechSynthesis.speak(utterance);
//   } catch (err) {
//     console.error('TTS error:', err);
//     this.isSpeaking = false;
//   }
// }



  stopSpeaking() {
    window.speechSynthesis.cancel();
    this.isSpeaking = false;
  }

  // ---------------------------
  // Browser-only Speech Recognition
  // ---------------------------
  startListening() {
    if (this.recognition) {
      this.isListening = true;
      this.recognition.start();
      console.log('Recognition started in browser');
    } else {
      alert('Speech recognition not supported in this browser. Try Chrome.');
    }
  }

  // ---------------------------
  // Customer search logic
  // ---------------------------
  // onForesCustomerSearch(): void {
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
  //       console.log('Results:', this.results);

  //       if (this.results.length > 0) {
  //         let speechText = `I found ${this.results.length} customer${this.results.length > 1 ? 's' : ''}. `;
  //         this.results.forEach((c: any) => {
  //           speechText += `Customer Number ${c.Customer} Name ${c.Name} from ${c.City}, ${c.Country}. `;
  //         });
  //         this.speak(speechText);
  //       } else {
  //         this.speak('No customer data found.');
  //       }
  //     },
  //     error: (err) => {
  //       this.loading = false;
  //       console.error(err);
  //       this.errorMessage = 'Failed to fetch customer data';
  //       this.customerData = [];
  //       this.speak(this.errorMessage);
  //     }
  //   });
  // }

  // new
 onForesCustomerSearch(): void {
      console.log("button click 11",this.searchTerm);
    if (!this.searchTerm.trim()) {
      this.error = 'Please enter a search keyword';
      return;
    }

    this.loading = true;
    this.error = null;

    this.foresService.getCustomersBySearch(this.searchTerm).subscribe({
      next: (response) => {
        this.loading = false;
        this.results = response?.d?.results || [];
        console.log("resulttttt click 2222",this.results);
         this.isSpeaking = true;
         // Prepare text for speaking
      if (this.results.length > 0) {
        let speechText = `I found ${this.results.length} customer based on the Name City  ${this.results.length > 1 ? 's' : ''}. `;
        this.results.forEach((c:any) => {
          // const createdDate = this.convertSapDateToSpeech(c.CreatedOn);
          speechText += `Customer Number ${c.Customer} Name ${c.Name} from ${c.City}, ${c.Country} `;
        });
        console.log("speach testtttt",speechText);
        this.speak(speechText);
      } else {
        this.speak('No customer data found.');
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


  // ---------------------------
  // Utility: Convert SAP Date for speech
  // ---------------------------

  getFemaleVoice(): Promise<SpeechSynthesisVoice> {
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    let voices = synth.getVoices();

    const pickVoice = () => {
      voices = synth.getVoices();
      if (voices.length > 0) {
        // Try to find Google UK English Female first
        const femaleVoice =
          voices.find(v => v.name.toLowerCase().includes('google uk english female')) ||
          voices.find(v => v.name.toLowerCase().includes('female')) ||
          voices[0]; // fallback
        resolve(femaleVoice);
      } else {
        // Retry after short delay if voices not loaded yet
        setTimeout(pickVoice, 100);
      }
    };

    pickVoice();

    // Also listen to voiceschanged event just in case
    synth.onvoiceschanged = pickVoice;
  });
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
    const month = monthNames[date.getMonth()];

    return `${day} ${month} ${year}`;
  }

  // ---------------------------
  // Repeat results
  // ---------------------------
  repeatResults(): void {
    if (this.results.length > 0) {
      const names = this.results.map(r => r.Name || r.name).join(', ');
      this.speak(`Repeating results. ${names}`);
    } else {
      this.speak('No results to repeat.');
    }
  }

}
