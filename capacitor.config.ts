import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.myapp.voiceapp',
  appName: 'VoiceSearch',
  webDir: 'dist/sapqaapp/browser',  // ✅ corrected path
};

export default config;
