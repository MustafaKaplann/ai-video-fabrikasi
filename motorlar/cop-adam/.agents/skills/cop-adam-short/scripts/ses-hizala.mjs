#!/usr/bin/env node
// scripts/ses-hizala.mjs — Fabrikadan gelen hazır sesi (fabrika.py ses: ses-kutusu ya da Gemini) projeye yerleştirir ve altyazıya hizalar.
// assets/voice.mp3 + 1-2 kelimelik (maks ~12 harf) captions.json + captions.js üretir. Ses ÜRETMEZ; ses yalnız fabrikanın ses sisteminden gelir.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k.startsWith('--')) {
      const key = k.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) args[key] = true;
      else {
        args[key] = next;
        i++;
      }
    }
  }
  return args;
}

/**
 * Kelime zaman damgalarini secilen tarzin ritmine gore gruplar:
 * - cop-adam (varsayilan): 1-2 kelime, maks ~12 karakter (Rick's Clips v2)
 * - roblox: tek kelimelik vurucu tempo (referans Roblox Shorts birebir!)
 */
function chunkWordsToCaptions(words, style = 'cop-adam') {
  if (style === 'tarih' || style === 'gizemli-kasaba') {
    // Referans tarihi hikaye short stili: 2-4 kelimelik (maks ~24 karakter) kademeli kelime acilimli bloklar
    const cues = [];
    let buf = [];
    let charCount = 0;

    const flush = () => {
      if (buf.length === 0) return;
      cues.push({
        start: Number(buf[0].start.toFixed(3)),
        end: Number(buf[buf.length - 1].end.toFixed(3)),
        text: buf.map((w) => w.text).join(' '),
        words: buf.map((w) => ({
          text: w.text,
          start: Number(w.start.toFixed(3)),
          end: Number(w.end.toFixed(3)),
        })),
      });
      buf = [];
      charCount = 0;
    };

    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const text = String(w.text || '').trim();
      if (!text) continue;
      const gap = buf.length > 0 ? w.start - buf[buf.length - 1].end : 0;
      const wouldExceedChars = buf.length > 0 && charCount + 1 + text.length > 24;
      const wouldExceedWords = buf.length >= 4;
      const bigPause = gap > 0.28;
      if (wouldExceedChars || wouldExceedWords || bigPause) {
        flush();
      }
      buf.push({ start: w.start, end: Math.max(w.start + 0.06, w.end), text });
      charCount += (buf.length > 1 ? 1 : 0) + text.length;
      if (/[.,!?;:…]["'”’)]*$/.test(text)) {
        flush();
      }
    }
    flush();

    for (let i = 0; i < cues.length - 1; i++) {
      const gap = cues[i + 1].start - cues[i].end;
      if (gap > 0 && gap < 0.22) {
        cues[i].end = cues[i + 1].start;
      }
    }
    return cues;
  }

  if (style === 'roblox') {
    const cues = [];
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const text = String(w.text || '').trim();
      if (!text) continue;
      cues.push({
        start: Number(w.start.toFixed(3)),
        end: Number(Math.max(w.start + 0.08, w.end).toFixed(3)),
        text,
      });
    }
    for (let i = 0; i < cues.length - 1; i++) {
      const gap = cues[i + 1].start - cues[i].end;
      if (gap > 0 && gap < 0.22) {
        cues[i].end = cues[i + 1].start;
      }
    }
    return cues;
  }

  const cues = [];
  let buf = [];
  let charCount = 0;

  const flush = () => {
    if (buf.length === 0) return;
    cues.push({
      start: Number(buf[0].start.toFixed(3)),
      end: Number(buf[buf.length - 1].end.toFixed(3)),
      text: buf.map((w) => w.text).join(' '),
    });
    buf = [];
    charCount = 0;
  };

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const text = w.text.trim();
    if (!text) continue;

    const cleanLen = text.replace(/[^\p{L}\p{N}]/gu, '').length;
    const gap = buf.length > 0 ? w.start - buf[buf.length - 1].end : 0;
    const wouldExceedChars = buf.length > 0 && charCount + 1 + text.length > 12;
    const wouldExceedWords = buf.length >= 2;
    const longStandalone = buf.length > 0 && cleanLen >= 8;
    const prevWasLong = buf.length === 1 && buf[0].text.replace(/[^\p{L}\p{N}]/gu, '').length >= 8;
    const bigPause = gap > 0.22;

    if (wouldExceedChars || wouldExceedWords || longStandalone || prevWasLong || bigPause) {
      flush();
    }

    buf.push({ start: w.start, end: w.end, text });
    charCount += (buf.length > 1 ? 1 : 0) + text.length;

    if (/[.,!?;:…]["'”’)]*$/.test(text)) {
      flush();
    }
  }
  flush();

  // Aradaki mikro bosluklari (<0.18 sn) kapat ki altyazi goz kirpmasin
  for (let i = 0; i < cues.length - 1; i++) {
    const gap = cues[i + 1].start - cues[i].end;
    if (gap > 0 && gap < 0.18) {
      cues[i].end = cues[i + 1].start;
    }
  }
  return cues;
}

