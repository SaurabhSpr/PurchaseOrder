import { Component, OnInit,NgZone  } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';   // ✅ Correct import
import { TableModule } from 'primeng/table';
import { DataService } from '../../services/data.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';


@Component({
  selector: 'app-po-main',
  standalone: true,
  imports: [CommonModule,FormsModule,DialogModule,ButtonModule,TableModule],
  templateUrl: './po-main.component.html',
  styleUrl: './po-main.component.css'
})
export class PoMainComponent implements OnInit {
  searchValue: string = '';
  selectedPO: any = null;
  showModal: boolean = false;
  visible: boolean = false;
  isListening = false;
  recognition: any;
  filteredDataa: any[] = [];
  filteredPoDataa: any[] = [];

  poList: any[] = [];
  filteredList: any[] = [];
  searchText: string = '';
  loading = false;
  errorMessage = '';

  wakeRecognition: any;
  commandRecognition: any;
  // pdfUrl: string | null = null;
  pdfUrl: SafeResourceUrl | null = null;
  csrfToken: string = '';
  sapCookie: string = ''; 
    // po-main.component.ts
  pageSize = 50;      // Number of records per page
  currentPage = 0;    // Current page index (0-based)
  totalRecords = 100; // If backend supports total count (optional)
  isModalOpen: boolean = false;
  canApprovePO: boolean = false;   // ✅ new flag for voice-approval readiness
  isSpeaking: boolean = false;

  roleStatusMap: any = {
    1: "", 
    2: "X", 
    3: "XX", 
    4: "XXX"
  };
commandActive = false;



  constructor(private ngZone: NgZone,private dataService:DataService,private sanitizer: DomSanitizer) {}

    showDialog() {
        this.visible = true;
    }

  poData = {
  "d": {
    "results": [
      {
        "__metadata": {
          "id": "https://server/sap/opu/odata/sap/Z_PO_SRV_SRV/ZPO_ODATA_STRSet('4500000001')",
          "uri": "https://server/sap/opu/odata/sap/Z_PO_SRV_SRV/ZPO_ODATA_STRSet('4500000001')",
          "type": "Z_PO_SRV_SRV.ZPO_ODATA_STR"
        },
        "Ebeln": "4500000001",
        "Bukrs": "1000",
        "Ekorg": "1000",
        "Ekgrp": "001",
        "Lifnr": "VEND1001",
        "Bedat": "2025-10-20T00:00:00",
        "Bsart": "NB",
        "Waers": "INR",
        "Netpr": "1500.00",
        "Menge": "10",
        "Matnr": "MAT1001",
        "Lgort": "0001"
      },
      {
        "__metadata": {
          "id": "https://server/sap/opu/odata/sap/Z_PO_SRV_SRV/ZPO_ODATA_STRSet('4500000002')",
          "uri": "https://server/sap/opu/odata/sap/Z_PO_SRV_SRV/ZPO_ODATA_STRSet('4500000002')",
          "type": "Z_PO_SRV_SRV.ZPO_ODATA_STR"
        },
        "Ebeln": "4500000002",
        "Bukrs": "1000",
        "Ekorg": "1000",
        "Ekgrp": "002",
        "Lifnr": "VEND1002",
        "Bedat": "2025-09-28T00:00:00",
        "Bsart": "NB",
        "Waers": "INR",
        "Netpr": "720.50",
        "Menge": "25",
        "Matnr": "MAT1002",
        "Lgort": "0002"
      },
      {
        "__metadata": {
          "id": "https://server/sap/opu/odata/sap/Z_PO_SRV_SRV/ZPO_ODATA_STRSet('4500000003')",
          "uri": "https://server/sap/opu/odata/sap/Z_PO_SRV_SRV/ZPO_ODATA_STRSet('4500000003')",
          "type": "Z_PO_SRV_SRV.ZPO_ODATA_STR"
        },
        "Ebeln": "4500000003",
        "Bukrs": "1000",
        "Ekorg": "2000",
        "Ekgrp": "003",
        "Lifnr": "VEND1003",
        "Bedat": "2025-08-14T00:00:00",
        "Bsart": "NB",
        "Waers": "USD",
        "Netpr": "3100.00",
        "Menge": "5",
        "Matnr": "MAT1003",
        "Lgort": "0003"
      },
      {
        "Ebeln": "4500000004",
        "Bukrs": "1000",
        "Ekorg": "3000",
        "Ekgrp": "004",
        "Lifnr": "VEND1004",
        "Bedat": "2025-07-01T00:00:00",
        "Bsart": "NB",
        "Waers": "INR",
        "Netpr": "250.00",
        "Menge": "100",
        "Matnr": "MAT1004",
        "Lgort": "0004"
      },
      {
        "Ebeln": "4500000005",
        "Bukrs": "2000",
        "Ekorg": "2000",
        "Ekgrp": "005",
        "Lifnr": "VEND1005",
        "Bedat": "2025-06-10T00:00:00",
        "Bsart": "NB",
        "Waers": "EUR",
        "Netpr": "845.75",
        "Menge": "40",
        "Matnr": "MAT1005",
        "Lgort": "0005"
      },
      {
        "Ebeln": "4500000006",
        "Bukrs": "3000",
        "Ekorg": "1000",
        "Ekgrp": "006",
        "Lifnr": "VEND1006",
        "Bedat": "2025-05-22T00:00:00",
        "Bsart": "NB",
        "Waers": "INR",
        "Netpr": "975.00",
        "Menge": "15",
        "Matnr": "MAT1006",
        "Lgort": "0001"
      },
      {
        "Ebeln": "4500000007",
        "Bukrs": "1000",
        "Ekorg": "1000",
        "Ekgrp": "007",
        "Lifnr": "VEND1007",
        "Bedat": "2025-04-15T00:00:00",
        "Bsart": "NB",
        "Waers": "INR",
        "Netpr": "420.00",
        "Menge": "20",
        "Matnr": "MAT1007",
        "Lgort": "0002"
      },
      {
        "Ebeln": "4500000008",
        "Bukrs": "4000",
        "Ekorg": "4000",
        "Ekgrp": "008",
        "Lifnr": "VEND1008",
        "Bedat": "2025-03-12T00:00:00",
        "Bsart": "NB",
        "Waers": "USD",
        "Netpr": "6000.00",
        "Menge": "8",
        "Matnr": "MAT1008",
        "Lgort": "0003"
      },
      {
        "Ebeln": "4500000009",
        "Bukrs": "5000",
        "Ekorg": "5000",
        "Ekgrp": "009",
        "Lifnr": "VEND1009",
        "Bedat": "2025-02-05T00:00:00",
        "Bsart": "NB",
        "Waers": "INR",
        "Netpr": "1800.00",
        "Menge": "12",
        "Matnr": "MAT1009",
        "Lgort": "0004"
      },
      {
        "Ebeln": "4500000010",
        "Bukrs": "6000",
        "Ekorg": "6000",
        "Ekgrp": "010",
        "Lifnr": "VEND1010",
        "Bedat": "2025-01-28T00:00:00",
        "Bsart": "NB",
        "Waers": "INR",
        "Netpr": "2300.00",
        "Menge": "9",
        "Matnr": "MAT1010",
        "Lgort": "0005"
      }
    ]
  }
};

