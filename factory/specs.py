# Each scene: voice line, headline (| = new line), widget, start and end parameters, optional badge
S=lambda vo,h,w,a=None,b=None,badge=None:dict(vo=vo,h=h,w=w,a=a or {},b=b if b is not None else (a or {}),badge=badge)
V={
"01-audio-sync":dict(pal=0,title="Audio out of sync? Fix it in OBS in 20 seconds",s=[
 S("Your lips move. Then the sound. Or the other way round.","OUT OF|SYNC?","sync",{"off":300},{"off":300},"VIEWERS LEAVE"),
 S("Your camera takes longer than your mic.","CAMERA IS|SLOWER","sync",{"off":300},{"off":300},"IT NEEDS TIME"),
 S("So clap once on camera, and record it.","CLAP ONCE","clap",{},{},"AND RECORD"),
 S("In O B S, open Advanced Audio Properties, and raise Sync Offset until the clap lines up.","SYNC|OFFSET","sync",{"off":300},{"off":0},"ADVANCED AUDIO")]),
"02-grainy-camera":dict(pal=1,title="Your webcam is not bad. Your light is.",s=[
 S("Grainy camera? Don't buy a new one.","GRAINY|CAMERA?","person",{"noise":1,"light":.35},{"noise":1,"light":.35},"DON'T BUY YET"),
 S("Your camera is not bad. It is starving for light.","IT NEEDS|LIGHT","person",{"noise":1,"light":.35},{"noise":.8,"light":.5},"NOT MEGAPIXELS"),
 S("Move your lamp to half the distance.","HALF THE|DISTANCE","person",{"noise":.8,"light":.5,"lamp":1},{"noise":.1,"light":1,"lamp":.5},"SAME LAMP"),
 S("That is four times more light. For free.","SAME|LAMP","number",{"n":4},{},"MORE LIGHT. FREE.")]),
"03-dropped-frames":dict(pal=2,title="Stream lagging? OBS tells you exactly why",s=[
 S("Stream lagging? O B S already knows why.","STREAM|LAGGING?","stats",{"k":-1},{},"OPEN STATS"),
 S("Dropped frames? That is your internet. Lower the bitrate, or plug in a cable.","IT'S YOUR|INTERNET","stats",{"k":0},{},"LOWER BITRATE"),
 S("Skipped frames? That is your encoder. Use a faster preset.","IT'S YOUR|ENCODER","stats",{"k":1},{},"FASTER PRESET"),
 S("Missed frames? Your graphics card is full. Cap your game.","IT'S YOUR|GPU","stats",{"k":2},{},"CAP YOUR GAME")]),
"04-wall-shadow":dict(pal=3,title="One step makes your video look expensive",s=[
 S("This shadow makes your video look cheap.","THIS|SHADOW","person",{"shadow":1,"light":1},{"shadow":1,"light":1},"LOOKS CHEAP"),
 S("You are too close to the wall.","TOO|CLOSE","room",{"d":.12},{"d":.12},"TO THE WALL"),
 S("Take two steps forward, and bring the light with you.","TWO STEPS|FORWARD","room",{"d":.12},{"d":.62},"LIGHT COMES TOO"),
 S("The shadow falls out of frame. Same room. Same camera.","SHADOW|GONE","person",{"shadow":1,"light":1},{"shadow":0,"light":1},"SAME ROOM")]),
"05-mic-level":dict(pal=4,title="Your mic is too loud. Aim for this number.",s=[
 S("If this turns red, your audio is ruined.","NEVER|RED","meter",{"db":-1},{"db":0},"CLIPPING"),
 S("No plugin can fix clipped sound.","CAN'T BE|FIXED","wave",{"clip":1},{"clip":1},"IT'S GONE"),
 S("Talk at your normal volume, and turn the gain down.","GAIN|DOWN","meter",{"db":-1},{"db":-12},"NORMAL VOICE"),
 S("Aim for peaks around minus twelve.","AIM|FOR","number",{"n":-12},{},"dB. THAT'S IT.")]),
"06-shutter-speed":dict(pal=0,title="Why your video looks choppy (it's not the frame rate)",s=[
 S("Your video looks choppy? Check this one number.","LOOKS|CHOPPY?","fan",{"sh":1},{"sh":1},"1/1000"),
 S("Your shutter is too fast. Every frame is frozen.","TOO|FAST","fan",{"sh":1},{"sh":1},"NO MOTION BLUR"),
 S("Double your frame rate. Twenty five frames? One fiftieth.","DOUBLE IT","number",{"t":"1/50"},{},"AT 25 FPS"),
 S("Now movement looks natural.","SMOOTH","fan",{"sh":1},{"sh":0},"1/50")]),
"07-black-screen-hdcp":dict(pal=1,title="PS5 capture card shows black? Turn this off",s=[
 S("Capture card shows black? It is not broken.","BLACK|SCREEN?","hdmi",{"on":0},{"on":0},"NOT BROKEN"),
 S("It is copy protection. It is called H D C P.","COPY|PROTECTION","hdmi",{"on":0,"lock":1},{"on":0,"lock":1},"HDCP"),
 S("On a P S 5, go to Settings, System, H D M I.","PS5 MENU","steps",{"l":["SETTINGS","SYSTEM","HDMI"]},{},None),
 S("Turn off Enable H D C P. And there is your picture.","TURN IT|OFF","hdmi",{"on":0,"lock":1},{"on":1,"lock":0},"PICTURE'S BACK")]),
"08-atem-webcam":dict(pal=2,title="Your ATEM Mini is secretly a webcam",s=[
 S("Your ATEM Mini is also a webcam.","IT'S A|WEBCAM","atem",{"usb":0},{"usb":0},"ATEM MINI"),
 S("Plug the U S B into your computer.","PLUG IN|USB","atem",{"usb":0},{"usb":1},"ONE CABLE"),
 S("In Zoom, Teams or O B S, choose it as your camera.","PICK IT AS|CAMERA","steps",{"l":["ZOOM","TEAMS","OBS"]},{},None),
 S("Now you cut between four cameras, inside a video call.","4 CAMERAS","atem",{"usb":1,"cut":1},{"usb":1,"cut":1},"IN A CALL")]),
"09-white-balance":dict(pal=3,title="Why your skin changes color mid-video",s=[
 S("Why does your face change color?","ORANGE?|BLUE?","person",{"light":1,"tint":-1},{"light":1,"tint":1},"MID-VIDEO"),
 S("Auto white balance keeps guessing.","AUTO KEEPS|GUESSING","person",{"light":1,"wob":1},{"light":1,"wob":1},"AUTO WB"),
 S("Turn auto off. Daylight lamp? Set fifty six hundred.","SET IT|TO","number",{"t":"5600K"},{},"DAYLIGHT LAMP"),
 S("And turn off the other lamps. One color of light.","ONE|COLOR","person",{"light":1,"tint":-.9},{"light":1,"tint":0},"LOCKED")]),
"10-mic-distance":dict(pal=4,title="Two people, two mics, one echo. Fix it with 3:1",s=[
 S("Two mics, and your podcast sounds hollow?","SOUNDS|HOLLOW?","mics",{"d":.35,"m":.75},{"d":.35,"m":.75},"TWO MICS"),
 S("Each mic is hearing both people.","BOTH HEAR|BOTH","mics",{"d":.35,"m":.75,"x":1},{"d":.35,"m":.75,"x":1},"THAT'S THE ECHO"),
 S("Use the three to one rule.","USE THE|RULE","number",{"t":"3:1"},{},"THREE TO ONE"),
 S("Mic one hand from your mouth. The next mic, three hands away.","1 HAND|3 HANDS","mics",{"d":.35,"m":.75},{"d":1,"m":.3},"CLEAN SOUND")]),
}
