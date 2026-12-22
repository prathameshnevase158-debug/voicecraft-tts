import fs from 'fs/promises';
import path from 'path';
import {fileURLToPath} from 'url';
import {voices} from '../utils/voices.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../audio');
export async function synthesize({text,voice,speed=1,pitch=1}){
 const key=process.env.AZURE_SPEECH_KEY,region=process.env.AZURE_SPEECH_REGION;
 if(!key||!region){const e=new Error('Server speech provider is not configured. Add AZURE_SPEECH_KEY and AZURE_SPEECH_REGION to server/.env, or use Browser voice.');e.status=503;throw e;}
 if(!voices.some(v=>v.name===voice)){const e=new Error('Unsupported voice');e.status=400;throw e;}
 const ssml=`<speak version="1.0" xml:lang="${voices.find(v=>v.name===voice).language}"><voice name="${voice}"><prosody rate="${Math.round((speed-1)*100)}%" pitch="${Math.round((pitch-1)*100)}%">${escapeXml(text)}</prosody></voice></speak>`;
 const response=await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`,{method:'POST',headers:{'Ocp-Apim-Subscription-Key':key,'Content-Type':'application/ssml+xml','X-Microsoft-OutputFormat':'audio-24khz-48kbitrate-mono-mp3','User-Agent':'VoiceCraftTTS'},body:ssml});
 if(!response.ok){const e=new Error(`Speech provider error (${response.status})`);e.status=response.status===429?429:503;throw e;}
 const buffer=Buffer.from(await response.arrayBuffer());await fs.mkdir(root,{recursive:true});const filename=`speech-${Date.now()}-${Math.random().toString(36).slice(2)}.mp3`;await fs.writeFile(path.join(root,filename),buffer);return `/audio/${filename}`;
}
function escapeXml(s){return s.replace(/[<>&'\"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&apos;','"':'&quot;'}[c]));}