  ngOnInit() {
    
    this.initializeSpeechRecognition();
    this.getallPoMethod();
    this.loadPOs();
  }

  // PO update
//   updatePOStatus(){
//     const updatedData = {
//   Name1: "ARIHANT POLYMOULDS AND POLYMERS PVT",
//   Purchasing_Group: "101",
//   Currency_Key: "INR",
//   Vendor_Account_Number: "0000201196",
//   Purchasing_Doc_Type: "ZDOM",
//   Purchase_Order: "4500000004",
//   Amount: "2363",
//   Rel_ind: "G",
//   Rel_status: "A1"
// };

// this.dataService.updatePoRecord('4500000002', updatedData).subscribe({
//   next: (res) => console.log('PO updated successfully', res),
//   error: (err) => console.error('Update failed', err)
// });

//   }
    downloadPdf(poNumber: string) {
      console.log("pdf button click");
    // this.dataService.getPoPdf(poNumber).subscribe({
    //   next: (blob) => {
    //     // ✅ Create a URL and open in a new tab
    //     const url = window.URL.createObjectURL(blob);
    //     window.open(url, '_blank');
    //   },
    //   error: (err) => {
    //     console.error('Error opening PDF:', err);
    //     alert('Failed to open PDF. Check console for details.');
    //   }
    // });
    this.dataService.getPoPdf(poNumber).subscribe({
  next: (blob) => {
    console.log('PDF Blob:', blob);
    if (blob.size === 0) {
      alert('Empty PDF received.');
    } else {
      console.log("pdf recieveddddd");
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
    }
  },
  error: (err) => {
    console.error('Error fetching PDF:', err);
    alert('Failed to open PDF.');
  }
});

  }
  loadPOs() {
  const skip = this.currentPage * this.pageSize;
  this.dataService.getAllPOs(this.pageSize, skip).subscribe({
    next: (res: any) => {
      if (res?.d?.results) {
        this.filteredDataa = res.d.results;
        // ✅ Get role from localStorage
        const role = Number(localStorage.getItem("role"));

        // ✅ expected Rel_status based on role
        const expectedStatus = this.roleStatusMap[role];

        // ✅ Filter PO records
        this.poList = this.filteredDataa.filter(
          (item: any) => item.Rel_status === expectedStatus
        );
        console.log("filterrrrr datatattt pooo",this.poList);
        this.filteredDataa=this.poList;
        // this.poList=this.filteredDataa;
        console.log(`Loaded page ${this.currentPage + 1}`, this.filteredDataa);
      }
    },
    error: (err) => {
      console.error("Error loading POs:", err);
    }
  });
}

onNextPage() {
  this.currentPage++;
  this.loadPOs();
}

onPreviousPage() {
  if (this.currentPage > 0) {
    this.currentPage--;
    this.loadPOs();
  }
}

  getallPoMethod(){
    // this.fetchPOs();
  }
  //   fetchPOs(): void {
  //   this.loading = true;
  //   this.dataService.getAllPOs().subscribe({
  //     next: (res: any) => {
  //       this.loading = false;
  //       if (res?.d?.results) {
  //         this.poList = res.d.results;
  //         this.filteredDataa=res.d.results
  //         console.log('PO data:', this.poList,JSON.stringify(this.poList));
  //       } else {
  //         this.errorMessage = 'No PO data found.';
  //       }
  //     },
  //     error: (err) => {
  //       this.loading = false;
  //       this.errorMessage = 'Error fetching PO data.';
  //       console.error('Error fetching PO data:', err);
  //     }
  //   });
  // }

