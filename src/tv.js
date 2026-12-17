import * as THREE from 'three';

const CHANNELS = [
  { id: 'off', label: 'Off' },
  { id: 'days', label: 'Ch 3 · Days of Our Lives' },
  { id: 'baywatch', label: 'Ch 7 · Baywatch Sunset' },
  { id: 'knicks', label: 'Ch 9 · Knicks at MSG' },
  { id: 'vhs', label: 'VCR · Archive Tape' },
];

export class TvController {
  constructor({ defaultLabel = 'TV', channelOffset = 0 } = {}) {
    this.defaultLabel = defaultLabel;
    this.channelOffset = channelOffset;

    this.canvas = document.createElement('canvas');
    this.canvas.width = 512;
    this.canvas.height = 384;
    this.ctx = this.canvas.getContext('2d');

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.magFilter = THREE.LinearFilter;

    this.channelIndex = 0;
    this.customMedia = [];
    this.activeCustomIndex = -1;
    this._accum = 0;

    this._drawOff();
  }

  isOn() {
    return this.channelIndex > 0 || this.activeCustomIndex >= 0;
  }

  getChannelLabel() {
    if (this.activeCustomIndex >= 0 && this.customMedia[this.activeCustomIndex]) {
      return `Media · ${this.customMedia[this.activeCustomIndex].label}`;
    }
    return CHANNELS[this.channelIndex]?.label || 'Off';
  }

  cycleChannel() {
    if (this.customMedia.length > 0 && this.channelIndex === CHANNELS.length - 1) {
      this.activeCustomIndex = 0;
      this.channelIndex = 0;
      this._activateCustomMedia(0);
    } else if (this.activeCustomIndex >= 0) {
      this._pauseAllVideos();
      if (this.activeCustomIndex + 1 < this.customMedia.length) {
        this.activeCustomIndex += 1;
        this._activateCustomMedia(this.activeCustomIndex);
      } else {
        this.activeCustomIndex = -1;
        this.channelIndex = 0;
        this._drawOff();
      }
    } else {
      this._pauseAllVideos();
      const totalCh = CHANNELS.length - 1;
      if (this.channelIndex === 0) {
        this.channelIndex = 1 + (this.channelOffset % totalCh);
        this._visitedCount = 1;
      } else if ((this._visitedCount || 1) >= totalCh) {
        this.channelIndex = 0;
        this._visitedCount = 0;
      } else {
        this.channelIndex = (this.channelIndex % totalCh) + 1;
        this._visitedCount = (this._visitedCount || 1) + 1;
      }
      if (this.channelIndex === 0) {
        this._drawOff();
      } else {
        this.drawFrame(performance.now() * 0.001);
      }
    }
    return this.getChannelLabel();
  }

  loadMediaFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return 0;

    let added = 0;
    for (const file of files) {
      const url = URL.createObjectURL(file);
      if (file.type.startsWith('video/')) {
        const video = document.createElement('video');
        video.src = url;
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        this.customMedia.push({ type: 'video', label: file.name, el: video, url });
        added += 1;
      } else if (file.type.startsWith('image/') || file.name.toLowerCase().endsWith('.gif')) {
        const img = new Image();
        img.src = url;
        this.customMedia.push({ type: 'image', label: file.name, el: img, url });
        added += 1;
      }
    }

