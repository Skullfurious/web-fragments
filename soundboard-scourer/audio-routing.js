/**
 * Soundpad-Style Audio Output Device Routing & Live Mic Passthrough Mixer.
 *
 * Uses the Web Audio Output Devices API (`AudioContext.setSinkId` with
 * `MediaStreamAudioDestinationNode` + `HTMLMediaElement.setSinkId` fallback)
 * so users can route soundboard playback (and optionally their mixed live mic)
 * directly into a Virtual Audio Cable (e.g., VB-Cable, VoiceMeeter, BlackHole)
 * to feed Discord, OBS, or games like Soundpad.
 */

const SINK_STORAGE_KEY = 'soundboard-scourer:sinkId:v1';

export class AudioRouter {
  constructor() {
    this.selectedSinkId = this._loadSavedSinkId();
    this.sinkAudioEl = null;
    this.mediaDest = null;
    this.micStream = null;
    this.micSource = null;
    this.micGain = null;
    this.micEnabled = false;
    this.audioCtx = null;
    this.outputNode = null;
  }

  _loadSavedSinkId() {
    try {
      return localStorage.getItem(SINK_STORAGE_KEY) || '';
    } catch (_) {
      return '';
    }
  }

  _saveSinkId(id) {
    try {
      localStorage.setItem(SINK_STORAGE_KEY, id || '');
    } catch (_) {}
  }

  isSetSinkIdSupported() {
    const hasEl = typeof HTMLMediaElement !== 'undefined' && 'setSinkId' in HTMLMediaElement.prototype;
    const hasCtx = typeof AudioContext !== 'undefined' && 'setSinkId' in AudioContext.prototype;
    return hasEl || hasCtx;
  }

  /**
   * Attach to an AudioContext and return the destination node that soundboard sources should connect to.
   */
  attachContext(ctx) {
    if (this.audioCtx === ctx && this.outputNode) {
      return this.outputNode;
    }
    this.audioCtx = ctx;

    // If AudioContext.setSinkId is supported, route directly to ctx.destination
    if ('setSinkId' in ctx) {
      this.outputNode = ctx.destination;
      if (this.selectedSinkId) {
        ctx.setSinkId(this.selectedSinkId).catch(() => {});
      }
      return this.outputNode;
    }

    // Fallback: route via MediaStreamAudioDestinationNode -> hidden <audio> element with setSinkId
    if (typeof HTMLMediaElement !== 'undefined' && 'setSinkId' in HTMLMediaElement.prototype) {
      this.mediaDest = ctx.createMediaStreamDestination();
      this.sinkAudioEl = new Audio();
      this.sinkAudioEl.srcObject = this.mediaDest.stream;
      this.sinkAudioEl.autoplay = true;
      if (this.selectedSinkId) {
        this.sinkAudioEl.setSinkId(this.selectedSinkId).catch(() => {});
      }
      this.sinkAudioEl.play().catch(() => {});
      this.outputNode = this.mediaDest;
      return this.outputNode;
    }

    this.outputNode = ctx.destination;
    return this.outputNode;
  }

  /**
   * Enumerate available audio output devices.
   * If unlockLabels is true, requests temporary mic permission so browsers expose real device names.
   */
  async listOutputDevices(unlockLabels = false) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
      return { devices: [], supported: false, labelsUnlocked: false };
    }

    if (unlockLabels && navigator.mediaDevices.getUserMedia) {
      const tempStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      tempStream.getTracks().forEach((t) => t.stop());
    }

    const all = await navigator.mediaDevices.enumerateDevices();
    const outputs = all.filter((d) => d.kind === 'audiooutput');
    const labelsUnlocked = outputs.some((d) => d.label && d.label.trim().length > 0);

    return {
      devices: outputs,
      supported: this.isSetSinkIdSupported(),
      labelsUnlocked,
    };
  }

  /**
   * Switch active output device for both Studio Web Audio and quick preview <audio>.
   */
  async setOutputDevice(deviceId, quickAudioEl = null) {
    this.selectedSinkId = deviceId || '';
    this._saveSinkId(this.selectedSinkId);

    if (this.audioCtx && 'setSinkId' in this.audioCtx) {
      await this.audioCtx.setSinkId(this.selectedSinkId);
    } else if (this.sinkAudioEl && 'setSinkId' in this.sinkAudioEl) {
      await this.sinkAudioEl.setSinkId(this.selectedSinkId);
    }

    if (quickAudioEl && 'setSinkId' in quickAudioEl) {
      await quickAudioEl.setSinkId(this.selectedSinkId).catch(() => {});
    }
  }

  /**
   * Enable or disable live Microphone Passthrough mixed into the same output device.
   */
  async setMicPassthrough(enabled, ctx, gainValue = 1.0) {
    if (!enabled) {
      this.stopMicPassthrough();
      return false;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Microphone capture is not supported in this browser.');
    }

    const dest = this.attachContext(ctx);
    this.stopMicPassthrough();

    this.micStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
      },
    });

    this.micSource = ctx.createMediaStreamSource(this.micStream);
    this.micGain = ctx.createGain();
    this.micGain.gain.value = gainValue;
    this.micSource.connect(this.micGain);
    this.micGain.connect(dest);
    this.micEnabled = true;

    if (this.sinkAudioEl) {
      this.sinkAudioEl.play().catch(() => {});
    }
    return true;
  }

  setMicGain(gainValue) {
    if (this.micGain) {
      this.micGain.gain.value = Math.max(0, Math.min(2, gainValue));
    }
  }

  stopMicPassthrough() {
    if (this.micSource) {
      try { this.micSource.disconnect(); } catch (_) {}
      this.micSource = null;
    }
    if (this.micGain) {
      try { this.micGain.disconnect(); } catch (_) {}
      this.micGain = null;
    }
    if (this.micStream) {
      this.micStream.getTracks().forEach((t) => t.stop());
      this.micStream = null;
    }
    this.micEnabled = false;
  }
}