  searchPO() {
  const value = this.searchValue.trim().toLowerCase();

  if (!value) {
    // If empty, reset to full list
    this.filteredDataa = this.poList;
    return;
  }

  this.filteredDataa = this.poList.filter(po =>
    po.Purchase_Order?.toLowerCase().includes(value) ||
    po.Ebeln?.toLowerCase().includes(value) ||  po.Name1?.toLowerCase().includes(value)
  );

  if (this.filteredDataa.length === 0) {
    // alert(`No PO found matching "${this.searchValue}"`);
  }
}

//   initializeSpeechRecognition() {
//   const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

//   if (!SpeechRecognition) {
//     alert('Speech Recognition not supported in this browser.');
//     return;
//   }

//   this.recognition = new SpeechRecognition();
//   this.recognition.lang = 'en-IN';
//   this.recognition.continuous = false;
//   this.recognition.interimResults = false;

//   this.recognition.onresult = (event: any) => {
//     const transcript = event.results[0][0].transcript.toLowerCase();
//     console.log('Heard:', transcript);

//     // ✅ FIX: run inside Angular zone
//     this.ngZone.run(() => {
//       this.processVoiceCommand(transcript);
//     });
//   };

//   this.recognition.onend = () => {
//     this.isListening = false;
//   };
// }

// initializeSpeechRecognition() {
//   const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

//   if (!SpeechRecognition) {
//     alert('Speech Recognition not supported in this browser.');
//     return;
//   }

//   // 🎙️ Wake word recognizer
//   this.wakeRecognition = new SpeechRecognition();
//   this.wakeRecognition.lang = 'en-IN';
//   this.wakeRecognition.continuous = true; // keep listening
//   this.wakeRecognition.interimResults = false;

//   this.wakeRecognition.onresult = (event: any) => {
//     const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
//     console.log('Wake word heard:', transcript);

//     if (transcript.includes('hey sam')) {
//       console.log('Wake word detected ✅');
//       this.speak('Yes, how can I help you?'); // optional voice feedback
//       this.startCommandListening();
//     }
//   };

//   this.wakeRecognition.onerror = (err: any) => {
//     console.error('Wake recognition error:', err);
//     this.restartWakeListener(); // auto restart
//   };

//   this.wakeRecognition.onend = () => {
//     console.log('Wake listener stopped, restarting...');
//     this.restartWakeListener(); // keep it alive
//   };

//   // 🎤 Command recognizer
//   this.commandRecognition = new SpeechRecognition();
//   this.commandRecognition.lang = 'en-IN';
//   this.commandRecognition.continuous = false;
//   this.commandRecognition.interimResults = false;

//   this.commandRecognition.onresult = (event: any) => {
//     const transcript = event.results[0][0].transcript.toLowerCase();
//     console.log('Command heard:', transcript);

//     this.ngZone.run(() => {
//       this.processVoiceCommand(transcript);
//     });
//   };

//   this.commandRecognition.onend = () => {
//     console.log('Command listening ended.');
//     this.isListening = false;
//     this.restartWakeListener(); // go back to listening for “Hey Jiya”
//   };

//   // Start initial wake listener
//   this.wakeRecognition.start();
//   console.log('Wake listener started...');
// }
// initializeSpeechRecognition() {
//   const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

//   if (!SpeechRecognition) {
//     alert('Speech Recognition not supported in this browser.');
//     return;
//   }

//   this.wakeRecognition = new SpeechRecognition();
//   this.wakeRecognition.lang = 'en-IN';
//   this.wakeRecognition.continuous = true;
//   this.wakeRecognition.interimResults = true; // ✅ enable partial results to reduce no-speech
//   this.wakeRecognition.maxAlternatives = 1;

//   this.wakeRecognition.onresult = (event: any) => {
//     const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase().trim();
//     console.log('Wake word heard:', transcript);
//     if (transcript.includes('hey sam')) {
//       console.log('Wake word detected ✅');
//       this.speak('Yes, how can I help you?');
//       this.startCommandListening();
//     }
//   };

//   this.wakeRecognition.onerror = (err: any) => {
//     console.error('Wake recognition error:', err.error);
//     if (err.error === 'no-speech') {
//       // ignore this, just keep running
//       return;
//     }
//     // restart on other errors
//     this.restartWakeListener();
//   };

//   this.wakeRecognition.onend = () => {
//     console.log('Wake listener stopped, restarting...');
//     this.restartWakeListener();
//   };

//   this.commandRecognition = new SpeechRecognition();
//   this.commandRecognition.lang = 'en-IN';
//   this.commandRecognition.continuous = false;
//   this.commandRecognition.interimResults = false;

//   this.commandRecognition.onresult = (event: any) => {
//     const transcript = event.results[0][0].transcript.toLowerCase();
//     console.log('Command heard:', transcript);
//     this.ngZone.run(() => this.processVoiceCommand(transcript));
//   };

//   this.commandRecognition.onend = () => {
//     console.log('Command listening ended.');
//     this.isListening = false;
//     this.restartWakeListener();
//   };

//   this.wakeRecognition.start();
//   console.log('Wake listener started...');
// }

// place these members on the component class if not already present:
// wakeRecognition: any;
// commandRecognition: any;
// isListening = false;

initializeSpeechRecognition() {
  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert('Speech Recognition not supported in this browser.');
    return;
  }

  // ---------- Wake recognizer ----------
  this.wakeRecognition = new SpeechRecognition();
  this.wakeRecognition.lang = 'en-IN';
  this.wakeRecognition.continuous = true;
  this.wakeRecognition.interimResults = false; // <-- IMPORTANT: only final results
  this.wakeRecognition.maxAlternatives = 1;

  this.wakeRecognition.onresult = (event: any) => {
    // Only look at the most recent result and only act when it's final
    const lastIndex = event.results.length - 1;
    const result = event.results[lastIndex];
    if (!result.isFinal) {
      // ignore interim/partial results (shouldn't happen with interimResults=false, but safe)
      return;
    }
    const transcript = result[0].transcript.toLowerCase().trim();
    console.log('Wake word heard (final):', transcript);
    
    // exact or contains match for wake word
    // if (transcript.includes('hi vidya') || transcript.includes('hey sam')) {
    //   console.log('✅ Wake word detected, pausing wake listener...');
    //   try {
    //     this.wakeRecognition.stop(); // stop proactively
    //   } catch (e) { /* ignore */ }
    //   this.unlockSpeech();
    //   // Speak, and when speech ends, start the command recognizer
    //   this.speakWithCallback('Yes', () => {
    //     this.startCommandListening();
    //   });
    // }
    if (transcript.includes('hi vidya') || transcript.includes('hey vidya') || transcript.includes('hey sam')) {
  console.log('✅ Wake word detected, pausing wake listener...');

  // Make sure no recognition is running
  try { this.wakeRecognition.stop(); } catch (e) {}
  try { this.commandRecognition.stop(); } catch (e) {}

  this.unlockSpeech();

  // Speak "Yes" and IMMEDIATELY start listening after TTS finishes
  this.speakWithCallback('Yes', () => {
    console.log("✅ Starting command listening instantly...");
    this.startCommandListening();
  });
}

  };

  this.wakeRecognition.onerror = (err: any) => {
    console.warn('Wake recognition error:', err && err.error ? err.error : err);
    // ignore harmless no-speech; restart for other errors
    if (err && err.error && err.error !== 'no-speech') {
      this.restartWakeListenerWithDelay();
    }
  };

  this.wakeRecognition.onend = () => {
    // If we are not actively listening for a command, restart the wake listener
    if (!this.isListening) {
      console.log('Wake recognizer ended — restarting...');
      this.restartWakeListenerWithDelay();
    } else {
      console.log('Wake recognizer ended because command listening is active.');
    }
  };