/**
 * Mevcut cok-kelimeli captions.json bloklarini ses kaydina %100 sadik kalarak hedef tarzin bloklarina boler.
 */
function rechunkExistingCues(oldCues, style = 'cop-adam') {
  const expandedWords = [];
  for (const cue of oldCues) {
    const parts = String(cue.text || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length <= 1) {
      expandedWords.push({ start: cue.start, end: cue.end, text: cue.text });
      continue;
    }
    const weights = parts.map((p) => Math.max(2, p.replace(/[^\p{L}\p{N}]/gu, '').length));
    const totalW = weights.reduce((a, b) => a + b, 0) || 1;
    const span = Math.max(0.08, cue.end - cue.start);
    let cur = cue.start;
    for (let i = 0; i < parts.length; i++) {
      const d = (weights[i] / totalW) * span;
      expandedWords.push({
        start: cur,
        end: i === parts.length - 1 ? cue.end : cur + d,
        text: parts[i],
      });
      cur += d;
    }
  }
  return chunkWordsToCaptions(expandedWords, style);
}

function restorePunctuation(words, rawText) {
  const tokens = rawText.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === words.length) {
    return words.map((w, i) => ({ ...w, text: tokens[i] }));
  }
  let ti = 0;
  return words.map((w) => {
    const cleanW = w.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    for (let look = ti; look < Math.min(tokens.length, ti + 4); look++) {
      const cleanT = tokens[look].toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
      if (cleanT === cleanW || (cleanW && cleanT.includes(cleanW))) {
        ti = look + 1;
        return { ...w, text: tokens[look] };
      }
    }
    return w;
  });
}

function probeDuration(filePath) {
  const out = execFileSync(
    'ffprobe',
    [
      '-v', 'error',
      '-show_entries', 'format=duration',
      '-of', 'default=noprint_wrappers=1:nokey=1',
      filePath,
    ],
    { encoding: 'utf8' }
  ).trim();
  return Number(out) || 0;
}

function writeCaptionOutputs(projectDir, cues, duration) {
  const jsonPath = path.join(projectDir, 'captions.json');
  const jsPath = path.join(projectDir, 'captions.js');
  fs.writeFileSync(jsonPath, JSON.stringify({ duration, cues }, null, 2) + '\n', 'utf8');
  fs.writeFileSync(
    jsPath,
    `// Otomatik uretildi (scripts/ses-hizala.mjs) — HyperFrames deterministik statik import\n` +
      `export const VOICE_DURATION = ${duration.toFixed(3)};\n` +
      `export const CAPTIONS = ${JSON.stringify(cues, null, 2)};\n`,
    'utf8'
  );
  console.log(`Altyazi yazildi: ${cues.length} blok -> ${path.relative(process.cwd(), jsPath)}`);
}

function estimateWordTimings(text, duration) {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  const weights = tokens.map((t) => {
    const base = Math.max(2, t.length);
    const pause = /[.!?]$/.test(t) ? 4 : /[,;:]$/.test(t) ? 2 : 0;
    return base + pause;
  });
  const totalW = weights.reduce((a, b) => a + b, 0) || 1;
  let cursor = 0.08;
  const usable = Math.max(0.5, duration - 0.16);
  return tokens.map((tok, i) => {
    const dur = (weights[i] / totalW) * usable;
    const item = { start: cursor, end: cursor + dur, text: tok };
    cursor += dur;
    return item;
  });
}

// ---------------------------------------------------------------------------
// Köşeli parantezli ses etiketleri ([pause] gibi) altyazıya asla girmez.
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
const AUDIO_TAG_RE = /\[[^\[\]\n]{1,48}\]/g;

function hasAudioTags(text) {
  return AUDIO_TAG_RE.test(String(text || '')) && ((AUDIO_TAG_RE.lastIndex = 0), true);
}

function stripAudioTags(text) {
  return String(text || '')
    .replace(AUDIO_TAG_RE, ' ')
    .replace(/[ \t]+([.,!?;:…])/g, '$1')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]*\n[ \t]*/g, '\n')
    .trim();
}

