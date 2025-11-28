import { Component, OnInit, OnDestroy, NgZone, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { DataService } from '../../services/data.service';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { SapDatePipe } from '../../pipes/sap-date.pipe';

@Component({
  selector: 'app-po2',
  standalone: true,
  imports: [CommonModule, FormsModule, ToastModule, SapDatePipe],
  templateUrl: './po2.component.html',
  styleUrl: './po2.component.css',
  providers: [MessageService]
})
export class Po2Component implements OnInit, OnDestroy {
  // === UI STATE ===
  searchValue: string = '';
  selectedPO: any = null;
  pdfUrl: SafeResourceUrl | null = null;
  loading = false;
  filteredDataa: any[] = [];
  poList: any[] = [];
  pageSize = 100;
  currentPage = 0;
  isModalOpen = false;
  canApprovePO = false;
  csrfToken = '';
  sapCookie = '';
  showModal: boolean = false;
  hoveredPO: any = null;

  // === VOICE STATE ===
  isListening = false;
  isListeningToUser = false;
  currentTranscription = '';
  isSpeaking = false;

  // === RECOGNITION ===
  private commandRecognition: any;
  private wakeRecognition: any;
  private beepSound = new Audio('../../../assets/beep.mp3');

  // 🔥 NEW: BULLETPROOF STATE MANAGEMENT
   recognitionState: 'idle' | 'wake' | 'command' | 'speaking' = 'idle';
  private recognitionLock = false;
  private cleanupTimeout: any = null;
  private wakeListenerShouldRun = true;

  // === ROLE MAPPING ===
  roleStatusMap: any = { 1: "", 2: "X", 3: "XX", 4: "XXX" };

  constructor(
    private ngZone: NgZone,
    private dataService: DataService,
    private sanitizer: DomSanitizer,
    private messageService: MessageService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.initializeSpeechRecognition();
    this.loadPOs();
  }

  ngOnDestroy() {
    this.cleanupAllRecognition();
  }

  // 🔥 CENTRALIZED STATE MANAGER
  private setRecognitionState(newState: 'idle' | 'wake' | 'command' | 'speaking') {
    console.log(`🔄 State: ${this.recognitionState} → ${newState}`);
    this.recognitionState = newState;
    this.recognitionLock = false;
    this.cdr.detectChanges();
  }

  private isState(state: string): boolean {
    return this.recognitionState === state;
  }

  // 🔥 CLEANUP ALL RECOGNITION
  private cleanupAllRecognition() {
    try {
      this.wakeRecognition?.stop();
      this.commandRecognition?.stop();
    } catch {}
    
    try {
      window.speechSynthesis.cancel();
    } catch {}
    
    if (this.cleanupTimeout) {
      clearTimeout(this.cleanupTimeout);
      this.cleanupTimeout = null;
    }
    
    this.setRecognitionState('idle');
    this.isListeningToUser = false;
    this.isListening = false;
    this.isSpeaking = false;
    this.currentTranscription = '';
  }

  // === SAP PO OPERATIONS ===
  loadPOs() {
    const skip = this.currentPage * this.pageSize;
    this.dataService.getAllPOs(this.pageSize, skip).subscribe({
      next: (res: any) => {
        if (res?.d?.results) {
          this.filteredDataa = res.d.results;
          const role = Number(localStorage.getItem("role"));
          const expectedStatus = this.roleStatusMap[role];
          this.poList = this.filteredDataa.filter((item: any) => item.Rel_status === expectedStatus);
          this.filteredDataa = this.poList;
        }
      },
      error: (err) => console.error("Error loading POs:", err)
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

  searchPO() {
    const value = this.searchValue.trim().toLowerCase();
    if (!value) {
      this.filteredDataa = this.poList;
      return;
    }
    this.filteredDataa = this.poList.filter(po =>
      po.Purchase_Order?.toLowerCase().includes(value) ||
      po.Name1?.toLowerCase().includes(value) ||
      po.Total_amount?.toString().includes(value)
    );
  }

  // 🔥 BULLETPROOF SPEECH RECOGNITION
  initializeSpeechRecognition() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.error('❌ Speech Recognition not supported');
      return;
    }

    // 🔥 WAKE WORD RECOGNIZER (Always Listening)
    this.wakeRecognition = new SpeechRecognition();
    this.wakeRecognition.lang = 'en-IN';
    this.wakeRecognition.continuous = true;
    this.wakeRecognition.interimResults = false;
    this.wakeRecognition.maxAlternatives = 1;

    this.wakeRecognition.onresult = (event: any) => {
      if (this.recognitionLock || !this.isState('wake')) return;
      
      const lastIndex = event.results.length - 1;
      const result = event.results[lastIndex];
      if (!result.isFinal) return;

      const transcript = result[0].transcript.toLowerCase().trim();
      console.log('🔔 Wake word detected:', transcript);

      if (transcript.includes('hi vidya') || transcript.includes('hey vidya') || transcript.includes('hey sam')) {
        this.handleWakeWord();
      }
    };

    this.wakeRecognition.onerror = (err: any) => {
      console.warn('⚠️ Wake error:', err?.error || err);
      if (err?.error !== 'no-speech' && this.isState('wake')) {
        this.restartWakeListener();
      }
    };

    this.wakeRecognition.onend = () => {
      if (this.isState('wake') && this.wakeListenerShouldRun) {
        this.restartWakeListener();
      }
    };

    // 🔥 COMMAND RECOGNIZER
    this.commandRecognition = new SpeechRecognition();
    this.commandRecognition.lang = 'en-IN';
    this.commandRecognition.continuous = false;
    this.commandRecognition.interimResults = true;
    this.commandRecognition.maxAlternatives = 1;

    this.commandRecognition.onresult = (event: any) => {
      if (!this.isState('command')) return;

      const lastResult = event.results[event.results.length - 1];
      
      if (lastResult.isFinal) {
        const transcript = lastResult[0].transcript.trim();
        console.log('✅ Final command:', transcript);
        
        this.ngZone.run(() => {
          this.currentTranscription = transcript;
          this.processVoiceCommand(transcript);
          setTimeout(() => {
            this.currentTranscription = '';
            this.cdr.detectChanges();
          }, 1000);
        });
      } else {
        // Live transcription
        this.currentTranscription = lastResult[0].transcript;
        this.cdr.detectChanges();
      }
    };

    this.commandRecognition.onerror = (err: any) => {
      console.warn('⚠️ Command error:', err?.error || err);
      if (this.isState('command')) {
        this.endCommandListening();
      }
    };

    this.commandRecognition.onend = () => {
      if (this.isState('command')) {
        this.endCommandListening();
      }
    };

    // 🔥 START WAKE LISTENER
    this.setRecognitionState('wake');
    this.startWakeListener();
  }

  // 🔥 WAKE WORD HANDLER
  private handleWakeWord() {
    if (this.recognitionLock) {
      console.log('🔒 Wake word ignored - locked');
      return;
    }

    this.recognitionLock = true;
    console.log('🎉 WAKE WORD DETECTED!');

    this.setRecognitionState('command');
    
    // Stop wake listener
    try { this.wakeRecognition.stop(); } catch {}

    // Visual feedback
    this.isListeningToUser = true;
    this.currentTranscription = '';
    this.cdr.detectChanges();

    // Say "Yes" + Beep
    this.speakWithCallback('Yes', () => {
      this.startCommandListening();
    });

    // Auto-timeout
    setTimeout(() => {
      if (this.isState('command') && !this.currentTranscription) {
        console.log('⏰ No command received - timeout');
        this.endCommandListening();
      }
    }, 7000);
  }

  // 🔥 COMMAND LISTENING
  private startCommandListening() {
    if (this.recognitionLock || !this.isState('command')) {
      console.log('🚫 Cannot start command listening');
      return;
    }

    this.recognitionLock = true;
    this.isListening = true;

    setTimeout(() => {
      try {
        this.commandRecognition.start();
        console.log('🎤 Command listening STARTED');
        this.playBeep();
      } catch (err: any) {
        console.error('❌ Command start failed:', err);
        this.endCommandListening();
      } finally {
        this.recognitionLock = false;
      }
    }, 100);
  }

  private endCommandListening() {
    console.log('🔚 Ending command listening');
    
    try { this.commandRecognition.stop(); } catch {}
    
    this.isListening = false;
    this.isListeningToUser = false;
    this.currentTranscription = '';

    // Modal open? Keep listening
    if (this.isModalOpen && this.selectedPO) {
      console.log('📋 Modal open - restart command listening');
      setTimeout(() => {
        this.setRecognitionState('command');
        this.startCommandListening();
      }, 500);
    } else {
      // Back to wake mode
      console.log('😴 Back to wake mode');
      setTimeout(() => {
        this.wakeListenerShouldRun = true;
        this.setRecognitionState('wake');
        this.startWakeListener();
      }, 300);
    }
    
    this.cdr.detectChanges();
  }

  private startWakeListener() {
    if (!this.isState('wake') || this.recognitionLock || !this.wakeListenerShouldRun) {
      return;
    }

    try {
      this.wakeRecognition.start();
      console.log('👂 Wake listener started');
    } catch (err) {
      console.warn('❌ Wake start failed:', err);
      setTimeout(() => this.startWakeListener(), 1000);
    }
  }

  private restartWakeListener() {
    if (!this.isState('wake')) return;
    
    try { this.wakeRecognition.stop(); } catch {}
    
    setTimeout(() => {
      this.startWakeListener();
    }, 300);
  }

  // 🔥 PERFECT SPEECH SYNTHESIS
  speakWithCallback(text: string, onEnd: () => void = () => {}) {
    if (!text?.trim()) {
      onEnd();
      return;
    }

    console.log('🗣️ Speaking:', text);
    
    // Stop ALL recognition
    try { this.wakeRecognition?.stop(); } catch {}
    try { this.commandRecognition?.stop(); } catch {}
    
    this.setRecognitionState('speaking');
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-IN';
    utterance.rate = 1.1;
    utterance.pitch = 1;
    utterance.volume = 0.9;

    utterance.onend = () => {
      console.log('✅ Speech finished');
      this.isSpeaking = false;
      this.setRecognitionState('command');
      setTimeout(() => onEnd(), 100);
    };

    utterance.onerror = (err) => {
      console.error('❌ Speech error:', err);
      this.isSpeaking = false;
      this.setRecognitionState('command');
      setTimeout(() => onEnd(), 100);
    };

    this.isSpeaking = true;
    window.speechSynthesis.speak(utterance);
  }

  playBeep() {
    try {
      this.beepSound.currentTime = 0;
      this.beepSound.play();
    } catch (e) {
      console.log('🔇 Beep blocked');
    }
  }

  // 🔥 MANUAL BUTTON
  manualCommandStart() {
    if (this.isState('command') || this.isState('speaking')) {
      this.endCommandListening();
      return;
    }

    this.handleWakeWord();
  }

  // 🔥 VOICE COMMAND PROCESSING
  processVoiceCommand(command: string) {
    if (this.isState('speaking')) {
      console.log('⏳ Ignoring command - speaking');
      return;
    }

    const raw = command.toLowerCase().trim();
    const cleaned = raw.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
    console.log('🎤 Processing:', { raw, cleaned });

    // === MODAL COMMANDS ===
    // const approveRegex = /\b(approve|1|one|approved|approve\s*po|release)\b/i;
    // const rejectRegex = /\b(reject|2|two|rejected|reject\s*po)\b/i;
    // const closeRegex = /\b(close|3|three|closed|clos|shut|exit)\b/i;
      const approveRegex = /\b(approve|1|one|approved|approve\s*po|approved\s*po|release|released|approve\s*this|approve\s+order)\b/;
      const closeRegex = /\b(close|3|three|closed|clos|closes|cloze|clothes|shut|dismiss)\b/;
      const rejectRegex = /\b(reject|2|two|rejected|reject\s*po|rejected\s*po|reject|rejected|reject\s*this|reject\s+order)\b/;
      

    if (this.isModalOpen && this.selectedPO) {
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
      console.log('📋 Modal: Ignoring irrelevant command');
      return;
    }

    // === VENDOR SEARCH ===
    const searchVendorRegex = /(search|show|find|display|get).*(po|purchase order|pos|orders?)(.*for\s+)?(.+)$/i;
    const vendorMatch = raw.match(searchVendorRegex);

    if (vendorMatch) {
      let vendorName = vendorMatch[4]?.trim() || '';
      vendorName = vendorName
        .replace(/[.,!?]+$/, '')
        .replace(/\b(vendor|supplier|company|limited|ltd|corp|inc|pvt|private|the|and|for|of)\b/gi, '')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/[^\w\s&()-]/g, ' ')
        .trim();

      if (vendorName) {
        this.searchValue = vendorName;
        this.searchPO();
        this.speakWithCallback(`Searching for ${vendorName}`, () => {
          this.endCommandListening();
        });
        return;
      }
    }

    // === NUMBER COMMANDS ===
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
      console.log('🔢 Matched number:', number);

      if (number.length < 6) {
        const srNo = parseInt(number, 10);
        const po = this.filteredDataa[srNo - 1];
        if (po) {
          this.selectPO(po);
          this.speakWithCallback(`Opening PO number ${srNo}`, () => {});
        } else {
          this.speakWithCallback(`PO number ${srNo} not found`, () => {
            this.endCommandListening();
          });
        }
      } else {
        const po = this.filteredDataa.find(p =>
          (p.Purchase_Order || p.Ebeln || '').includes(number)
        );
        if (po) {
          this.selectPO(po);
          this.speakWithCallback(`Opening PO ${number}`, () => {});
        } else {
          this.speakWithCallback(`Purchase order ${number} not found`, () => {
            this.endCommandListening();
          });
        }
      }
      return;
    }


    // === FALLBACK ===
    this.speakWithCallback(
      'I did not understand. Try: "Show PO one", "Search PO for Intertake", or "Approve"',
      () => {
        this.endCommandListening();
      }
    );
  }

  // === PO OPERATIONS ===
  selectPO(po: any) {
    this.selectedPO = po;
    this.loading = true;
    this.isModalOpen = false;
    this.canApprovePO = false;
    this.pdfUrl = null;

    const poNumber = po.Purchase_Order;
    let pdfLoaded = false;
    let tokenLoaded = false;

    const checkIfReady = () => {
      if (pdfLoaded && tokenLoaded) {
        this.loading = false;
        this.isModalOpen = true;
        this.canApprovePO = true;
        this.cdr.detectChanges();
      }
    };

    // Load PDF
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
          detail: 'Could not load PO PDF',
          life: 5000
        });
      }
    });

    // Load CSRF Token
    this.dataService.getCsrfToken(poNumber).subscribe({
      next: ({ token, cookie }) => {
        this.csrfToken = token;
        this.sapCookie = cookie;
        tokenLoaded = true;
        checkIfReady();
      },
      error: (err) => {
        console.error('Token Error:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Token Failed',
          detail: 'Action buttons disabled',
          life: 6000
        });
        if (pdfLoaded) {
          this.isModalOpen = true;
          this.canApprovePO = false;
          this.cdr.detectChanges();
        }
      }
    });

    this.speakWithCallback(`PO ${poNumber} selected. Please take appropriate action.`, () => {});
  }

  approvePo() {
    if (!this.canApprovePO || !this.selectedPO) return;

    const poNumber = this.selectedPO.Purchase_Order;
    const updateData = { 
      ...this.selectedPO, 
      Rel_ind: 'G', 
      Rel_status: 'A1', 
      Action: "approved" 
    };

    this.loading = true;

    this.dataService.updatePoRecord(poNumber, updateData, this.csrfToken, this.sapCookie).subscribe({
      next: () => {
        this.messageService.add({ 
          severity: 'success', 
          summary: 'Approved', 
          detail: 'PO approved successfully', 
          life: 4000 
        });

        this.speakWithCallback("PO approved successfully", () => {
          this.closePdfView();
          this.loadPOs();
        });
      },
      error: (err) => {
        console.error('Approve failed:', err);
        this.loading = false;
        this.messageService.add({ 
          severity: 'error', 
          summary: 'Failed', 
          detail: 'Could not approve PO' 
        });
        this.speakWithCallback("Approval failed. Please try again.", () => {});
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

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
      next: () => {
        this.messageService.add({ 
          severity: 'warn', 
          summary: 'Rejected', 
          detail: 'PO rejected successfully', 
          life: 4000 
        });

        this.speakWithCallback("PO rejected successfully", () => {
          this.closePdfView();
          this.loadPOs();
        });
      },
      error: (err) => {
        console.error('Reject failed:', err);
        this.loading = false;
        this.messageService.add({ 
          severity: 'error', 
          summary: 'Failed', 
          detail: 'Could not reject PO' 
        });
        this.speakWithCallback("Rejection failed.", () => {});
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  closePdfView() {
    this.selectedPO = null;
    this.pdfUrl = null;
    this.isModalOpen = false;
    this.canApprovePO = false;
    this.loading = false;

    // Cleanup URL
    if (this.pdfUrl) {
      URL.revokeObjectURL(this.pdfUrl as any);
    }

    this.endCommandListening();
  }

  closePOModal() {
    this.closeModal();
    this.loadPOs();
    this.speakWithCallback("PO closed", () => {
      this.endCommandListening();
    });
  }

  closeModal() {
    this.showModal = false;
    if (this.pdfUrl) {
      URL.revokeObjectURL(this.pdfUrl as any);
      this.pdfUrl = null;
    }
    this.selectedPO = null;
    this.isModalOpen = false;
    this.canApprovePO = false;
  }

  // === APPROVAL STATUS ===
  getApprovalLevel(po: any): number {
    const status = po.Rel_status || '';
    if (status.includes('XX')) return 2;
    if (status.includes('X')) return 1;
    return 0;
  }

  getStatusText(po: any): string {
    const level = this.getApprovalLevel(po);
    switch (level) {
      case 2: return 'Level 2 Approved';
      case 1: return 'Level 1 Approved';
      default: return 'Pending';
    }
  }

  // === QUICK ACTIONS ===
  quickApprove(po: any) {
    this.selectedPO = po;
    this.canApprovePO = true;
    this.getCsrfAndApprove(po);
  }

  quickReject(po: any) {
    this.selectedPO = po;
    this.canApprovePO = true;
    this.getCsrfAndReject(po);
  }

  quickSpeak(po: any) {
    const text = `Purchase Order ${po.Purchase_Order} from ${po.Name1}, amount ${po.Total_amount} ${po.Currency_Key}`;
    this.speakWithCallback(text, () => {});
  }

  private getCsrfAndApprove(po: any) {
    const poNumber = po.Purchase_Order;
    this.dataService.getCsrfToken(poNumber).subscribe({
      next: ({ token, cookie }) => {
        this.csrfToken = token;
        this.sapCookie = cookie;
        this.approvePo();
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Token Error',
          detail: 'Try opening PO first'
        });
      }
    });
  }

  private getCsrfAndReject(po: any) {
    const poNumber = po.Purchase_Order;
    this.dataService.getCsrfToken(poNumber).subscribe({
      next: ({ token, cookie }) => {
        this.csrfToken = token;
        this.sapCookie = cookie;
        this.rejectPo();
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Token Error',
          detail: 'Try opening PO first'
        });
      }
    });
  }
}