  // ---------- Command recognizer ----------
  this.commandRecognition = new SpeechRecognition();
  this.commandRecognition.lang = 'en-IN';
  this.commandRecognition.continuous = false;
  this.commandRecognition.interimResults = false;
  this.commandRecognition.maxAlternatives = 1;

  this.commandRecognition.onresult = (event: any) => {
    this.commandActive = true;
    const transcript = event.results[0][0].transcript;

    console.log('Command heard (final):', transcript);
    // run inside Angular zone so UI updates work
    this.ngZone.run(() => this.processVoiceCommand(transcript));
  };

  this.commandRecognition.onerror = (err: any) => {
    console.warn('Command recognition error:', err && err.error ? err.error : err);
  };

  // this.commandRecognition.onend = () => {
  //   console.log('Command recognition ended — returning to wake mode.');
  //   this.isListening = false;
  //   // ensure wake listener restarts after a short delay
  //   this.restartWakeListenerWithDelay();
  // };
  this.commandRecognition.onend = () => {
    this.commandActive = false;
  console.log('Command recognition ended.');

  // 🟢 If modal is open, keep listening for “approve po”
  if (this.isModalOpen) {
    console.log('Modal open — keep listening for approval commands...');
    setTimeout(() => this.startCommandListening(), 100);
    return;
  }

  // 🔁 Otherwise, go back to passive wake mode
  this.isListening = false;
  this.restartWakeListenerWithDelay();
};


  // start passive wake listener
  try {
    this.wakeRecognition.start();
    console.log('Wake listener started...');
  } catch (e) {
    console.warn('Could not start wakeRecognition:', e);
  }
}

// startCommandListening() {
//   if (!this.commandRecognition) return;
//   // ensure wake recognizer is stopped before starting command recognizer
//   try { this.wakeRecognition.stop(); } catch (e) { /* ignore */ }

//   this.isListening = true;
//   try {
//     this.commandRecognition.start();
//     console.log('🎤 Command recognizer started — listening for the command...');
//   } catch (e) {
//     console.error('Failed to start command recognizer:', e);
//     this.isListening = false;
//     this.restartWakeListenerWithDelay();
//   }
// }
startCommandListening() {
  if (!this.commandRecognition) return;

  // Already running?
  if (this.commandActive) {
    console.log("⚠️ commandRecognition already active, skip start");
    return;
  }

  // Stop wake listener before starting command listener
  try { this.wakeRecognition.stop(); } catch {}

  this.isListening = true;

  try {
    this.commandRecognition.start();
    console.log("🎤 Command recognizer STARTED");
  } catch (e) {
    console.warn("⚠️ Failed to start recognition (retrying)", e);
    this.isListening = false;

    // retry once if needed
    // setTimeout(() => {
    //   if (!this.commandActive) {
    //     this.startCommandListening();
    //   }
    // }, 200);
  }
}




restartWakeListenerWithDelay(delayMs: number = 700) {
  // small delay prevents immediate restart collisions
  setTimeout(() => {
    try {
      if (this.wakeRecognition && !this.isListening) {
        this.wakeRecognition.start();
        console.log('Wake listener restarted...');
      }
    } catch (err) {
      console.warn('Wake listener could not be restarted (likely already running).', err);
    }
  }, delayMs);
}

// Use speechSynthesis but start command listening AFTER onend fires
// speakWithCallback(text: string, onEnd: () => void) {
//   console.log("speakWithCallback methodddddddddddd");
//    window.speechSynthesis.cancel();
//   try {
//     const utterance = new SpeechSynthesisUtterance(text);
//     utterance.lang = 'en-IN';
//     utterance.rate = 1;
//     utterance.pitch = 1;
//     utterance.onend = () => {
//       console.log('SpeechSynthesis ended.');
//       onEnd();
//     };
//     utterance.onerror = (err) => {
//       console.warn('SpeechSynthesis error:', err);
//       onEnd(); // still try to continue
//     };
//     window.speechSynthesis.speak(utterance);
//   } catch (e) {
//     console.warn('speakWithCallback failed, calling onEnd immediately', e);
//     onEnd();
//   }
// }

// speakWithCallback(text: string, onEnd: () => void) {
//   console.log("speakWithCallback methodddddddddddd");
  
//   window.speechSynthesis.cancel();

//   setTimeout(() => {        // ✅ FIX — delay prevents "not-allowed"
//     try {
//       const utterance = new SpeechSynthesisUtterance(text);
//       utterance.lang = 'en-IN';
//       utterance.rate = 1;
//       utterance.pitch = 1;

//       utterance.onend = () => {
//         console.log("Speech ended");
//         onEnd();
//       };

//       utterance.onerror = (err) => {
//         console.warn("SpeechSynthesis error:", err);
//         onEnd();
//       };

//       window.speechSynthesis.speak(utterance);

//     } catch (e) {
//       console.warn("speakWithCallback failed", e);
//       onEnd();
//     }
//   }, 350); // ✅ 300–500 ms delay works perfectly
// }

// speakWithCallback(text: string, onEnd: () => void) {
//   console.log("speakWithCallback called");

//   window.speechSynthesis.cancel();

//   try {
//     this.isSpeaking = true;

//     const utterance = new SpeechSynthesisUtterance(text);
//     utterance.lang = 'en-IN';

//     utterance.onend = () => {
//       console.log("✅ Speech ended");
//       this.isSpeaking = false;
//       onEnd();
//     };

//     utterance.onerror = (err) => {
//       console.warn("❌ Speech error:", err);
//       this.isSpeaking = false;
//       onEnd();
//     };

//     window.speechSynthesis.speak(utterance);
//   } catch (err) {
//     console.warn("❌ speakWithCallback failed:", err);
//     this.isSpeaking = false;
//     onEnd();
//   }
// }
speakWithCallback(text: string, onEnd: () => void) {
  console.log("speakWithCallback called");

  // Stop ALL recognizers before speaking
  try { this.wakeRecognition.stop(); } catch {}
  try { this.commandRecognition.stop(); } catch {}

  window.speechSynthesis.cancel(); // Stop any old speech

  try {
    this.isSpeaking = true;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-IN';

    utterance.onend = () => {
      console.log("✅ Speech ended");
      this.isSpeaking = false;

      // Wait 80 ms to let browser fully release audio
      setTimeout(() => onEnd(), 80);
    };

    utterance.onerror = (err) => {
      console.warn("❌ Speech error:", err);
      this.isSpeaking = false;
      setTimeout(() => onEnd(), 80);
    };

    window.speechSynthesis.speak(utterance);

  } catch (err) {
    console.warn("❌ speakWithCallback failed:", err);
    this.isSpeaking = false;
    setTimeout(() => onEnd(), 80);
  }
}

