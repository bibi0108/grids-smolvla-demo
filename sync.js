const channels = {gripper:{label:"그리퍼 실측 위치",unit:"점",color:"#12526c"},wrist_flex:{label:"손목 굽힘",unit:"°",color:"#196392"},wrist_roll:{label:"손목 회전",unit:"°",color:"#bc5225"}};
document.querySelectorAll(".sync").forEach((panel) => {
  const key=panel.dataset.trial, video=document.getElementById("v-"+key), canvas=panel.querySelector("canvas"), clock=panel.querySelector(".clock"), trace=traces[key];
  if(!video||!trace||!canvas)return;
  const context=canvas.getContext("2d"), duration=trace.extent/30; let pending=0, signal="gripper";
  const buttons=[...panel.querySelectorAll("[data-signal]")];
  function draw(){
    const width=canvas.clientWidth;if(!panel.open||!width)return;
    const height=canvas.clientHeight,ratio=window.devicePixelRatio||1;canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);context.setTransform(ratio,0,0,ratio,0,0);
    context.fillStyle="#f5fafc";context.fillRect(0,0,width,height);
    const data=trace[signal]||trace.gripper, measured=data.measured||trace.values, target=data.target||measured, style=channels[signal];
    const all=measured.concat(target).filter(Number.isFinite),lo=signal==="gripper"?0:Math.floor(Math.min(...all)/10)*10,hi=signal==="gripper"?100:Math.ceil(Math.max(...all)/10)*10||1;
    const x=f=>38+f/trace.extent*(width-50),y=v=>height-29-(v-lo)/(hi-lo)*(height-62);
    context.font="12px system-ui";context.fillStyle="#203e4b";context.textAlign="left";context.fillText(style.label+" · 실측",8,14);
    context.fillStyle="#596a75";context.fillText("저장 목표",Math.max(105,width-92),14);
    for(let i=0;i<=4;i++){const val=lo+(hi-lo)*i/4;context.strokeStyle="#cad8dd";context.lineWidth=1;context.beginPath();context.moveTo(x(0),y(val));context.lineTo(x(trace.extent),y(val));context.stroke();context.fillStyle="#435b67";context.textAlign="right";context.fillText(val.toFixed(signal==="gripper"?0:1),34,y(val)+4)}
    context.fillStyle="#435b67";context.textAlign="left";context.fillText("0초",x(0),height-8);context.textAlign="right";context.fillText(duration.toFixed(1)+"초",x(trace.extent),height-8);context.textAlign="left";
    for(const [vals,color,dash] of [[measured,style.color,[]],[target,"#707b83",[5,3]]]){context.strokeStyle=color;context.lineWidth=1.8;context.setLineDash(dash);context.beginPath();vals.forEach((v,i)=>{if(i===0)context.moveTo(x(i),y(v));else context.lineTo(x(i),y(v))});context.stroke()}
    context.setLineDash([]);
    trace.events.forEach(([f],i)=>{context.strokeStyle="#a74f17";context.beginPath();context.moveTo(x(f),y(hi));context.lineTo(x(f),y(lo));context.stroke();context.fillStyle="#874609";context.textAlign="center";context.fillText(String(i+1),x(f),y(hi)-3)});
    const frame=Math.min(trace.n-1,Math.floor(video.currentTime*30+0.0001));context.strokeStyle="#b42534";context.lineWidth=2;context.beginPath();context.moveTo(x(frame),y(hi));context.lineTo(x(frame),y(lo));context.stroke();
    clock.textContent=video.currentTime.toFixed(2)+"초 · f"+frame+" · 실측 "+measured[frame].toFixed(2)+style.unit+" · 목표 "+target[frame].toFixed(2)+style.unit;
  }
  function tick(){pending=0;draw();if(panel.open&&!video.paused&&!video.ended)pending=requestAnimationFrame(tick)}
  function update(){if(!pending)pending=requestAnimationFrame(tick)}
  for(const event of ["play","pause","seeking","seeked","timeupdate","loadedmetadata","ended"])video.addEventListener(event,update);
  panel.addEventListener("toggle",update);new ResizeObserver(update).observe(canvas);
  buttons.forEach(button=>button.addEventListener("click",()=>{signal=button.dataset.signal;buttons.forEach(b=>{const selected=b===button;b.setAttribute("aria-pressed",String(selected));});update()}));
  panel.querySelectorAll("ol button").forEach(button=>button.addEventListener("click",()=>{const time=Number(button.dataset.frame)/30;if(video.readyState)video.currentTime=time;else{video.addEventListener("loadedmetadata",()=>{video.currentTime=time},{once:true});video.load()}update()}));
});
