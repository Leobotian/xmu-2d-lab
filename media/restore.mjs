// GitHub mirror: recover the original MP4 without transcoding or external downloads.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const target=new URL('./group-film.mp4',import.meta.url);
const expected='7f863892766be2c61fd220bf86ac90ab4f08f41cfcaa634ad190270f5f5d3fce';
if(!fs.existsSync(target)){
  const data=Buffer.concat(['001','002'].map(id=>fs.readFileSync(new URL('./group-film.mp4.'+id,import.meta.url))));
  if(createHash('sha256').update(data).digest('hex')!==expected)throw Error('视频分卷校验失败，请检查 media 下的两个分卷。');
  fs.writeFileSync(target,data,{flag:'wx'});
  console.log('已还原并校验 media/group-film.mp4');
}