speechUnlocked: boolean = false;

unlockSpeech() {
  const test = new SpeechSynthesisUtterance("Voice enabled");
  window.speechSynthesis.speak(test);
  this.speechUnlocked = true;
  console.log("✅ Speech engine unlocked");
}

// speakWithCallback(text: string, onEnd: () => void) {
//   console.log("speakWithCallback called");

//   if (!this.speechUnlocked) {
//     console.warn("❌ Speech blocked — user must tap to enable first");
//     onEnd();
//     return;
//   }

//   window.speechSynthesis.cancel();

//   try {
//     const utterance = new SpeechSynthesisUtterance(text);
//     utterance.lang = 'en-IN';

//     utterance.onend = () => {
//       console.log('✅ Speech ended');
//       onEnd();
//     };

//     utterance.onerror = (err) => {
//       console.error('❌ Speech error:', err);
//       onEnd();
//     };

//     window.speechSynthesis.speak(utterance);

//   } catch (e) {
//     console.error('Speech failed:', e);
//     onEnd();
//   }
// }



// restartWakeListener() {
//   setTimeout(() => {
//     try {
//       this.wakeRecognition.start();
//     } catch (e) {
//       console.warn('Wake listener already running.');
//     }
//   }, 1000);
// }
// startCommandListening() {
//   this.isListening = true;
//   this.wakeRecognition.stop(); // stop wake listener temporarily
//   console.log('Listening for command...');
//   this.commandRecognition.start();
// }
speak(text: string) {
  console.log("speak method calllll");
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-IN';
  window.speechSynthesis.speak(utterance);
}
// speak(text: string) {
//   console.log("speak method call");

//   try {
//     // ✅ 1. Stop recognition if running (IMPORTANT)
//     if (this.recognition) {
//       try { this.recognition.stop(); } catch {}
//     }

//     // ✅ 2. Cancel any already queued speech (prevents not-allowed)
//     window.speechSynthesis.cancel();

//     // ✅ 3. Wrap inside small delay (Chrome fix)
//     setTimeout(() => {
//       const utterance = new SpeechSynthesisUtterance(text);
//       utterance.lang = 'en-IN';

//       utterance.onerror = (e) => {
//         console.error("Speech synthesis error:", e.error);
//       };

//       window.speechSynthesis.speak(utterance);
//     }, 150); // ✅ Delay removes "not-allowed"
//   }
//   catch (error) {
//     console.error("Speech error:", error);
//   }
// }




  startListening() {
    if (this.recognition) {
      this.isListening = true;
      this.recognition.start();
      console.log('Listening...');
    }
  }

// processVoiceCommand(command: string) {
//   console.log('Processing command:', command);

//   // Match patterns like:
//   // "show po 3"
//   // "open purchase order 3"
//   // "open po number 3"
//   // "open purchase order number 3"
//   // "open po 4500000003"
//   const regex = /show\s+(po|purchase\s*order)\s*(number\s*)?(\d+)/i;
//   // const regex = /(show|open)\s+(po|purchase\s*order)\s*(number\s*)?(\d+)/i;

//   const match = command.match(regex);

//   if (match && match[3]) {
//     const number = match[3];
//     console.log('Matched number:', number);

//     // If it's a small number like "3", treat it as Sr No.
//     if (number.length < 6) {
//       const srNo = parseInt(number, 10);
//       const po = this.filteredDataa[srNo - 1];  
//       console.log("PO  details in process command ",po);
//       if (po) {
//         this.openModal(po);
//         console.log("po dattttt",po);
//       } else {
//         alert(`PO with Sr No ${srNo} not found.`);
//       }
//     } else {
//       // Otherwise, treat as PO number
//       const po = this.filteredData.find(p => p.Ebeln === number);
//       if (po) {
//         this.openModal(po);
//       } else {
//         alert(`Purchase Order ${number} not found.`);
//       }
//     }
//   } else {
//     console.log('Please say: "show po 3"');
//   }
// }

closePOModal(){
  // this.stopCommandRecognition();

      // // ✅ Speak success message
      // this.speakWithCallback("PO approved successfully", () => {
      //   console.log("✅ Finished speaking approval message");

      //   // ✅ Restart recognition only after speech is done
      //   this.startCommandListening();
      // });
      this.closeModal();
      this.loadPOs();
      // ✅ Speak success message
      this.speakWithCallback("PO Closed, If you want to open onother PO then say Hi vidya", () => {
        console.log("✅ Finished close");

        // ✅ Restart recognition only after speech is done
        this.startCommandListening();
      });
}

// processVoiceCommand(command: string) {
//   const lower = command.toLowerCase().trim();
//   // const lower = command.toLowerCase();
//   console.log('🎤 Processing command:', lower);
// console.log("inside processsssssss *****************************************************************************************",
//   this.canApprovePO,this.isModalOpen,(lower.includes('approve po') || lower.includes('approved po')|| lower.includes('approve')));
//   // ---- Case 1: Approve PO (only allowed after show)
//   if (this.canApprovePO && this.isModalOpen &&
//       (lower.includes('approve po') || lower.includes('approved po')|| lower.includes('approve')|| lower.includes('released po')|| lower.includes('approved')) ) {
//         console.log("aprrove trigger 111111");
//     // this.approveSelectedPO();
//     this.approvePo();
//     return;
//   }
//   if (this.canApprovePO && this.isModalOpen &&
//       (lower.includes('close') || lower.includes('closed')|| lower.includes('Clothes')|| lower.includes('clos')) ) {
//         console.log("close trigger 111111");
//     // this.approveSelectedPO();
//     this.closePOModal();
//     return;
//   }
  

// //   // ---- Case 2: Show / Open PO
// //   const regex = /(open|show)?\s*(po|p\.?o\.?|pio|peo|puo|bo|fo|bio|purchase\s*order)?\s*(number\s*)?(\d+)/i;

