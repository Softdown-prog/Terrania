// Edita somente vídeos de gameplay efetivamente gravados; usa FFmpeg existente no runner.
// Não inventa cenas, personagens ou funcionalidades.
import { spawnSync } from 'node:child_process';
import { readFile, writeFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';

const dir = resolve('artifacts/terrania-trailer');
const report = JSON.parse(await readFile(resolve(dir, 'scenes.json'), 'utf8'));
if (report.length < 4) throw new Error('Cenas insuficientes para um trailer real');
const run = (name, args) => {
  const child = spawnSync(name, args, { stdio: 'inherit', encoding: 'utf8' });
  if (child.status !== 0) throw new Error(name + ' falhou: ' + child.status);
};
const font = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';
const size = '720x1280';
const normalize = 'fps=30,scale=720:1280:flags=neighbor,setsar=1,format=yuv420p';
const clips = [];
// Título curto e anúncio final. Texto adicional na tela não altera o jogo.
for (const card of [
  { name: 'abertura', seconds: 2.5, title: 'TERRANIA', subtitle: 'RPG 2D NO NAVEGADOR' },
  { name: 'encerramento', seconds: 3, title: 'TERRANIA', subtitle: 'rpg.analysepro.com' },
]) {
  const path = resolve(dir, card.name + '.mp4');
  const filter = `drawtext=fontfile=${font}:text='${card.title}':fontsize=58:fontcolor=white:x=(w-text_w)/2:y=(h-text_h)/2-55,drawtext=fontfile=${font}:text='${card.subtitle}':fontsize=25:fontcolor=white:x=(w-text_w)/2:y=(h-text_h)/2+40,format=yuv420p`;
  run('ffmpeg', ['-hide_banner','-loglevel','error','-y','-f','lavfi','-i',`color=c=0x101522:s=${size}:r=30:d=${card.seconds}`,'-vf',filter,'-an','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p',path]);
  clips.push({name:card.name,path});
}
const ordered = [clips[0]];
for (const scene of report) {
  const path = resolve(dir, scene.id + '.mp4');
  // Usa 7 segundos da captura, evitando incluir a saída, carregamentos e pausas.
  run('ffmpeg',['-hide_banner','-loglevel','error','-y','-ss','1.4','-i',scene.video,'-t','7','-vf',normalize,'-an','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-r','30',path]);
  ordered.push({name:scene.id,path});
}
ordered.push(clips[1]);
await writeFile(resolve(dir,'concat.txt'), ordered.map(c => `file '${c.path.replaceAll("'", "'\\''")}'`).join('\n')+'\n');
const final = resolve(dir,'terrania-trailer-vertical.mp4');
run('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',resolve(dir,'concat.txt'),'-c','copy','-movflags','+faststart',final]);
const probe = spawnSync('ffprobe',['-v','error','-show_entries','format=duration','-show_entries','stream=width,height','-of','json',final],{encoding:'utf8'});
if(probe.status !== 0)throw new Error('Não foi possível validar MP4');
const info=JSON.parse(probe.stdout);
const duration=Number(info.format.duration);
if(duration<30 || duration>60 || !(info.streams||[]).some(x=>x.width===720&&x.height===1280))throw new Error('Trailer fora do contrato: '+JSON.stringify(info));
console.log(JSON.stringify({final,bytes:(await stat(final)).size,duration,width:720,height:1280,scenes:ordered.map(x=>x.name)},null,2));
