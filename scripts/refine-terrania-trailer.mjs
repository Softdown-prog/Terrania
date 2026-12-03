// Edição original do trailer sem modificar a jogabilidade, somente vídeo.
import { spawnSync } from 'node:child_process';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
const dir = resolve(process.argv[2] ?? 'artifacts/terrania-trailer');
await mkdir(dir, { recursive: true });
function ff(args) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
  if (r.status !== 0) throw Error('FFmpeg falhou: ' + r.status);
}
const scenes = [
  { id: 'vila', title: 'VILA DA TRAVESSIA' },
  { id: 'campos', title: 'TERRAS DA TRAVESSIA' },
  { id: 'norte', title: 'NORTE GLACIAL' },
  { id: 'sul', title: 'ERMOS DO SUL' },
];
const font = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';
const border = [
  'drawbox=x=11:y=11:w=698:h=1258:color=0x101522@0.65:t=6',
  'drawbox=x=20:y=20:w=680:h=1240:color=0xD9AD61@0.84:t=3',
  'drawbox=x=28:y=28:w=664:h=1224:color=0x71452B@0.78:t=2',
  'drawbox=x=16:y=16:w=74:h=9:color=0xE3B976:t=fill',
  'drawbox=x=16:y=16:w=9:h=74:color=0xE3B976:t=fill',
  'drawbox=x=610:y=16:w=74:h=9:color=0xE3B976:t=fill',
  'drawbox=x=675:y=16:w=9:h=74:color=0xE3B976:t=fill',
  'drawbox=x=16:y=1255:w=74:h=9:color=0xE3B976:t=fill',
  'drawbox=x=16:y=1190:w=9:h=74:color=0xE3B976:t=fill',
  'drawbox=x=610:y=1255:w=74:h=9:color=0xE3B976:t=fill',
  'drawbox=x=675:y=1190:w=9:h=74:color=0xE3B976:t=fill',
  'drawbox=x=76:y=1198:w=548:h=2:color=0xD9AD61@0.65:t=fill',
].join(',');
const text = (value, size, y, color = '0xF8EBCB') =>
   `drawtext=fontfile=${font}:text='${value}':fontsize=${size}:fontcolor=${color}:borderw=2:bordercolor=0x152221:x=(w-text_w)/2:y=${y}`;
const encoding = ['-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', '30', '-video_track_timescale', '15360'];
const intro = join(dir, 'refined-intro.mp4');
const outro = join(dir, 'refined-outro.mp4');
ff(['-f', 'lavfi', '-i', 'color=c=0x101b21:s=720x1280:r=30:d=2.6', '-vf',
  [border,text('TERRANIA',68,478),text('O R I G I N S',28,570,'0xD9AD61'),text('UMA AVENTURA ESPERA POR VOCE',21,650),
   'fade=t=in:st=0:d=0.4','fade=t=out:st=2.25:d=0.35'].join(','), '-t', '2.6', ...encoding, intro]);
ff(['-f', 'lavfi', '-i', 'color=c=0x101b21:s=720x1280:r=30:d=3.0', '-vf',
  [border,text('TERRANIA',62,450),text('JOGUE GRATUITAMENTE',25,560),text('rpg.analysepro.com',32,634,'0xD9AD61'),
   'fade=t=in:st=0:d=0.35','fade=t=out:st=2.5:d=0.45'].join(','), '-t', '3', ...encoding, outro]);
const files = [intro];
for (const scene of scenes) {
  const input = join(dir, scene.id + '.webm');
  const output = join(dir, 'refined-' + scene.id + '.mp4');
  const filter = [
    'fps=30','scale=720:1280:flags=neighbor','setsar=1','format=yuv420p',border,
    'drawbox=x=64:y=1060:w=592:h=65:color=0x0b1821@0.83:t=fill',
    'drawbox=x=64:y=1060:w=592:h=65:color=0xD9AD61@0.8:t=2',
    text(scene.title,26,1080),
    'fade=t=in:st=0:d=0.3','fade=t=out:st=6.7:d=0.3',
  ].join(',');
  ff(['-ss','1.2','-i',input,'-t','7','-vf',filter,...encoding,output]);
  files.push(output);
}
files.push(outro);
const list = join(dir,'refined-concat.txt');
await writeFile(list,files.map(p=>"file '"+p.replaceAll("'","'\\''")+"'").join('\n')+'\n');
const output = join(dir,'terrania-trailer-refinado-vertical.mp4');
ff(['-f','concat','-safe','0','-i',list,'-c','copy','-movflags','+faststart',output]);
const probe = spawnSync('ffprobe',['-v','error','-show_entries','format=duration','-show_entries','stream=codec_name,width,height,r_frame_rate','-of','json',output],{encoding:'utf8'});
if(probe.status !== 0) throw Error('ffprobe falhou');
const info=JSON.parse(probe.stdout), duration=Number(info.format.duration);
if(duration<30 || duration>45 || !info.streams.some(v=>v.width===720&&v.height===1280&&v.codec_name==='h264'))throw Error('MP4 inválido: '+JSON.stringify(info));
const result={output,seconds:duration,bytes:(await stat(output)).size,scenes:scenes.map(x=>x.id),music:false};
await writeFile(join(dir,'refined-report.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2));