// //   // const regex = /(show|open)\s+(po|pio|pyo| piy| Pure|Piyo|ceo|purchase\s*order)\s*(number\s*)?(\d+)/i;
// //   const match = lower.match(regex);
  

// // // const regex = /(open|show)?\s*(po|p\.?o\.?|p o|pio|peo|puo|bo|fo|bio|purchase\s*order)?\s*(number\s*)?(\d+)/i;
// // // const match = lower.match(regex);

// //   if (match && match[4]) {
// //     const number = match[4];
// //     console.log('Matched PO number:', number);

// //     // short numbers (Sr No.) vs. full PO No.
// //     if (number.length < 6) {
// //       const srNo = parseInt(number, 10);
// //       const po = this.filteredDataa[srNo - 1];
// //       if (po) {
// //         this.openModal(po);
// //       } else {
// //         this.speakWithCallback(`PO with serial number ${srNo} not found.`, () => {});
// //       }
// //     } else {
// //       const po = this.filteredDataa.find(p => p.Purchase_Order === number);
// //       if (po) {
// //         this.openModal(po);
// //       } else {
// //         this.speakWithCallback(`Purchase order ${number} not found.`, () => {});
// //       }
// //     }
// //     return;
// //   }
// // ---- Case 2: Show / Open PO
// const regex = /(open|show)?\s*(po|p\.?o\.?|p o|pio|peo|puo|bo|fo|bio|purchase\s*order)?\s*(number\s*)?(\d+)/i;
// const match = lower.match(regex);

// if (match && match[4]) {
//   const number = match[4];
//   console.log('Matched PO number:', number);

//   // Short numbers = Sr No 
//   if (number.length < 6) {
//     const srNo = parseInt(number, 10);
//     const po = this.filteredDataa[srNo - 1];

//     if (po) {
//       this.openModal(po);
//     } else {
//       this.speakWithCallback(`PO with serial number ${srNo} not found.`, () => {});
//     }

//     return;
//   }

//   // Long numbers = Purchase Order numbers  
//   const po = this.filteredDataa.find(p => p.Purchase_Order === number);

//   if (po) {
//     this.openModal(po);
//   } else {
//     this.speakWithCallback(`Purchase order ${number} not found.`, () => {});
//   }

//   return;
// }


//   // ---- Case 3: Unrecognized command
//   // this.speakWithCallback('Please say approve it.', () => {});
// }

// processVoiceCommand(command: string) {
//   const raw = (command || '').toLowerCase().trim();
//   // 1) normalize -> remove non-alphanum (except spaces), collapse multiple spaces
//   const cleaned = raw.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
//   console.log('🎤 Processing command (raw):', raw);
//   console.log('🎤 Processing command (cleaned):', cleaned);

//   // helper regexes
//   const approveRegex = /\b(approve|approved|approve\s*po|approved\s*po|release|released|approve\s*this|approve\s+order)\b/;
//   // include common mis-hearings and short forms; using word boundaries to avoid partial hits
//   const closeRegex = /\b(close|closed|clos|closes|cloze|clothes|shut|dismiss)\b/;

//   // ---- Case 1: Approve PO (only allowed after show & modal open)
//   if (this.canApprovePO && this.isModalOpen && approveRegex.test(cleaned)) {
//     console.log('Voice -> approve matched');
//     this.approvePo();
//     return;
//   }

//   // ---- Case: Close PO modal (allow many spoken variants)
//   if (this.canApprovePO && this.isModalOpen && closeRegex.test(cleaned)) {
//     console.log('Voice -> close matched');
//     this.closePOModal(); // or this.closeModal() if you use that name
//     return;
//   }

//   // ---- Case 2: Show / Open PO: try robust number extraction
//   // Accept "open po 3", "show 3", "po 3", "open purchase order 4" etc.
//   // We'll capture the last number token in the cleaned string
//   const numMatch = cleaned.match(/(\d+)(?!.*\d)/); // last number in the string
//   if (numMatch) {
//     const number = numMatch[1];
//     console.log('Matched PO number (from cleaned):', number);

//     if (number.length < 6) {
//       const srNo = parseInt(number, 10);
//       const po = this.filteredDataa[srNo - 1];
//       if (po) {
//         this.openModal(po);
//       } else {
//         this.speakWithCallback(`PO with serial number ${srNo} not found.`, () => {});
//       }
//     } else {
//       const po = this.filteredDataa.find(p => (p.Purchase_Order || p.Ebeln) === number);
//       if (po) {
//         this.openModal(po);
//       } else {
//         this.speakWithCallback(`Purchase order ${number} not found.`, () => {});
//       }
//     }
//     return;
//   }

//   // ---- Case 3: Unrecognized/other commands
//   this.speakWithCallback('I did not understand. Say show PO number or say close.', () => {});
// }

processVoiceCommand(command: string) {
  const raw = (command || '').toLowerCase().trim();
  const cleaned = raw.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  console.log('🎤 Processing command (raw):', raw);
  console.log('🎤 Processing command (cleaned):', cleaned);

  const approveRegex = /\b(approve|1|approved|approve\s*po|approved\s*po|release|released|approve\s*this|approve\s+order)\b/;
  const closeRegex = /\b(close|3|closed|clos|closes|cloze|clothes|shut|dismiss)\b/;
  const rejectRegex = /\b(reject|2|rejected|reject\s*po|rejected\s*po|reject|rejected|reject\s*this|reject\s+order)\b/;

  // ✅ ONLY approval/close allowed when modal is open
  if (this.isModalOpen) {
    console.log('Modal open -> Only approve or close allowed');

    if (this.canApprovePO && approveRegex.test(cleaned)) {
      console.log('Voice -> approve matched');
      this.approvePo();
      return;
    }
    if (this.canApprovePO && rejectRegex.test(cleaned)) {
      console.log('Voice -> reject matched');
      this.rejectPo();
      return;
    }

    if (closeRegex.test(cleaned)) {
      console.log('Voice -> close matched');
      this.closePOModal();
      return;
    }

    // ✅ Ignore everything else (including numbers)
    console.log('Ignoring non-approve/close command while modal is open:', cleaned);
    return;
  }

  // ✅ PO OPEN LOGIC (runs only when modal is NOT open)
  const numMatch = cleaned.match(/(\d+)(?!.*\d)/);
  if (numMatch) {
    const number = numMatch[1];
    console.log('Matched PO number (from cleaned):', number);

    if (number.length < 6) {
      const srNo = parseInt(number, 10);
      const po = this.filteredDataa[srNo - 1];
      if (po) this.openModal(po);
      else this.speakWithCallback(`PO with serial number ${srNo} not found.`, () => {});
    } else {
      const po = this.filteredDataa.find(p => (p.Purchase_Order || p.Ebeln) === number);
      if (po) this.openModal(po);
      else this.speakWithCallback(`Purchase order ${number} not found.`, () => {});
    }
    return;
  }

  // unrecognized
  this.speakWithCallback('I did not understand. Say show PO with serial number', () => {});
}

