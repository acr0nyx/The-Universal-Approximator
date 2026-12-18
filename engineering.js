(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const heatCanvas = $('#heat-map');
  const problemTabs = [...document.querySelectorAll('[data-pinn-problem]')];
  const problemPanels = [...document.querySelectorAll('[data-pinn-problem-panel]')];
  const activationSelect = $('#pinn-activation');
  let selectedProblem = 'burgers';
  let pinnRunId = 0;
  let customActivation = false;
  let lastHeat = null;
  problemTabs.forEach((tab) => tab.addEventListener('click', () => {
    selectedProblem = tab.dataset.pinnProblem;
    pinnRunId += 1;
    lastHeat = null;
    heatCanvas.getContext('2d').clearRect(0, 0, heatCanvas.width, heatCanvas.height);
    $('#pinn-loss').textContent = '—';
    $('#pinn-alpha').textContent = '—';
    $('#pinn-validation-rmse').textContent = '—';
    $('#pinn-counts').textContent = '—';
    if ($('#pinn-run').disabled) {
      const status = $('#pinn-status');
      status.dataset.i18n = 'pinnReady';
      status.textContent = window.uaTranslate ? window.uaTranslate('pinnReady') : 'Choose a case and train its inverse model, or upload measurements.';
    }
    if (!customActivation) activationSelect.value = selectedProblem === 'wave' ? 'sine' : 'tanh';
    problemTabs.forEach((item) => {
      const active = item === tab;
      item.classList.toggle('active', active);
      item.setAttribute('aria-selected', String(active));
    });
    problemPanels.forEach((panel) => {
      const active = panel.id === tab.getAttribute('aria-controls');
      panel.classList.toggle('active', active);
      panel.hidden = !active;
    });
    updatePinnParameterLabel();
  }));
  activationSelect.addEventListener('change', () => { customActivation = true; });

  function drawHeat(result) {
    const box = heatCanvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    if (!box.width || !box.height) return;
    heatCanvas.width = Math.round(box.width*dpr); heatCanvas.height = Math.round(box.height*dpr);
    const ctx = heatCanvas.getContext('2d'), w=heatCanvas.width, h=heatCanvas.height;
    const xs=[...new Set(result.field.map(p=>p.x))].sort((a,b)=>a-b);
    const ts=[...new Set(result.field.map(p=>p.t))].sort((a,b)=>a-b);
    if(xs.length<2||ts.length<2)return;
    const grid=Array.from({length:ts.length},()=>Array(xs.length));
    result.field.forEach(p=>{const xi=xs.indexOf(p.x),ti=ts.indexOf(p.t);grid[ti][xi]=p.u;});
    const sample=(values,position)=>{
      const p=Math.max(0,Math.min(values.length-1,position)),i=Math.floor(p),j=Math.min(values.length-1,i+1);
      return [i,j,p-i];
    };
    const lo=Math.min(...result.field.map(p=>p.u)),hi=Math.max(...result.field.map(p=>p.u)),range=hi-lo||1;
    const image=ctx.createImageData(w,h),stops=[[245,247,248],[220,227,232],[108,122,141],[240,100,82]];
    for(let py=0;py<h;py++)for(let px=0;px<w;px++){
      const [x0,x1,xf]=sample(xs,px/Math.max(1,w-1)*(xs.length-1));
      const [t0,t1,tf]=sample(ts,(1-py/Math.max(1,h-1))*(ts.length-1));
      const a=grid[t0][x0]+(grid[t0][x1]-grid[t0][x0])*xf;
      const b=grid[t1][x0]+(grid[t1][x1]-grid[t1][x0])*xf;
      const c=Math.max(0,Math.min(1,((a+(b-a)*tf)-lo)/range)),q=c*(stops.length-1),s=Math.floor(q),f=q-s,A=stops[s],B=stops[Math.min(stops.length-1,s+1)],i=(py*w+px)*4;
      image.data[i]=Math.round(A[0]+(B[0]-A[0])*f);image.data[i+1]=Math.round(A[1]+(B[1]-A[1])*f);image.data[i+2]=Math.round(A[2]+(B[2]-A[2])*f);image.data[i+3]=255;
    }
    ctx.putImageData(image,0,0);
    ctx.fillStyle='#fff';ctx.strokeStyle='#172b42';ctx.lineWidth=1.5*dpr;
    const observations=result.training||[],stride=Math.max(1,Math.ceil(observations.length/600));
    observations.filter((_point,index)=>index%stride===0).forEach(p=>{const x=(p.x-xs[0])/(xs[xs.length-1]-xs[0])*w,y=(1-(p.t-ts[0])/(ts[ts.length-1]-ts[0]))*h;ctx.beginPath();ctx.arc(x,y,2.4*dpr,0,2*Math.PI);ctx.fill();ctx.stroke();});
    ctx.font=`${10*dpr}px "DM Mono", monospace`;ctx.fillStyle='#172b42';
    ctx.fillText(`t = ${ts[ts.length-1].toFixed(2)}`,7*dpr,13*dpr);
    ctx.fillText(`x = ${xs[0].toFixed(2)}`,7*dpr,h-7*dpr);ctx.textAlign='right';ctx.fillText(`x = ${xs[xs.length-1].toFixed(2)}`,w-7*dpr,h-7*dpr);ctx.textAlign='left';
  }
  function busy(button, status, key) { button.disabled=true; status.dataset.i18n=key; status.textContent=window.uaTranslate ? window.uaTranslate(key) : key; }
  function finish(button) { button.disabled=false; }
  const pinnSource=$('#pinn-source'),trainingFile=$('#pinn-training-file'),validationFile=$('#pinn-validation-file');
  function updatePinnSource(){ $('#training-file-label').hidden=pinnSource.value!=='upload'; }
  pinnSource.addEventListener('change',updatePinnSource);updatePinnSource();
  function updatePinnParameterLabel(){
    const key=selectedProblem==='heat'?'estimatedDiffusivity':selectedProblem==='transport'?'estimatedDispersion':selectedProblem==='wave'?'estimatedWaveSpeed':'estimatedViscosity';
    const label=$('#pinn-parameter-label'),translate=window.uaTranslate||((value)=>value);
    label.dataset.i18n=key;label.textContent=translate(key);
  }
  updatePinnParameterLabel();
  async function readRows(file){
    if(file.size>500_000)throw new Error('CSV files must be smaller than 500 KB.');
    const lines=(await file.text()).replace(/^\uFEFF/,'').split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
    if(lines.length>10001)throw new Error('CSV files may contain at most 10,000 observations.');
    const rows=[];
    for(let i=0;i<lines.length;i++){
      const parts=lines[i].split(',').map(value=>value.trim());
      if(parts.length<3)throw new Error(`CSV line ${i+1} must contain x,t,u.`);
      const values=parts.slice(0,3).map(Number);
      if(values.some(value=>!Number.isFinite(value))){
        if(i===0&&/^(x|t|u)$/i.test(parts[0])&&/^(x|t|u)$/i.test(parts[1])&&/^(x|t|u)$/i.test(parts[2]))continue;
        throw new Error(`CSV line ${i+1} contains a non-numeric value.`);
      }
      rows.push(values);
    }
    return rows;
  }
  $('#pinn-run').addEventListener('click', async (event) => {
    const button=event.currentTarget,status=$('#pinn-status'),runId=++pinnRunId;busy(button,status,'pinnTraining');
    try {
      const problem=selectedProblem;
      let training,referenceParameter;
      if(pinnSource.value==='builtin'){
        const benchmark=window.UAPinn.builtinData(problem);
        training=benchmark.rows;referenceParameter=benchmark.referenceParameter;
      }else{
        if(!trainingFile.files.length)throw new Error('Choose a training CSV file.');
        training=await readRows(trainingFile.files[0]);
      }
      const validation=validationFile.files.length?await readRows(validationFile.files[0]):null;
      if(validationFile.files.length&&!validation.length)throw new Error('The validation CSV contains no observations.');
      const seed=Number($('#pinn-seed').value);
      if(!Number.isInteger(seed)||seed<0||seed>2147483647)throw new Error('Seed must be an integer from 0 to 2147483647.');
      const translate=window.uaTranslate||((key)=>key);
      const result=await window.UAPinn.fitInversePinn({problem,training,validation,referenceParameter,
        validationPercent:Number($('#pinn-validation-percent').value),width:Number($('#pinn-width').value),
        epochs:Number($('#pinn-epochs').value),learningRate:Number($('#pinn-learning-rate').value),
        activation:$('#pinn-activation').value,seed},(epoch,total)=>{
          if(runId!==pinnRunId)return;
          delete status.dataset.i18n;
          status.textContent=translate('pinnTrainingProgress',{epoch,total});
        });
      if(runId!==pinnRunId)return;
      lastHeat=result;drawHeat(result);
      $('#pinn-alpha').textContent=result.metrics.parameter.toFixed(5);
      $('#pinn-validation-rmse').textContent=result.metrics.validationRmse.toExponential(2);
      const reference=result.metrics.referenceParameter;
      const referenceNote=reference===null?'':` · ${translate('reference')} ${reference.toFixed(3)}`;
      $('#pinn-counts').textContent=`${result.trainingCount} ${translate('trainingSamples')} · ${result.validationCount} ${translate('validationSamples')}${referenceNote}`;
      $('#pinn-loss').textContent=`loss ${result.metrics.trainingLoss.toExponential(2)}`;
      const problemNames={heat:'pinnHeatProblem',burgers:'pinnBurgersProblem',transport:'pinnTransportProblem',wave:'pinnWaveProblem'};
      const problemName=translate(problemNames[result.problem]||'pinnBurgersProblem');
      delete status.dataset.i18n;status.textContent=`${translate('trainingDone')} · ${problemName}${result.validationSplit?' · '+translate('validationAutoSplit'):''} · ${translate('noiseFiltered')}`;
    } catch(error) { delete status.dataset.i18n;status.textContent=error.message; } finally { finish(button); }
  });
  window.addEventListener('resize',()=>{if(lastHeat)drawHeat(lastHeat);});
})();