function whisperWords(audioPath, cleanText, model = 'small') {
  const pyCode = `
import json, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
audio, prompt, model_name = sys.argv[1:4]
# PyAV surum uyumsuzluklarindan kacmak icin sesi ffmpeg ile 16 kHz mono float32'ye cozeriz
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", audio, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], check=True, capture_output=True).stdout
pcm = np.frombuffer(raw, dtype=np.float32)
m = WhisperModel(model_name, device="cpu", compute_type="int8")
segs, _ = m.transcribe(pcm, language="tr", word_timestamps=True, initial_prompt=prompt[:600], vad_filter=False)
out = []
for s in segs:
    for w in (s.words or []):
        out.append({"text": w.word.strip(), "start": w.start, "end": w.end})
sys.stdout.write(json.dumps(out, ensure_ascii=False))
`;
  console.log(`Kelime zamanlari olculuyor (faster-whisper ${model}, yerel)...`);
  const res = spawnSync(
    'uvx',
    ['--python', '3.12', '--from', 'faster-whisper', 'python', '-c', pyCode, audioPath, cleanText.replace(/\s+/g, ' '), model],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } }
  );
  if (res.status !== 0) throw new Error(`faster-whisper basarisiz: ${(res.stderr || '').trim().split('\n').slice(-3).join(' | ')}`);
  return JSON.parse(res.stdout);
}

const normWord = (s) => String(s).toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}]/gu, '');

function similarity(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return 1 - dp[a.length][b.length] / Math.max(a.length, b.length);
}

// Senaryo kelimelerini (dogru yazim) whisper kelimelerine (dogru zaman) hizalar.
function alignScriptToHeard(cleanText, heard, duration) {
  const tokens = cleanText.split(/\s+/).filter(Boolean);
  const n = tokens.length, m = heard.length;
  const S = tokens.map(normWord), H = heard.map((w) => normWord(w.text));
  const score = (i, j) => {
    const sim = similarity(S[i], H[j]);
    return sim >= 0.999 ? 3 : sim >= 0.6 ? 2 : 0;
  };
  const dp = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) {
      const sc = score(i - 1, j - 1);
      dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1], sc > 0 ? dp[i - 1][j - 1] + sc : -1);
    }
  const match = new Array(n).fill(-1);
  for (let i = n, j = m; i > 0 && j > 0; ) {
    const sc = score(i - 1, j - 1);
    if (sc > 0 && dp[i][j] === dp[i - 1][j - 1] + sc) { match[i - 1] = j - 1; i--; j--; }
    else if (dp[i][j] === dp[i - 1][j]) i--;
    else j--;
  }
  const words = tokens.map((t, i) => (match[i] >= 0 ? { text: t, start: heard[match[i]].start, end: heard[match[i]].end } : { text: t }));
  // Eslesmeyen kelimeleri komsu eslesmeler arasina harf agirligiyla yerlestir
  for (let i = 0; i < n; ) {
    if (words[i].start !== undefined) { i++; continue; }
    let k = i;
    while (k < n && words[k].start === undefined) k++;
    const from = i > 0 ? words[i - 1].end : 0.05;
    const to = k < n ? words[k].start : Math.max(from + 0.2, duration - 0.05);
    const weights = words.slice(i, k).map((w) => Math.max(2, w.text.length));
    const total = weights.reduce((a, b) => a + b, 0);
    let cur = from;
    for (let x = i; x < k; x++) {
      const d = ((to - from) * weights[x - i]) / total;
      words[x].start = cur; words[x].end = cur + d; cur += d;
    }
    i = k;
  }
  const matched = match.filter((x) => x >= 0).length;
  console.log(`Hizalama: ${matched}/${n} senaryo kelimesi sesle eslesti` + (n && matched / n < 0.7 ? ' — DUSUK! Ses metinden farkli olabilir, altyaziyi kontrol et.' : ''));
  return words.map((w) => ({ ...w, end: Math.max(w.end, w.start + 0.06) }));
}

/** Sesin yuksekliginden saniyede 12 agiz acikligi (0..1) cikarir: projects/<ad>/agiz.js (gizemli-kasaba dudak hareketi) */
function writeMouthTrack(projectDir, audioPath) {
  const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', audioPath, '-ac', '1', '-ar', '12000', '-f', 'f32le', '-'], { maxBuffer: 256 * 1024 * 1024 });
  const x = new Float32Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + (pcm.byteLength & ~3)));
  const rms = [];
  for (let i = 0; i < x.length; i += 1000) {
    let e = 0; const end = Math.min(x.length, i + 1000);
    for (let k = i; k < end; k++) e += x[k] * x[k];
    rms.push(Math.sqrt(e / (end - i)));
  }
  const loud = rms.filter((v) => v > 0.02).sort((a, b) => a - b);
  const ref = loud.length ? loud[Math.floor(loud.length * 0.9)] : 1;
  fs.writeFileSync(path.join(projectDir, 'agiz.js'), `export const AGIZ = ${JSON.stringify(rms.map((v) => (v < 0.02 ? 0 : Number(Math.min(1, v / ref).toFixed(2)))))};\n`, 'utf8');
}