approveSelectedPO() {
  console.log("aproved selected 2222222");
  if (!this.selectedPO) {
    this.speakWithCallback('No purchase order selected to approve.', () => {});
    return;
  }

  const poNumber = this.selectedPO.Purchase_Order;
  console.log(`Approving PO: ${poNumber}`);

  this.speakWithCallback(`Approving purchase order ${poNumber}.`, () => {});

  this.dataService.approvePurchaseOrder(poNumber).subscribe({
    next: () => {
      console.log('✅ PO approved successfully');
      this.speakWithCallback(`Purchase order ${poNumber} approved successfully.`, () => {});
      this.closeModal();
    },
    error: (err) => {
      console.error('❌ Error approving PO:', err);
      this.speakWithCallback(`Failed to approve purchase order ${poNumber}.`, () => {});
    }
  });
}



  get filteredData() {
    if (!this.searchValue) {
      return this.poData.d.results;
    }
    return this.poData.d.results.filter(po =>
      po.Ebeln.toLowerCase().includes(this.searchValue.toLowerCase())
    );
  }

  // openModal(po: any) {
  //   console.log("po detaisl modal open",po);
  //   this.selectedPO = po;
  //   this.showModal = true;
  // }
//   openModal(po: any) {
//     console.log("po number>>>>>",po);
//   this.showModal = true;
//   this.selectedPO = null;
//   this.loading = true;

//   const poNumber = po.Purchase_Order || po.Ebeln;
//   if (!poNumber) {
//     console.error('No PO number found in selected row');
//     return;
//   }

//   console.log('Fetching details for PO:', poNumber);

//   this.dataService.getPOByNumber(poNumber).subscribe({
//     next: (res: any) => {
//       this.loading = false;
//       if (res?.d?.results?.length > 0) {
//         this.selectedPO = res.d.results[0];
//         console.log('Selected PO details:', this.selectedPO);
//       } else {
//         alert(`No details found for PO ${poNumber}`);
//       }
//     },
//     error: (err) => {
//       this.loading = false;
//       console.error('Error fetching PO details:', err);
//       alert('Failed to fetch PO details. Check backend or credentials.');
//     }
//   });
// }


  // closeModal() {
  //   this.showModal = false;
  //   this.selectedPO = null;
  // }
  openPODetails(po: any) {
  this.selectedPO = po;
  this.showModal = true;
}

// new implllll
closeModal() {
  this.showModal = false;
  if (this.pdfUrl) {
    // URL.revokeObjectURL(this.pdfUrl);
    this.pdfUrl = null;
  }
  this.selectedPO = null;
  this.isModalOpen = false;
  this.canApprovePO = false;
}

// openModal(po: any) {
//   console.log("po number>>>>>", po);
//   this.showModal = true;
//   this.selectedPO = po;
//   this.loading = true;

//   const poNumber = po.Purchase_Order || po.Ebeln;
//   if (!poNumber) {
//     console.error('No PO number found in selected row');
//     this.loading = false;
//     return;
//   }

//   console.log('Fetching PDF for PO:', poNumber);

//   // Call your existing PDF fetch method
//   this.dataService.getPoPdf(poNumber).subscribe({
//     next: (blob: Blob) => {
//       this.loading = false;
//       this.pdfUrl = URL.createObjectURL(blob);  // 👈 store blob URL
//       console.log("PDF ready for display:", this.pdfUrl);
//     },
//     error: (err) => {
//       this.loading = false;
//       console.error('Error fetching PDF:', err);
//       alert('Failed to load PDF for this PO.');
//     }
//   });
// }

// openModal(po: any) {
//   console.log("po number>>>>>", po);
//   this.showModal = true;
//   this.selectedPO = po;
//   this.loading = true;

//   const poNumber = po.Purchase_Order || po.Ebeln;
//   if (!poNumber) {
//     console.error('No PO number found in selected row');
//     this.loading = false;
//     return;
//   }

//   console.log('Fetching PDF for PO:', poNumber);

//   this.dataService.getPoPdf(poNumber).subscribe({
//     next: (blob: Blob) => {
//       this.loading = false;
//       const blobUrl = URL.createObjectURL(blob);
//       // ✅ Sanitize for safe use in iframe
//       this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(blobUrl);
//       console.log("PDF ready for display:", blobUrl);
//     },
//     error: (err) => {
//       this.loading = false;
//       console.error('Error fetching PDF:', err);
//       alert('Failed to load PDF for this PO.');
//     }
//   });
// }

// openModal(po: any) {
//   console.log("po number>>>>>", po);
//   this.showModal = true;
//   this.selectedPO = po;
//   this.loading = true;
//   this.isModalOpen = true;
//   this.canApprovePO = true;  // user can now say “approve po”
//   const poNumber = po.Purchase_Order || po.Ebeln;
  
//   if (!poNumber) {
//     console.error('No PO number found in selected row');
//     this.loading = false;
//     return;
//   }

//   // 1️⃣ Step: Load PDF
//   this.dataService.getPoPdf(poNumber).subscribe({
//     next: (blob: Blob) => {
//       const blobUrl = URL.createObjectURL(blob);
//       this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(blobUrl);
//       this.loading = false;
//       console.log("✅ PDF ready:", blobUrl);

