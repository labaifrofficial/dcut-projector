"""Generate original abstract demo loops with ffmpeg. No third-party footage."""
import subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'public/videos'
colors={
 'after-hours':('0x150e2c','0xff4a16','0x601c61'),
 'electric-dreams':('0x180d32','0x9c63ff','0x372e94'),
 'in-the-cut':('0x0a1d17','0xc1ed37','0x218450'),
 'blue-hour':('0x080b26','0x2586dc','0x41c5be'),
}
for name,c in colors.items():
    subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-f','lavfi','-i',f'gradients=size=640x360:rate=24:c0={c[0]}:c1={c[1]}:c2={c[2]}:n=3:speed=0.12:type=spiral','-t','4','-vf','noise=alls=5:allf=t,vignette=PI/5','-c:v','libx264','-crf','24','-pix_fmt','yuv420p','-movflags','+faststart','-an',str(root/f'{name}.mp4')],check=True)
    subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-ss','1','-i',str(root/f'{name}.mp4'),'-frames:v','1','-update','1',str(root/f'{name}.jpg')],check=True)