function runCustomAudio({ customAudio, text, outMp3, projectDir, style = 'cop-adam', whisperModel }) {
  if (!fs.existsSync(customAudio)) {
    throw new Error(`Ozel ses dosyasi bulunamadi: ${customAudio}`);
  }
  console.log(`Ozel ses dosyasi isleniyor: ${customAudio}`);
  // Sessizlik tirasi ve hiz degisimi YOK: sesin esleri ve suresi oldugu gibi korunur.
  execFileSync('ffmpeg', [
    '-y', '-v', 'error',
    '-i', customAudio,
    '-af', 'highpass=f=122:poles=2,equalizer=f=90:t=q:w=1.0:g=-4.5,equalizer=f=220:t=q:w=1.2:g=-2.0,equalizer=f=3850:t=q:w=1.05:g=3.4,treble=g=3.2:f=8200,acompressor=threshold=-18dB:ratio=2.8:attack=5:release=55,alimiter=limit=-1.5dB',
    '-ar', '48000', '-ac', '2', '-b:a', '192k',
    outMp3,
  ]);
  const duration = probeDuration(outMp3);
  if (style === 'gizemli-kasaba') writeMouthTrack(projectDir, outMp3);
  const clean = stripAudioTags(text);
  if (clean) {
    let words;
    try {
      words = alignScriptToHeard(clean, whisperWords(outMp3, clean, whisperModel), duration);
    } catch (err) {
      console.warn(`UYARI: Kelime zamanlari olculemedi, tahmine dusuldu (altyazi kayabilir): ${err.message.split('\n')[0]}`);
      words = estimateWordTimings(clean, duration);
    }
    const cues = chunkWordsToCaptions(words, style);
    writeCaptionOutputs(projectDir, cues, duration);
  }
  console.log(`Ozel ses hazir: ${path.relative(process.cwd(), outMp3)} (${duration.toFixed(2)} sn, tarz=${style})`);
}

function detectProjectStyle(projectDir, cliStyle) {
  if (cliStyle) return String(cliStyle).toLowerCase().trim();
  const metaPath = path.join(projectDir, 'style.json');
  if (fs.existsSync(metaPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      if (parsed?.style) return String(parsed.style).toLowerCase().trim();
    } catch {}
  }
  return 'cop-adam';
}

async function main() {
  const args = parseArgs(process.argv);
  const projectDir = path.resolve(args.project || '.');
  const assetsDir = path.join(projectDir, 'assets');
  const style = detectProjectStyle(projectDir, args.style);
  fs.mkdirSync(assetsDir, { recursive: true });

  if (args['rechunk-only']) {
    const jsonPath = path.join(projectDir, 'captions.json');
    if (!fs.existsSync(jsonPath)) throw new Error(`captions.json bulunamadi: ${jsonPath}`);
    const parsed = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    writeCaptionOutputs(projectDir, rechunkExistingCues(parsed.cues || [], style), parsed.duration || 60);
    return;
  }
  if (!args['custom-audio']) {
    console.error('Kullanim: node ses-hizala.mjs --project projects/<ad> --custom-audio ses.wav [--script script.txt] [--style cop-adam|roblox|minecraft|tarih|gizemli-kasaba] [--whisper-model small] | --rechunk-only\n' +
      'Ses fabrikadan gelir: py fabrika.py ses cop-adam <ad>  (ses-kutusu\'nda tek dosya varsa o, yoksa Gemini).');
    process.exit(1);
  }
  let text = args.text || '';
  if (!text && args.script) text = fs.readFileSync(path.resolve(args.script), 'utf8').trim();
  else if (!text && fs.existsSync(path.join(projectDir, 'script.txt'))) text = fs.readFileSync(path.join(projectDir, 'script.txt'), 'utf8').trim();
  runCustomAudio({ customAudio: path.resolve(args['custom-audio']), text, outMp3: path.join(assetsDir, 'voice.mp3'), projectDir, style, whisperModel: args['whisper-model'] || 'small' });
}

main().catch((err) => {
  console.error('Ses hizalama hatasi:', err.message || err);
  process.exit(1);
});