//       // 2️⃣ Step: Fetch CSRF token + cookie after loading PDF
//       this.dataService.getCsrfToken(poNumber).subscribe({
//         next: ({ token, cookie }) => {
//           this.csrfToken = token;
//           this.sapCookie = cookie;
//           console.log('✅ Stored token and cookie for PUT request.');
//         },
//         error: (err) => {
//           console.error('Error fetching CSRF token:', err);
//         }
//       });
//     },
//     error: (err) => {
//       this.loading = false;
//       console.error('Error fetching PDF:', err);
//       alert('Failed to load PDF for this PO.');
//     }
//   });
//   // Optional voice feedback
//   // this.speakWithCallback(`Purchase order ${po.Purchase_Order} opened. You can say approve PO to approve it.`, () => {});

// }

openModal(po: any) {
  this.showModal = true;
  this.selectedPO = po;
  this.isModalOpen = true;
  this.canApprovePO = true;
  this.loading = true;

  const poNumber = po.Purchase_Order || po.Ebeln;
  if (!poNumber) {
    console.error('No PO number found in selected row');
    this.loading = false;
    return;
  }

  this.dataService.getPoPdf(poNumber).subscribe({
    next: (blob: Blob) => {
      const blobUrl = URL.createObjectURL(blob);
      this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(blobUrl);
      this.loading = false;
      console.log("✅ PDF ready:", blobUrl);

      this.dataService.getCsrfToken(poNumber).subscribe({
        next: ({ token, cookie }) => {
          this.csrfToken = token;
          this.sapCookie = cookie;
          console.log('✅ Stored token and cookie for PUT request.');
        },
        error: (err) => {
          console.error('Error fetching CSRF token:', err);
        }
      });
    },
    error: (err) => {
      this.loading = false;
      console.error('Error fetching PDF:', err);
      alert('Failed to load PDF for this PO.');
    }
  });

  // Voice feedback
  this.speakWithCallback(`Purchase order ${poNumber} opened. Please Take Appropriate Action.`, () => {
    this.startCommandListening(); // 🔊 keep listening for approval
  });
  // this.speakWithCallback(`Purchase order ${poNumber} opened. Please Take Appropriate Action. say 1 for approve,2 for reject,3 for close `, () => {
  //   this.startCommandListening(); // 🔊 keep listening for approval
  // });
}


approvePo() {
  if (!this.selectedPO) {
    alert('No PO selected!');
    return;
  }

  const poNumber = this.selectedPO.Purchase_Order || this.selectedPO.Ebeln;
  if (!poNumber) {
    alert('Invalid PO number');
    return;
  }

  if (!this.csrfToken || !this.sapCookie) {
    alert('CSRF Token or Cookie missing — please reopen modal.');
    return;
  }

  const updateData = {
    Name1: this.selectedPO.Name1 || 'ARIHANT POLYMOULDS AND POLYMERS PVT',
    Purchasing_Group: this.selectedPO.Purchasing_Group || '101',
    Currency_Key: this.selectedPO.Currency_Key || 'INR',
    Vendor_Account_Number: this.selectedPO.Vendor_Account_Number || '0000201196',
    Purchasing_Doc_Type: this.selectedPO.Purchasing_Doc_Type || 'ZDOM',
    Purchase_Order: poNumber,
    Amount: this.selectedPO.Amount || '2363',
    Rel_ind: 'G',
    Rel_status: 'A1',
    Action:"approved"
  };

  console.log('🟢 Sending PUT with data:', updateData);

  this.dataService.updatePoRecord(poNumber, updateData, this.csrfToken, this.sapCookie).subscribe({
    next: (res) => {
      console.log('✅ PO Approved successfully', res);
      // alert('PO Approved successfully!');
      // ✅ Stop listening before speaking
      this.stopCommandRecognition();

      // ✅ Speak success message
      this.speakWithCallback("PO approved successfully", () => {
        console.log("✅ Finished speaking approval message");

        // ✅ Restart recognition only after speech is done
        this.startCommandListening();
      });
      this.closeModal();
      this.loadPOs();
    },
    error: (err) => {
      console.error('❌ Error updating PO:', err);
      alert('Failed to update PO status.');
    }
  });
}
stopCommandRecognition() {
  try {
    if (this.commandRecognition) {
      this.commandRecognition.onend = null; // prevent auto-restart
      this.commandRecognition.stop();
      console.log("🛑 Command recognition stopped.");
    }
  } catch (e) {
    console.warn("Stop recognition error:", e);
  }
}

rejectPo() {
  if (!this.selectedPO) {
    alert('No PO selected!');
    return;
  }

  const poNumber = this.selectedPO.Purchase_Order || this.selectedPO.Ebeln;
  if (!poNumber) {
    alert('Invalid PO number');
    return;
  }

  if (!this.csrfToken || !this.sapCookie) {
    alert('CSRF Token or Cookie missing — please reopen modal.');
    return;
  }

  const updateData = {
    Name1: this.selectedPO.Name1 || 'ARIHANT POLYMOULDS AND POLYMERS PVT',
    Purchasing_Group: this.selectedPO.Purchasing_Group || '101',
    Currency_Key: this.selectedPO.Currency_Key || 'INR',
    Vendor_Account_Number: this.selectedPO.Vendor_Account_Number || '0000201196',
    Purchasing_Doc_Type: this.selectedPO.Purchasing_Doc_Type || 'ZDOM',
    Purchase_Order: poNumber,
    Amount: this.selectedPO.Amount || '2363',
    Rel_ind: 'G',
    Rel_status: 'A1',
    Action:"reject"
  };

  console.log('🟢 Sending PUT for reject with data:', updateData);

  this.dataService.updatePoRecord(poNumber, updateData, this.csrfToken, this.sapCookie).subscribe({
    next: (res) => {
      console.log('✅ PO rejecttt successfully', res);
      // alert('PO Approved successfully!');
      // ✅ Stop listening before speaking
      this.stopCommandRecognition();

      // ✅ Speak success message
      this.speakWithCallback("PO rejected successfully", () => {
        console.log("✅ Finished speaking reject message");

        // ✅ Restart recognition only after speech is done
        this.startCommandListening();
      });
      this.closeModal();
      this.loadPOs();
    },
    error: (err) => {
      console.error('❌ Error updating PO:', err);
      alert('Failed to update PO status.');
    }
  });
}

}