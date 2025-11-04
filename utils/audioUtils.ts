
function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function pcmToWav(pcmData: Uint8Array, sampleRate: number, numChannels: number, bitsPerSample: number): ArrayBuffer {
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataSize = pcmData.length;
  const fileSize = 36 + dataSize;
  
  const buffer = new ArrayBuffer(44);
  const view = new DataView(buffer);
  
  // RIFF header
  writeString(view, 0, 'RIFF');
  view.setUint32(4, fileSize, true);
  writeString(view, 8, 'WAVE');
  
  // "fmt " sub-chunk
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // Sub-chunk size
  view.setUint16(20, 1, true); // Audio format (1 for PCM)
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  
  // "data" sub-chunk
  const dataHeaderBuffer = new ArrayBuffer(8);
  const dataView = new DataView(dataHeaderBuffer);
  writeString(dataView, 0, 'data');
  dataView.setUint32(4, dataSize, true);

  const wavBuffer = new Uint8Array(44 + pcmData.length);
  wavBuffer.set(new Uint8Array(buffer), 0);
  wavBuffer.set(new Uint8Array(dataHeaderBuffer), 44 - 8);
  wavBuffer.set(pcmData, 44);

  // Re-write the correct header for the combined buffer
  const finalView = new DataView(wavBuffer.buffer);
  writeString(finalView, 0, 'RIFF');
  finalView.setUint32(4, 36 + pcmData.length, true);
  writeString(finalView, 8, 'WAVE');
  writeString(finalView, 12, 'fmt ');
  finalView.setUint32(16, 16, true);
  finalView.setUint16(20, 1, true);
  finalView.setUint16(22, numChannels, true);
  finalView.setUint32(24, sampleRate, true);
  finalView.setUint32(28, byteRate, true);
  finalView.setUint16(32, blockAlign, true);
  finalView.setUint16(34, bitsPerSample, true);
  writeString(finalView, 36, 'data');
  finalView.setUint32(40, pcmData.length, true);

  return wavBuffer.buffer;
}

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

export function pcmToWavBlob(base64Audio: string): Blob {
  const pcmData = decode(base64Audio);
  // Gemini TTS provides audio at 24kHz, 1 channel, 16-bit PCM
  const sampleRate = 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  
  const wavBuffer = pcmToWav(pcmData, sampleRate, numChannels, bitsPerSample);
  
  return new Blob([wavBuffer], { type: 'audio/wav' });
}