    if (added > 0) {
      this._pauseAllVideos();
      this.channelIndex = 0;
      this.activeCustomIndex = this.customMedia.length - added;
      this._activateCustomMedia(this.activeCustomIndex);
    }
    return added;
  }

  _pauseAllVideos() {
    for (const item of this.customMedia) {
      if (item.type === 'video' && item.el) item.el.pause();
    }
  }

  _activateCustomMedia(index) {
    const item = this.customMedia[index];
    if (!item) return;
    if (item.type === 'video') item.el.play().catch(() => {});
    this.drawFrame(performance.now() * 0.001);
  }

  _drawOff() {
    const { ctx, canvas } = this;
    const g = ctx.createRadialGradient(256, 175, 24, 256, 192, 290);
    g.addColorStop(0, '#1e2229');
    g.addColorStop(1, '#0b0c10');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.beginPath();
    ctx.ellipse(165, 110, 120, 48, -0.35, 0, Math.PI * 2);
    ctx.fill();
    this.texture.needsUpdate = true;
  }

  _drawScanlines() {
    const { ctx, canvas } = this;
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    for (let y = 0; y < canvas.height; y += 4) {
      ctx.fillRect(0, y, canvas.width, 1);
    }
  }

  drawFrame(t) {
    const { ctx, canvas } = this;
    const w = canvas.width;
    const h = canvas.height;

    if (this.activeCustomIndex >= 0 && this.customMedia[this.activeCustomIndex]) {
      const item = this.customMedia[this.activeCustomIndex];
      ctx.fillStyle = '#0c0d10';
      ctx.fillRect(0, 0, w, h);
      if (item.type === 'video' && item.el.readyState >= 2) {
        ctx.drawImage(item.el, 0, 0, w, h);
      } else if (item.type === 'image' && item.el.complete) {
        ctx.drawImage(item.el, 0, 0, w, h);
      }
      this._drawScanlines();
      this.texture.needsUpdate = true;
      return;
    }

    const ch = CHANNELS[this.channelIndex]?.id;
    if (!ch || ch === 'off') {
      this._drawOff();
      return;
    }

    if (ch === 'days') {
      ctx.fillStyle = '#081814';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(54, 196, 132, 0.16)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }

      const phase = (t * 1.15) % 1;
      ctx.strokeStyle = '#57f29c';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const u = ((x / w) - phase + 1) % 1;
        let pulse = 0;
        if (u > 0.45 && u < 0.49) pulse = -16;
        else if (u >= 0.49 && u < 0.52) pulse = 74;
        else if (u >= 0.52 && u < 0.55) pulse = -36;
        else if (u >= 0.62 && u < 0.68) pulse = -14;
        const y = 195 - pulse;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.fillStyle = 'rgba(14, 12, 24, 0.78)';
      ctx.fillRect(24, 24, w - 48, 72);
      ctx.strokeStyle = '#d7b56b';
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 24, w - 48, 72);
      ctx.fillStyle = '#f6dfb0';
      ctx.textAlign = 'center';
      ctx.font = 'bold 26px Georgia, serif';
      ctx.fillText('DAYS OF OUR LIVES', w / 2, 56);
      ctx.fillStyle = '#8ef5be';
      ctx.font = '15px sans-serif';
      ctx.fillText('DR. DRAKE RAMORAY · EMERGENCY OR', w / 2, 82);
    } else if (ch === 'baywatch') {
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
      sky.addColorStop(0, '#41295a');
      sky.addColorStop(0.55, '#d95b43');
      sky.addColorStop(1, '#f7c86a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h * 0.62);

      ctx.fillStyle = '#ffe596';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.52, 58, 0, Math.PI * 2);
      ctx.fill();

      const sea = ctx.createLinearGradient(0, h * 0.6, 0, h);
      sea.addColorStop(0, '#1f6e8c');
      sea.addColorStop(1, '#0d2b45');
      ctx.fillStyle = sea;
      ctx.fillRect(0, h * 0.6, w, h * 0.4);

      ctx.strokeStyle = 'rgba(255,220,160,0.45)';
      ctx.lineWidth = 3;
      for (let row = 0; row < 5; row++) {
        const baseY = h * 0.66 + row * 24;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 12) {
          const y = baseY + Math.sin(x * 0.04 + t * 3 + row) * 4;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.fillStyle = '#fff3d1';
      ctx.textAlign = 'center';
      ctx.font = 'bold 28px Georgia, serif';
      ctx.fillText('BAYWATCH', w / 2, 54);
    } else if (ch === 'knicks') {
      // Basketball hardwood + animated bouncing orange ball
      ctx.fillStyle = '#c88b4b';
      ctx.fillRect(0, 120, w, h - 120);
      ctx.fillStyle = '#1b356e';
      ctx.fillRect(0, 0, w, 120);
      ctx.fillRect(140, 170, 232, 160);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.strokeRect(140, 170, 232, 160);

      // Animated basketball arc
      const bx = 256 + Math.sin(t * 2.2) * 110;
      const by = 180 + Math.abs(Math.sin(t * 3.8)) * -60;
      ctx.fillStyle = '#ef6a24';
      ctx.beginPath();
      ctx.arc(bx, by, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#24140a';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('MSG LIVE · NY 94  BOS 88', w / 2, 56);
      ctx.fillStyle = '#ffa45b';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('4TH QTR · 01:42', w / 2, 92);
    } else if (ch === 'vhs') {
      ctx.fillStyle = '#102875';
      ctx.fillRect(0, 0, w, h);
      const barY = (t * 95) % h;
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(0, barY, w, 12);

      ctx.fillStyle = '#eef5ff';
      ctx.textAlign = 'left';
      ctx.font = 'bold 28px monospace';
      ctx.fillText('PLAY ▶', 38, 62);
      ctx.fillText('SP', 38, 102);

      const secs = Math.floor(t) % 60;
      const mins = (14 + Math.floor(t / 60)) % 60;
      const clock = `00:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      ctx.textAlign = 'right';
      ctx.fillText(clock, w - 38, 62);

      ctx.textAlign = 'center';
      ctx.font = 'bold 24px monospace';
      ctx.fillText(`${this.defaultLabel} ARCHIVE`, w / 2, 206);
      ctx.font = '18px monospace';
      ctx.fillText('90 BEDFORD ST · GREENWICH VILLAGE', w / 2, 242);
    }

    ctx.fillStyle = 'rgba(12, 16, 20, 0.72)';
    ctx.fillRect(w - 118, 14, 104, 30);
    ctx.fillStyle = '#6cf096';
    ctx.textAlign = 'right';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(`CH 0${this.channelIndex}`, w - 24, 35);

    this._drawScanlines();
    this.texture.needsUpdate = true;
  }

  update(dt, elapsed) {
    if (!this.isOn()) return false;
    this._accum += dt;
    const interval = this.activeCustomIndex >= 0 ? 1 / 24 : 1 / 16;
    if (this._accum >= interval) {
      this._accum = 0;
      this.drawFrame(elapsed);
      return true;
    }
    return false;
  }
}
