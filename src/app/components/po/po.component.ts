import { Component, OnInit, NgZone,ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { DataService } from '../../services/data.service';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { SapDatePipe } from '../../pipes/sap-date.pipe';


@Component({
  selector: 'app-po',
  standalone: true,
  imports: [CommonModule, FormsModule,ToastModule,SapDatePipe],
  templateUrl: './po.component.html',
  styleUrl: './po.component.css',
  providers: [ MessageService]
})
export class PoComponent implements OnInit {
  searchValue: string = '';
  selectedPO: any = null;
  pdfUrl: SafeResourceUrl | null = null;
  loading = false;
  isListening = false;
  filteredDataa: any[] = [];
  poList: any[] = [];
  pageSize = 100;
  currentPage = 0;
  isModalOpen = false;
  canApprovePO = false;
  csrfToken = '';
  sapCookie = '';
  commandRecognition: any;
  wakeRecognition: any;
  isSpeaking = false;
   showModal: boolean = false;
   recognition: any;

  roleStatusMap: any = { 1: "", 2: "X", 3: "XX", 4: "XXX" };
  commandActive = false;
  hoveredPO: any = null;  // Track hovered card
  isListeningToUser = false;
  currentTranscription = '';
  private isCommandListeningActive = false; // ADD THIS FLAG
  private wakeListenerShouldRun = true; // ADD THIS
  private beepSound = new Audio('../../../assets/beep.mp3');

  constructor(
    private ngZone: NgZone,
    private dataService: DataService,
    private sanitizer: DomSanitizer,
    private messageService: MessageService,
    private cdr: ChangeDetectorRef   // ADD THIS
  ) {}

  ngOnInit() {
    this.initializeSpeechRecognition();
    this.loadPOs();
  }

  playBeep() {
  this.beepSound.currentTime = 0;
  this.beepSound.play().catch(e => console.log('Beep blocked (user interaction needed)', e));
  }
  // new status p card
      getApprovalLevel(po: any): number {
      const status = po.Rel_status || '';
      // if (status.includes('XXXX')) return 4;
      // if (status.includes('XXX')) return 3;
      if (status.includes('XX')) return 2;
      if (status.includes('X')) return 1;
      return 0;
    }

    getStatusText(po: any): string {
      const level = this.getApprovalLevel(po);
      switch (level) {
        // case 4: return 'Fully Approved';
        // case 3: return 'Level 3 Approved';
        case 2: return 'Level 2 Approved';
        case 1: return 'Level 1 Approved';
        default: return 'Pending';
      }
    }
  // end status po card

  loadPOs() {
    const skip = this.currentPage * this.pageSize;
    this.dataService.getAllPOs(this.pageSize, skip).subscribe({
      next: (res: any) => {
        if (res?.d?.results) {
          this.filteredDataa = res.d.results;
          console.log("poss>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>",this.filteredDataa);
          const role = Number(localStorage.getItem("role"));
          const expectedStatus = this.roleStatusMap[role];
          this.poList = this.filteredDataa.filter((item: any) => item.Rel_status === expectedStatus);
          this.filteredDataa = this.poList;
        }
      },
      error: (err) => console.error("Error loading POs:", err)
    });
  }

  onNextPage() { this.currentPage++; this.loadPOs();console.log("currentpage>>>>",this.currentPage) }
  onPreviousPage() { if (this.currentPage > 0) { this.currentPage--; this.loadPOs(); } }

  searchPO() {
    const value = this.searchValue.trim().toLowerCase();
    if (!value) {
      this.filteredDataa = this.poList;
      return;
    }
    this.filteredDataa = this.poList.filter(po =>
      po.Purchase_Order?.toLowerCase().includes(value) ||
      po.Name1?.toLowerCase().includes(value)||
      po.Amount?.toLowerCase().includes(value)
    );
  }

//   searchPO() {
//   const value = this.searchValue.trim().toLowerCase();
//   if (!value) {
//     this.filteredDataa = this.poList;
//     return;
//   }

//   this.filteredDataa = this.poList.filter(po => {
//     const poLower = {
//       Purchase_Order: po.Purchase_Order?.toLowerCase() || '',
//       Name1: po.Name1?.toLowerCase() || '',
//       Amount: po.Amount?.toLowerCase() || ''
//     };

//     // 🔥 ENHANCED PARTIAL MATCHING
//     const matchesField = (field: string, search: string): boolean => {
//       if (!field || !search) return false;
      
//       // 1. Normal substring
//       if (field.includes(search)) return true;
      
//       // 2. Reverse substring (policy → poly)
//       if (search.includes(field)) return true;
      
//       // 3. First characters match
//       const minLength = Math.min(field.length, search.length, 4);
//       if (field.startsWith(search.substring(0, minLength))) return true;
//       if (search.startsWith(field.substring(0, minLength))) return true;
      
//       return false;
//     };

//     return (
//       matchesField(poLower.Purchase_Order, value) ||
//       matchesField(poLower.Name1, value) ||
//       matchesField(poLower.Amount, value)
//     );
//   });

//   console.log(`🔍 Smart search: "${value}" → ${this.filteredDataa.length} results`);
// }
  // selectPO(po: any) {
  //   this.selectedPO = po;
  //   this.loading = true;
  //   this.isModalOpen = true;
  //   this.canApprovePO = true;

  //   const poNumber = po.Purchase_Order;
  //   this.dataService.getPoPdf(poNumber).subscribe({
  //     next: (blob: Blob) => {
  //       const url = URL.createObjectURL(blob);
  //       this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
  //       this.loading = false;

  //       this.dataService.getCsrfToken(poNumber).subscribe({
  //         next: ({ token, cookie }) => {
  //           this.csrfToken = token;
  //           this.sapCookie = cookie;
  //         }
  //       });
  //     },
  //     error: () => {
  //       this.loading = false;
  //       alert('Failed to load PDF');
  //     }
  //   });

  //   this.speakWithCallback(`PO ${poNumber} selected. Say 1 to approve, 2 to reject, 3 to close.`, () => {
  //     this.startCommandListening();
  //   });
  // }
  selectPO(po: any) {
  this.selectedPO = po;
  this.loading = true;
  this.isModalOpen = false;  // DON'T open modal yet
  this.canApprovePO = false;
  this.pdfUrl = null;

  const poNumber = po.Purchase_Order;

  // // Speak immediately
  // this.speakWithCallback(`PO ${poNumber} selected. Say 1 to approve, 2 to reject, 3 to close.`, () => {
  //   this.startCommandListening();
  // });

  // Track both requests
  let pdfLoaded = false;
  let tokenLoaded = false;

  let checkIfReady = () => {
    if (pdfLoaded && tokenLoaded) {
      this.loading = false;
      this.isModalOpen = true;
      this.canApprovePO = true;
      this.ngZone.run(() => this.cdr.detectChanges()); // Force update
    }
  };

  // 1. GET PDF
  this.dataService.getPoPdf(poNumber).subscribe({
    next: (blob: Blob) => {
      const url = URL.createObjectURL(blob);
      this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
      pdfLoaded = true;
      checkIfReady();
    },
    error: (err) => {
      console.error('PDF Error:', err);
      this.loading = false;
      this.messageService.add({
        severity: 'error',
        summary: 'PDF Failed',
        detail: 'Could not load PO PDF. Please try again.',
        life: 5000
      });
    }
  });

  // 2. GET CSRF TOKEN
  this.dataService.getCsrfToken(poNumber).subscribe({
    next: ({ token, cookie }) => {
      this.csrfToken = token;
      this.sapCookie = cookie;
      tokenLoaded = true;
      checkIfReady();
    },
    error: (err) => {
      console.error('CSRF Token Error:', err);
      this.loading = false;
      this.messageService.add({
        severity: 'error',
        summary: 'Token Failed',
        detail: 'Could not get approval token. Action buttons disabled.',
        life: 6000
      });
      // Still open modal with PDF (if loaded)
      if (pdfLoaded) {
        this.isModalOpen = true;
        this.canApprovePO = false; // Disable buttons
        this.ngZone.run(() => this.cdr.detectChanges());
      }
    }
  });
  // Speak immediately
  this.speakWithCallback(`PO ${poNumber} selected. Please Take Appropriate Action.`, () => {
    this.startCommandListening();
  });
  // After both PDF + token loaded
checkIfReady = () => {
  if (pdfLoaded && tokenLoaded) {
    this.loading = false;
    this.isModalOpen = true;
    this.canApprovePO = true;

    // START LISTENING ONLY AFTER MODAL IS OPEN
    setTimeout(() => {
      this.startCommandListening();
    }, 500);
  }
};
}

  // closePdfView() {
  //   this.selectedPO = null;
  //   this.pdfUrl = null;
  //   this.isModalOpen = false;
  //   this.canApprovePO = false;
  //   this.speakWithCallback("View closed.", () => {});
  // }
//   closePdfView() {
//   this.selectedPO = null;
//   this.pdfUrl = null;
//   this.isModalOpen = false;
//   this.canApprovePO = false;

//   // STOP COMMAND LISTENING
//   this.isCommandListeningActive = false;
//   try { this.commandRecognition.stop(); } catch {}

//   this.speakWithCallback("View closed.", () => {
//     this.restartWakeListenerWithDelay();
//   });
// }
closePdfView() {
  this.selectedPO = null;
  this.pdfUrl = null;
  this.isModalOpen = false;
  this.canApprovePO = false;
  this.loading = false;

  this.isCommandListeningActive = false;
  try { this.commandRecognition.stop(); } catch {}

  // RE-ENABLE WAKE LISTENER
  this.wakeListenerShouldRun = true;

  this.speakWithCallback("", () => {
    this.restartWakeListenerWithDelay(300);
  });
}

  // approvePo() {
  //   // Same as before...
  //   const poNumber = this.selectedPO.Purchase_Order;
  //   const updateData = { ...this.selectedPO, Rel_ind: 'G', Rel_status: 'A1', Action: "approved" };
  //   this.dataService.updatePoRecord(poNumber, updateData, this.csrfToken, this.sapCookie).subscribe({
  //     next: () => {
  //       this.speakWithCallback("PO approved successfully", () => {});
  //       this.closePdfView();
  //       this.loadPOs();
  //       this.messageService.add({ severity: 'sucess', summary: 'Successfull', detail: 'PO approved successfully' });
  //     }
  //   });
  // }
  approvePo() {
  if (!this.canApprovePO || !this.selectedPO) return;

  const poNumber = this.selectedPO.Purchase_Order;
  const updateData = { 
    ...this.selectedPO, 
    Rel_ind: 'G', 
    Rel_status: 'A1', 
    Action: "approved" 
  };

  // Optional: Show loading state
  this.loading = true;

  this.dataService.updatePoRecord(poNumber, updateData, this.csrfToken, this.sapCookie).subscribe({
    next: (response) => {
      console.log('PO Approved:', response);

      // SUCCESS FEEDBACK
      this.messageService.add({ 
        severity: 'success', 
        summary: 'Approved', 
        detail: 'PO approved successfully', 
        life: 4000 
      });

      // VOICE FEEDBACK
      // this.speakWithCallback("PO approved successfully", () => {
      //   console.log("Spoken: PO approved");

      //   // CLOSE + REFRESH
      //   this.closePdfView();
      //   this.loadPOs(); // THIS REFRESHES LEFT PANEL
      // });
      // Inside approvePo() success block
this.speakWithCallback("PO approved successfully", () => {
  console.log("Spoken: PO approved");
  this.searchValue='';
  // CLOSE FIRST
  this.closePdfView();

  // REFRESH LIST
  this.loadPOs();

  // RESTART LISTENING AFTER 1 SECOND (safe delay)
  setTimeout(() => {
    if (!this.isModalOpen) {
      this.restartWakeListenerWithDelay(100);
    }
  }, 100);
});
    },
    error: (err) => {
      console.error('Approve failed:', err);
      this.loading = false;
      this.messageService.add({ 
        severity: 'error', 
        summary: 'Failed', 
        detail: 'Could not approve PO. Please try again.' 
      });
      this.speakWithCallback("Approval failed. Please try again.", () => {});
    },
    complete: () => {
      this.loading = false;
    }
  });
}

  // rejectPo() {
  //   const poNumber = this.selectedPO.Purchase_Order;
  //   const updateData = { ...this.selectedPO, Rel_ind: 'G', Rel_status: 'A1', Action: "reject" };
  //   this.dataService.updatePoRecord(poNumber, updateData, this.csrfToken, this.sapCookie).subscribe({
  //     next: () => {
  //       this.speakWithCallback("PO rejected successfully", () => {});
  //       this.closePdfView();
  //       this.loadPOs();
  //       this.messageService.add({ severity: 'error', summary: 'Rejected', detail: 'PO rejected successfully' });
  //     }
  //   });
  // }
  rejectPo() {
  if (!this.canApprovePO || !this.selectedPO) return;

  const poNumber = this.selectedPO.Purchase_Order;
  const updateData = { 
    ...this.selectedPO, 
    Rel_ind: 'G', 
    Rel_status: 'A1', 
    Action: "reject" 
  };

  this.loading = true;

  this.dataService.updatePoRecord(poNumber, updateData, this.csrfToken, this.sapCookie).subscribe({
    next: (response) => {
      console.log('PO Rejected:', response);

      this.messageService.add({ 
        severity: 'warn', 
        summary: 'Rejected', 
        detail: 'PO rejected successfully', 
        life: 4000 
      });

      // this.speakWithCallback("PO rejected successfully", () => {
      //   this.closePdfView();
      //   this.loadPOs(); // REFRESH LEFT PANEL
      // });
      this.speakWithCallback("PO rejected successfully", () => {
  this.searchValue='';
  this.closePdfView();
  this.loadPOs();
  setTimeout(() => {
    if (!this.isModalOpen) {
      this.restartWakeListenerWithDelay(100);
    }
  }, 1000);
});
    },
    error: (err) => {
      console.error('Reject failed:', err);
      this.loading = false;
      this.messageService.add({ 
        severity: 'error', 
        summary: 'Failed', 
        detail: 'Could not reject PO.' 
      });
      this.speakWithCallback("Rejection failed.", () => {});
    },
    complete: () => {
      this.loading = false;
    }
  });
}

  // Keep all your speech recognition methods (initializeSpeechRecognition, processVoiceCommand, etc.)
  // They remain unchanged from your working version
  // ... [Paste your full speech code here]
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

//   this.wakeRecognition.onresult = (event: any) => {
//     // Only look at the most recent result and only act when it's final
//     const lastIndex = event.results.length - 1;
//     const result = event.results[lastIndex];
//     if (!result.isFinal) {
//       // ignore interim/partial results (shouldn't happen with interimResults=false, but safe)
//       return;
//     }
//     const transcript = result[0].transcript.toLowerCase().trim();
//     console.log('Wake word heard (final):', transcript);

// if (transcript.includes('hi vidya') || transcript.includes('hey vidya') || transcript.includes('hey sam')) {
//   console.log('WAKE WORD DETECTED!');

//   // BLOCK WAKE LISTENER
//   this.wakeListenerShouldRun = false;

//   try { this.wakeRecognition.stop(); } catch {}
//   try { this.commandRecognition.stop(); } catch {}

//   this.unlockSpeech();

//   this.isListeningToUser = true;
//   this.currentTranscription = '';
//   this.cdr.detectChanges();

//   this.speakWithCallback('Yes', () => {
//     console.log('Speech finished → START LISTENING NOW');
//     this.startCommandListening();

//     setTimeout(() => {
//       if (this.isListeningToUser && !this.currentTranscription) {
//         this.isListeningToUser = false;
//         this.cdr.detectChanges();
//       }
//     }, 5000);
//   });
// }

//   };


this.wakeRecognition.onresult = (event: any) => {
  const lastIndex = event.results.length - 1;
  const result = event.results[lastIndex];
  if (!result.isFinal) return;

  const transcript = result[0].transcript.toLowerCase().trim();
  console.log('Wake word heard:', transcript);

  if (transcript.includes('hi vidya') || transcript.includes('hey vidya') || transcript.includes('hey sam')) {
    console.log('WAKE WORD DETECTED!');

    // STOP WAKE LISTENER
    this.wakeListenerShouldRun = false;
    try { this.wakeRecognition.stop(); } catch {}
    try { this.commandRecognition.stop(); } catch {}

    // IMMEDIATELY START LISTENING (no delay!)
    this.isListeningToUser = true;
    this.currentTranscription = '';
    this.cdr.detectChanges();

    // SAY "Yes" BUT DON'T WAIT FOR IT TO FINISH
    this.speakWithCallback('Yes', () => {
      console.log('Speech finished');
    });

    // START LISTENING RIGHT NOW (50ms delay max)
    setTimeout(() => {
      this.startCommandListening();
      console.log('STARTED LISTENING INSTANTLY AFTER "Yes"');
    }, 500);  
    // 🔥 BEEP + START LISTENING
    // setTimeout(() => {
    //   this.playBeep();  // 🎵 BEEP BEFORE MIC
    //   this.startCommandListening();
    //   console.log('🎵 BEEP + STARTED LISTENING INSTANTLY AFTER "Yes"');
    // }, 100);

    // ← THIS IS THE MAGIC

    // Optional: Auto-timeout if user says nothing
    setTimeout(() => {
      if (this.isListeningToUser && !this.currentTranscription) {
        this.isListeningToUser = false;
        this.cdr.detectChanges();
        console.log('User said nothing → back to wake mode');
      }
    }, 6000);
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
  const result = event.results[0];
  if (!result.isFinal) return; // IGNORE INTERIM

  const transcript = result[0].transcript;
  this.currentTranscription = transcript;

  this.ngZone.run(() => {
    this.cdr.detectChanges();
  });

  console.log('Heard:', transcript);

  this.currentTranscription = '';
  this.cdr.detectChanges();

  this.ngZone.run(() => {
    this.processVoiceCommand(transcript);
  });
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
//   this.commandRecognition.onend = () => {
//     this.commandActive = false;
//   console.log('Command recognition ended.');

//   // 🟢 If modal is open, keep listening for “approve po”
//   if (this.isModalOpen) {
//     console.log('Modal open — keep listening for approval commands...');
//     setTimeout(() => this.startCommandListening(), 100);
//     return;
//   }

//   // 🔁 Otherwise, go back to passive wake mode
//   this.isListening = false;
//   this.restartWakeListenerWithDelay();
// };
this.commandRecognition.onend = () => {
  console.log('Command recognition ended.');

  this.isCommandListeningActive = false;
  this.isListening = false;

  // RE-ENABLE WAKE LISTENER
  this.wakeListenerShouldRun = true;

  if (this.isModalOpen && this.selectedPO) {
    console.log('Modal still open → restarting command listening...');
    setTimeout(() => this.startCommandListening(), 400);
    return;
  }

  // Go back to wake mode
  this.restartWakeListenerWithDelay(300);
};


  // start passive wake listener
  try {
    this.wakeRecognition.start();
    console.log('Wake listener started...');
  } catch (e) {
    console.warn('Could not start wakeRecognition:', e);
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

//   // Stop ALL recognizers before speaking
//   try { this.wakeRecognition.stop(); } catch {}
//   try { this.commandRecognition.stop(); } catch {}

//   window.speechSynthesis.cancel(); // Stop any old speech

//   try {
//     this.isSpeaking = true;

//     const utterance = new SpeechSynthesisUtterance(text);
//     utterance.lang = 'en-IN';

//     utterance.onend = () => {
//       console.log("✅ Speech ended");
//       this.isSpeaking = false;

//       // Wait 80 ms to let browser fully release audio
//       setTimeout(() => onEnd(), 80);
//     };

//     utterance.onerror = (err) => {
//       console.warn("❌ Speech error:", err);
//       this.isSpeaking = false;
//       setTimeout(() => onEnd(), 80);
//     };

//     window.speechSynthesis.speak(utterance);

//   } catch (err) {
//     console.warn("❌ speakWithCallback failed:", err);
//     this.isSpeaking = false;
//     setTimeout(() => onEnd(), 80);
//   }
// }
// startCommandListening() {
//   if (!this.commandRecognition) return;

//   // Already running?
//   if (this.commandActive) {
//     console.log("⚠️ commandRecognition already active, skip start");
//     return;
//   }

//   // Stop wake listener before starting command listener
//   try { this.wakeRecognition.stop(); } catch {}

//   this.isListening = true;

//   try {
//     this.commandRecognition.start();
//     console.log("🎤 Command recognizer STARTED");
//   } catch (e) {
//     console.warn("⚠️ Failed to start recognition (retrying)", e);
//     this.isListening = false;

//     // retry once if needed
//     // setTimeout(() => {
//     //   if (!this.commandActive) {
//     //     this.startCommandListening();
//     //   }
//     // }, 200);
//   }
// }
// speakWithCallback(text: string, onEnd: () => void) {
//   console.log("speakWithCallback called");

//   // STOP ALL RECOGNITION BEFORE SPEAKING
//   try { this.wakeRecognition.stop(); } catch {}
//   try { 
//     if (this.isCommandListeningActive) {
//       this.commandRecognition.stop();
//     }
//   } catch {}

//   window.speechSynthesis.cancel();

//   this.isSpeaking = true;

//   const utterance = new SpeechSynthesisUtterance(text);
//   utterance.lang = 'en-IN';

//   utterance.onend = () => {
//     console.log('Speech ended');
//     this.isSpeaking = false;
//     setTimeout(() => onEnd(), 200); // 200ms buffer
//   };

//   utterance.onerror = () => {
//     this.isSpeaking = false;
//     setTimeout(() => onEnd(), 200);
//   };

//   window.speechSynthesis.speak(utterance);
// }

// speakWithCallback(text: string, onEnd: () => void) {
//   console.log("Speaking:", text);

//   // Stop all recognition
//   try { this.wakeRecognition.stop(); } catch {}
//   try { this.commandRecognition.stop(); } catch {}
//   window.speechSynthesis.cancel();

//   const utterance = new SpeechSynthesisUtterance(text);
//   utterance.lang = 'en-IN';
//   utterance.rate = 1.1;  // Slightly faster
//   utterance.pitch = 1;

//   utterance.onend = () => {
//     console.log('Speech ended → callback');
//     this.isSpeaking = false;
//     onEnd(); // ← CALLBACK IMMEDIATELY
//   };

//   utterance.onerror = (e) => {
//     console.warn('Speech error:', e);
//     this.isSpeaking = false;
//     onEnd(); // Still call onEnd
//   };

//   this.isSpeaking = true;
//   window.speechSynthesis.speak(utterance);
// }
// speakWithCallback(text: string, onEnd: () => void) {
//   console.log("Speaking:", text);

//   // STOP MICROPHONE COMPLETELY WHILE SPEAKING
//   try { this.wakeRecognition.stop(); } catch {}
//   try { 
//     if (this.isCommandListeningActive) {
//       this.commandRecognition.stop();
//       this.isCommandListeningActive = false;
//     }
//   } catch {}

//   window.speechSynthesis.cancel();

//   const utterance = new SpeechSynthesisUtterance(text);
//   utterance.lang = 'en-IN';
//   utterance.rate = 1.1;

//   utterance.onend = () => {
//     console.log('Speech ended → callback');
//     this.isSpeaking = false;
    
//     // WAIT 500ms BEFORE RE-STARTING MIC (prevents self-hearing)
//     setTimeout(() => {
//       onEnd();
//     }, 500);
//   };

//   utterance.onerror = () => {
//     this.isSpeaking = false;
//     setTimeout(() => onEnd(), 500);
//   };

//   this.isSpeaking = true;
//   window.speechSynthesis.speak(utterance);
// }
// speakWithCallback(text: string, onEnd: () => void) {
//   console.log("Speaking:", text);

//   // STOP ALL RECOGNITION
//   try { this.wakeRecognition.stop(); } catch {}
//   try { 
//     if (this.isCommandListeningActive) {
//       this.commandRecognition.stop();
//       this.isCommandListeningActive = false;
//     }
//   } catch {}

//   window.speechSynthesis.cancel();

//   // SET SPEAKING = TRUE *BEFORE* SPEAKING
//   this.isSpeaking = true;

//   const utterance = new SpeechSynthesisUtterance(text);
//   utterance.lang = 'en-IN';
//   utterance.rate = 1.1;

//   utterance.onend = () => {
//     console.log('Speech ended → callback');
//     this.isSpeaking = false; // ← NOW safe to set false
//     setTimeout(() => onEnd(), 600); // 600ms buffer
//   };

//   utterance.onerror = () => {
//     this.isSpeaking = false;
//     setTimeout(() => onEnd(), 600);
//   };

//   window.speechSynthesis.speak(utterance);
// }

speakWithCallback(text: string, onEnd: () => void = () => {}) {
  console.log("Speaking:", text);

  // Stop recognition while speaking
  try { this.wakeRecognition?.stop(); } catch {}
  try { this.commandRecognition?.stop(); } catch {}
  window.speechSynthesis.cancel();

  this.isSpeaking = true;

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-IN';
  utterance.rate = 1.2;

  utterance.onend = () => {
    this.isSpeaking = false;
    onEnd(); // ← Only for optional cleanup
  };

  utterance.onerror = () => {
    this.isSpeaking = false;
    onEnd();
  };

  window.speechSynthesis.speak(utterance);
}

// startCommandListening() {
//   if (!this.commandRecognition) return;

//   // PREVENT DUPLICATE STARTS
//   if (this.isCommandListeningActive) {
//     console.log('Command recognition already active — skipping start');
//     return;
//   }

//   // STOP ANY PREVIOUS
//   try { this.commandRecognition.stop(); } catch {}

//   this.isListening = true;
//   this.isCommandListeningActive = true;

//   // SMALL DELAY TO AVOID RACE
//   setTimeout(() => {
//     try {
//       this.commandRecognition.start();
//       console.log('Command recognizer STARTED');
//     } catch (err: any) {
//       console.warn('Failed to start recognition:', err.message);
//       this.isCommandListeningActive = false;
//       this.isListening = false;

//       // AUTO RETRY ONCE AFTER 300ms
//       if (err.message.includes('already started')) {
//         setTimeout(() => this.startCommandListening(), 300);
//       }
//     }
//   }, 100);
// }

startCommandListening() {
  if (!this.commandRecognition || this.isCommandListeningActive) {
    console.log('Already active or not ready');
    return;
  }
  this.isListeningToUser = true;
  this.isCommandListeningActive = true;
  this.isListening = true;

  // Start with tiny delay to avoid race
  setTimeout(() => {
    try {
      this.commandRecognition.start();
      // this.playBeep();
      console.log('MICROPHONE ON — Listening NOW');
      this.isListeningToUser = false;
    } catch (err: any) {
      console.warn('Start failed:', err.message);
      this.isCommandListeningActive = false;
      this.isListening = false;
      // Retry once
      if (err.message.includes('already started')) {
        setTimeout(() => this.startCommandListening(), 100);
      }
    }
  }, 100); // 50ms = perfect
}
// restartWakeListenerWithDelay(delayMs: number = 700) {
//   // small delay prevents immediate restart collisions
//   setTimeout(() => {
//     try {
//       if (this.wakeRecognition && !this.isListening) {
//         this.wakeRecognition.start();
//         console.log('Wake listener restarted...');
//       }
//     } catch (err) {
//       console.warn('Wake listener could not be restarted (likely already running).', err);
//     }
//   }, delayMs);
// }

restartWakeListenerWithDelay(delayMs: number = 700) {
  if (!this.wakeListenerShouldRun) {
    console.log('Wake listener blocked — command mode active');
    return;
  }

  setTimeout(() => {
    try {
      if (this.wakeRecognition && !this.isListening && this.wakeListenerShouldRun) {
        this.wakeRecognition.start();
        console.log('Wake listener restarted...');
      }
    } catch (err) {
      console.warn('Wake listener restart failed:', err);
    }
  }, delayMs);
}
// processVoiceCommand(command: string) {
//   if (this.isSpeaking) {
//     console.log('Ignoring command — I am speaking!');
//     return; // BLOCK ANYTHING WHILE SPEAKING
//   }
  
//   const raw = (command || '').toLowerCase().trim();
//   const cleaned = raw.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
//   console.log('🎤 Processing command (raw):', raw);
//   console.log('🎤 Processing command (cleaned):', cleaned);

//   const approveRegex = /\b(approve|1|one|approved|approve\s*po|approved\s*po|release|released|approve\s*this|approve\s+order)\b/;
//   const closeRegex = /\b(close|3|three|closed|clos|closes|cloze|clothes|shut|dismiss)\b/;
//   const rejectRegex = /\b(reject|2|two|rejected|reject\s*po|rejected\s*po|reject|rejected|reject\s*this|reject\s+order)\b/;

//   // ✅ ONLY approval/close allowed when modal is open
//   if (this.isModalOpen) {
//     console.log('Modal open -> Only approve or close allowed');

//     if (this.canApprovePO && approveRegex.test(cleaned)) {
//       console.log('Voice -> approve matched');
//       this.approvePo();
//       return;
//     }
//     if (this.canApprovePO && rejectRegex.test(cleaned)) {
//       console.log('Voice -> reject matched');
//       this.rejectPo();
//       return;
//     }

//     if (closeRegex.test(cleaned)) {
//       console.log('Voice -> close matched');
//       this.closePOModal();
//       return;
//     }

//     // ✅ Ignore everything else (including numbers)
//     console.log('Ignoring non-approve/close command while modal is open:', cleaned);
//     return;
//   }

//   // ✅ PO OPEN LOGIC (runs only when modal is NOT open)
//   const numMatch = cleaned.match(/(\d+)(?!.*\d)/);
//   if (numMatch) {
//     const number = numMatch[1];
//     console.log('Matched PO number (from cleaned):', number);

//     if (number.length < 6) {
//       const srNo = parseInt(number, 10);
//       const po = this.filteredDataa[srNo - 1];
//       // if (po) this.openModal(po);
//       if (po) this.selectPO(po);
//       else this.speakWithCallback(`PO with serial number ${srNo} not found.`, () => {});
//     } else {
//       const po = this.filteredDataa.find(p => (p.Purchase_Order || p.Ebeln) === number);
//       // if (po) this.openModal(po);
//       if (po) this.selectPO(po);
//       else this.speakWithCallback(`Purchase order ${number} not found.`, () => {});
//     }
//     return;
//   }

//   // unrecognized
//   // this.speakWithCallback('I did not understand. Say show PO with serial number', () => {});
// }

processVoiceCommand(command: string) {
  if (this.isSpeaking) {
    console.log('Ignoring command — I am speaking!');
    return;
  }

  const raw = (command || '').toLowerCase().trim();
  const cleaned = raw.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  console.log('Processing command (raw):', raw);
  console.log('Processing command (cleaned):', cleaned);

  // === EXISTING APPROVE / REJECT / CLOSE LOGIC (UNCHANGED) ===
  // const approveRegex = /\b(approve|1|one|approved|approve\s*po|release)\b/;
  // const rejectRegex = /\b(reject|2|two|rejected|reject\s*po)\b/;
  // const closeRegex = /\b(close|3|three|closed|clos|shut|exit)\b/;
    const approveRegex = /\b(approve|approved|approve\s*po|approved\s*po|release|released|approve\s*this|approve\s+order)\b/;
  const closeRegex = /\b(close|closed|clos|closes|cloze|clothes|shut|dismiss)\b/;
  const rejectRegex = /\b(reject|rejected|reject\s*po|rejected\s*po|reject|rejected|reject\s*this|reject\s+order)\b/;
  const clearRegex = /\b(clear|clea|cler|lear|cle|klear|klier)\b/;

  // 🔥 CLEAR CHECK - FIRST PRIORITY (BEFORE MODAL)
  // if (clearRegex.test(cleaned) && this.searchValue) {
  //   console.log('🧹 CLEAR COMMAND DETECTED!');
  //   this.clearSearchValue();
  //   return;
  // }

  if (this.isModalOpen) {
    if (this.canApprovePO && approveRegex.test(cleaned)) {
      this.approvePo();
      return;
    }
    if (this.canApprovePO && rejectRegex.test(cleaned)) {
      this.rejectPo();
      return;
    }
    if (closeRegex.test(cleaned)) {
      this.closePOModal();
      return;
    }
    console.log('Ignored irrelevant command in modal');
    return;
  }

// // === ULTRA-SMART VENDOR SEARCH (Removes "vendor", ".", ",", "limited", etc.) ===
// const searchVendorRegex = /(search|find|display|get).*(po|purchase order|pos|orders?)(.*for\s+)?(.+)$/i;
// const vendorMatch = raw.match(searchVendorRegex);

// if (vendorMatch) {
//   let vendorName = vendorMatch[4].trim();

//   // Step 1: Remove punctuation at the end (. , ! ?)
//   vendorName = vendorName.replace(/[.,!?]+$/, '').trim();

//   // Step 2: Remove common junk words (case-insensitive)
//   vendorName = vendorName
//     .replace(/\b(vendor|supplier|company|limited|ltd|corp|corporation|inc|pvt|private|the|and|for|of)\b/gi, '')
//     .replace(/\s+/g, ' ')  // collapse multiple spaces
//     .trim();

//   // Step 3: Final cleanup — remove any remaining punctuation
//   vendorName = vendorName.replace(/[^\w\s&()-]/g, ' ').trim();

//   if (vendorName) {
//     console.log('Cleaned Vendor Name →', vendorName);

//     this.searchValue = vendorName;
//     this.searchPO(); // Uses your existing method

//     this.speakWithCallback(`Searching for ${vendorName}`, () => {
//       this.isListeningToUser = false;
//       this.cdr.detectChanges();
//     });
//     return;
//   }
// }

// 🔥 NEW FLEXIBLE SEARCH PATTERNS
  // These regex patterns catch ALL search variations:
  const searchPatterns = [
    // Pattern 1: "search india"
    /^search\s+(.+)$/i,
    
    // Pattern 2: "search poly"
    /^search\s+(\w+)$/i,
    
    // Pattern 3: "find india"
    /^find\s+(.+)$/i,
  
    
    // Pattern 5: "display india"
    /^display\s+(.+)$/i,
    
    // Pattern 6: "get india"
    /^get\s+(.+)$/i,
    
    // Pattern 7: "search for india"
    /^search\s+for\s+(.+)$/i,
    
    // Pattern 8: "find poly"
    /^find\s+(\w+)$/i
  ];

  let searchTerm = null;
  let searchType = '';

  // Test ALL patterns
  for (const pattern of searchPatterns) {
    const match = raw.match(pattern);
    if (match) {
      searchTerm = match[1].trim();
      if (pattern.source.includes('search')) searchType = 'search';
      else if (pattern.source.includes('find')) searchType = 'find';
      else searchType = 'get';
      
      console.log(`🔍 ${searchType.toUpperCase()} MATCHED:`, searchTerm);
      break;
    }
  }

  // 🔥 CLEAN SEARCH TERM
  if (searchTerm) {
    let cleanedSearchTerm = searchTerm
      // Remove punctuation
      .replace(/[.,!?;:'"()]+$/g, '')
      // Remove common junk words
      .replace(/\b(vendor|supplier|company|limited|ltd|corp|corporation|inc|pvt|private|the|and|for|of|in)\b/gi, '')
      // Clean multiple spaces
      .replace(/\s+/g, ' ')
      // Final trim
      .trim();

    // Remove extra spaces and ensure not empty
    cleanedSearchTerm = cleanedSearchTerm.replace(/^\s+|\s+$/g, '');

    if (cleanedSearchTerm) {
      console.log('✅ FINAL SEARCH TERM:', cleanedSearchTerm);

      // EXECUTE SEARCH
      this.searchValue = cleanedSearchTerm;
      this.searchPO();

      // VOICE FEEDBACK
      this.speakWithCallback(`Searching for ${cleanedSearchTerm}`, () => {
        this.isListeningToUser = false;
        this.cdr.detectChanges();
      });
      return;
    }
  }

  // === EXISTING: OPEN PO BY NUMBER (Serial or PO Number) ===
      const numberWords: { [key: string]: string } = {
      'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4',
      'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9', 'ten': '10'
    };

    let processedCommand = cleaned;
    Object.keys(numberWords).forEach(word => {
      processedCommand = processedCommand.replace(new RegExp(`\\b${word}\\b`, 'gi'), numberWords[word]);
    });

  const numMatch = processedCommand.match(/(\d+)(?!.*\d)/);
  if (numMatch) {
    const number = numMatch[1];
    console.log('Matched number:', number);

    if (number.length < 6) {
      const srNo = parseInt(number, 10);
      const po = this.filteredDataa[srNo - 1];
      if (po) {
        this.selectPO(po);
        this.speakWithCallback(`Opening PO number ${srNo}`, () => {});
      } else {
        this.speakWithCallback(`Serial number ${srNo} not found.`, () => {});
      }
    } else {
      const po = this.filteredDataa.find(p => 
        (p.Purchase_Order || p.Ebeln || '').includes(number)
      );
      if (po) {
        this.selectPO(po);
        this.speakWithCallback(`Opening PO ${number}`, () => {});
      } else {
        this.speakWithCallback(`Purchase order ${number} not found.`, () => {});
      }
    }
    return;
  }

  if(this.searchValue){
    if (clearRegex.test(cleaned)) {
      this.clearSearchValue();
      return;
    }
  }

  // === FALLBACK ===
  // this.speakWithCallback('I did not understand. You can say: Search name, or Show PO serial number', () => {
  //   this.isListeningToUser = false;
  //   this.cdr.detectChanges();
  // });
}

// clearSearchValue(){
//   this.searchValue='';
//   this.loadPOs();
// }
clearSearchValue() {
  this.searchValue = '';
  this.filteredDataa = this.poList; // Show all POs
  console.log('🧹 Search cleared - showing all POs');
  
  this.speakWithCallback('Search cleared', () => {
    this.isListeningToUser = false;
    this.cdr.detectChanges();
  });
}
closePOModal(){
  // this.stopCommandRecognition();

      // // ✅ Speak success message
      // this.speakWithCallback("PO approved successfully", () => {
      //   console.log("✅ Finished speaking approval message");

      //   // ✅ Restart recognition only after speech is done
      //   this.startCommandListening();
      // });
      this.searchValue='';
      this.closeModal();
      this.loadPOs();
      // ✅ Speak success message
      this.speakWithCallback("PO Closed", () => {
        console.log("✅ Finished close");

        // ✅ Restart recognition only after speech is done
        this.startCommandListening();
      });
}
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
 startListening() {
    if (this.recognition) {
      this.isListening = true;
      this.recognition.start();
      console.log('Listening...');
    }
  }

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

// new on hover

// Quick Approve
quickApprove(po: any) {
  this.selectedPO = po;
  this.canApprovePO = true;
  this.getCsrfAndApprove(po);
}

// Quick Reject
quickReject(po: any) {
  this.selectedPO = po;
  this.canApprovePO = true;
  this.getCsrfAndReject(po);
}

// Quick Speak
quickSpeak(po: any) {
  const text = `Purchase Order ${po.Purchase_Order} from ${po.Name1}, amount ${po.Amount} ${po.Currency_Key}, created on ${this.formatDate(po.Created_On)}.`;
  this.speakWithCallback(text, () => {});
}

// Helper: Get CSRF then approve
getCsrfAndApprove(po: any) {
  const poNumber = po.Purchase_Order;
  this.dataService.getCsrfToken(poNumber).subscribe({
    next: ({ token, cookie }) => {
      this.csrfToken = token;
      this.sapCookie = cookie;
      this.approvePo();  // Reuse your existing approvePo()
    },
    error: () => {
      alert('Failed to get token. Try opening PO first.');
    }
  });
}

getCsrfAndReject(po: any) {
  const poNumber = po.Purchase_Order;
  this.dataService.getCsrfToken(poNumber).subscribe({
    next: ({ token, cookie }) => {
      this.csrfToken = token;
      this.sapCookie = cookie;
      this.rejectPo();
    },
    error: () => {
      alert('Failed to get token. Try opening PO first.');
    }
  });
}

// Optional: Format date for speech
formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}
// hover end
}