C={
"07-black-screen-hdcp":("PS5 capture card shows black? It is copy protection (HDCP), not a broken card. Settings, System, HDMI, turn off Enable HDCP. Turn it back on to watch streaming apps.","#ps5 #capturecard #obsstudio #streamer #twitchtips"),
"02-grainy-camera":("Grainy webcam? It is starving for light. Move the lamp to half the distance and you get about four times the light. Same lamp, same camera.","#webcam #streamsetup #lighting #contentcreator #streamer"),
"03-dropped-frames":("Open View, Stats in OBS. Dropped frames: network. Skipped frames: encoder. Missed frames: GPU. Three problems, three different fixes.","#obsstudio #obs #streaming #twitchstreamer #livestreaming"),
"01-audio-sync":("Clap once on camera and record it. In OBS, open Advanced Audio Properties and raise Sync Offset on your mic until the clap you hear meets the clap you see.","#obsstudio #audiosync #livestreaming #streamer #videotips"),
"05-mic-level":("Clipped audio cannot be repaired properly. Talk at your normal volume, lower the gain, and aim for peaks around -12 dB.","#audiotips #microphone #podcasting #obsstudio #streamer"),
"04-wall-shadow":("The shadow behind you makes good gear look cheap. Take two steps away from the wall and bring the light with you.","#lighting #videotips #contentcreator #filmmaking #studiosetup"),
"08-atem-webcam":("Your ATEM Mini shows up as a webcam over USB. Pick it as the camera in Zoom, Teams or OBS and cut between four cameras in a call.","#atemmini #blackmagicdesign #zoom #multicam #livestreaming"),
"06-shutter-speed":("Choppy video is often the shutter, not the frame rate. Double your frame rate: 25 fps, 1/50. 30 fps, 1/60.","#shutterspeed #videography #filmmaking #cameratips #cinematography"),
"09-white-balance":("Auto white balance keeps guessing, so your skin changes color. Lock it: 5600K for a daylight lamp, and switch off lamps of another color.","#whitebalance #videotips #lighting #contentcreator #streamsetup"),
"10-mic-distance":("Two mics and a hollow sound? Use 3:1. If your mic is one hand from your mouth, the next mic goes at least three hands from yours.","#podcasting #podcasttips #audiotips #podcastsetup #microphone"),
}
from specs import V
assert set(C)==set(V)
open('out/captions.txt','w').write("\n\n".join(f"{n+1}. {k}.mp4\nTitle: {V[k]['title']}\n{t}\n\nOne fix every day. Free guides: videoledge.com\n{h}" for n,(k,(t,h)) in enumerate(C.items())))
