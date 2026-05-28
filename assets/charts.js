// ═══════════════════════════════════════════════════════════
//  CHARTS.JS — Gráficos usando Chart.js 4
// ═══════════════════════════════════════════════════════════

const CHART_DEFAULTS = {
  color: 'rgba(240,240,245,0.9)',
  gridColor: 'rgba(34,34,42,0.8)',
  tickColor: 'rgba(136,136,160,0.6)',
};

Chart.defaults.color = CHART_DEFAULTS.color;
Chart.defaults.borderColor = CHART_DEFAULTS.gridColor;
Chart.defaults.font.family = "'IBM Plex Mono', monospace";
Chart.defaults.font.size = 10;

function makeLabels(n, period='W'){
  const labels = [];
  const now = new Date();
  for(let i=n-1;i>=0;i--){
    const d = new Date(now);
    if(period==='W') d.setDate(d.getDate() - i*7);
    else if(period==='M') d.setMonth(d.getMonth() - i);
    labels.push(d.toLocaleDateString('pt-BR',{month:'short', day:'2-digit'}));
  }
  return labels;
}

// ── GLI LINE CHART ────────────────────────────────────────────
function renderGLIChart(canvasId, data){
  const canvas = document.getElementById(canvasId);
  if(!canvas) return;
  const labels = makeLabels(data.length, 'W');
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0,0,0,200);
  grad.addColorStop(0,'rgba(59,130,246,0.2)');
  grad.addColorStop(1,'rgba(59,130,246,0)');

  new Chart(ctx, {
    type:'line',
    data:{
      labels,
      datasets:[{
        label:'GLI (USD T)',
        data,
        borderColor:'#3b82f6',
        backgroundColor: grad,
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 4,
        borderWidth: 2,
      }]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{display:false}, tooltip:{
        callbacks:{ label: ctx=>`$${ctx.parsed.y.toFixed(2)}T` }
      }},
      scales:{
        x:{ grid:{color:CHART_DEFAULTS.gridColor}, ticks:{maxTicksLimit:8, color:CHART_DEFAULTS.tickColor} },
        y:{ grid:{color:CHART_DEFAULTS.gridColor}, ticks:{
          color:CHART_DEFAULTS.tickColor,
          callback: v=>`$${v.toFixed(1)}T`
        }}
      }
    }
  });
}

// ── STACKED AREA CHART (BC Balanços) ─────────────────────────
function renderStackedAreaChart(canvasId, seriesArray, names, colors){
  const canvas = document.getElementById(canvasId);
  if(!canvas) return;
  const n = seriesArray[0].length;
  const labels = makeLabels(n, 'W');
  const ctx = canvas.getContext('2d');

  new Chart(ctx, {
    type:'line',
    data:{
      labels,
      datasets: seriesArray.map((data,i)=>({
        label: names[i],
        data,
        borderColor: colors[i],
        backgroundColor: colors[i]+'33',
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        borderWidth: 1.5,
      }))
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{ position:'bottom', labels:{boxWidth:10,padding:16} }},
      scales:{
        x:{ grid:{color:CHART_DEFAULTS.gridColor}, ticks:{maxTicksLimit:8,color:CHART_DEFAULTS.tickColor} },
        y:{ stacked:true, grid:{color:CHART_DEFAULTS.gridColor}, ticks:{
          color:CHART_DEFAULTS.tickColor,
          callback: v=>`$${v.toFixed(0)}T`
        }}
      }
    }
  });
}

// ── MULTI-LINE CHART (M2 por país) ───────────────────────────
function renderMultiLineChart(canvasId, seriesArray, names){
  const canvas = document.getElementById(canvasId);
  if(!canvas) return;
  const colors = ['#3b82f6','#a855f7','#14b8a6','#f59e0b'];
  const n = seriesArray[0].length;
  const labels = makeLabels(n, 'M');
  const ctx = canvas.getContext('2d');

  new Chart(ctx, {
    type:'line',
    data:{
      labels,
      datasets: seriesArray.map((data,i)=>({
        label: names[i],
        data,
        borderColor: colors[i],
        backgroundColor: 'transparent',
        tension: 0.4,
        pointRadius: 0,
        borderWidth: 2,
      }))
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{ position:'bottom', labels:{boxWidth:10,padding:16} }},
      scales:{
        x:{ grid:{color:CHART_DEFAULTS.gridColor}, ticks:{maxTicksLimit:8,color:CHART_DEFAULTS.tickColor} },
        y:{ grid:{color:CHART_DEFAULTS.gridColor}, ticks:{
          color:CHART_DEFAULTS.tickColor,
          callback: v=>`$${v.toFixed(0)}T`
        }}
      }
    }
  });
}

// ── BAR CHART (M2 crescimento / taxas) ───────────────────────
function renderBarChart(canvasId, labels, values, colors){
  const canvas = document.getElementById(canvasId);
  if(!canvas) return;
  const ctx = canvas.getContext('2d');

  new Chart(ctx, {
    type:'bar',
    data:{
      labels,
      datasets:[{
        data: values,
        backgroundColor: colors || values.map(v=>v>=0?'rgba(34,197,94,0.4)':'rgba(239,68,68,0.4)'),
        borderColor:     colors || values.map(v=>v>=0?'#22c55e':'#ef4444'),
        borderWidth: 1,
        borderRadius: 4,
      }]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{display:false} },
      scales:{
        x:{ grid:{color:CHART_DEFAULTS.gridColor}, ticks:{color:CHART_DEFAULTS.tickColor} },
        y:{ grid:{color:CHART_DEFAULTS.gridColor}, ticks:{
          color:CHART_DEFAULTS.tickColor,
          callback: v=>`${v}%`
        }}
      }
    }
  });
}

// ── YIELD CURVE LINE CHART ────────────────────────────────────
function renderYieldCurveChart(canvasId, data){
  const canvas = document.getElementById(canvasId);
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const vals = data.map(d=>d.num);

  new Chart(ctx, {
    type:'line',
    data:{
      labels: data.map(d=>d.t),
      datasets:[{
        label:'Yield (%)',
        data: vals,
        borderColor:'#14b8a6',
        backgroundColor:'rgba(20,184,166,0.1)',
        fill:true,
        tension:0.4,
        pointRadius:5,
        pointBackgroundColor:'#14b8a6',
        borderWidth:2,
      }]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{display:false} },
      scales:{
        x:{ grid:{color:CHART_DEFAULTS.gridColor}, ticks:{color:CHART_DEFAULTS.tickColor} },
        y:{ grid:{color:CHART_DEFAULTS.gridColor}, ticks:{
          color:CHART_DEFAULTS.tickColor,
          callback: v=>`${v.toFixed(2)}%`
        }, min: Math.min(...vals)-0.3, max: Math.max(...vals)+0.3 }
      }
    }
  });
}

// ── MINI SPARKLINE ────────────────────────────────────────────
function renderMiniSparkline(canvasId, data, color, showArea=false){
  const canvas = document.getElementById(canvasId);
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const labels = makeLabels(data.length, 'W');

  let grad = null;
  if(showArea){
    grad = ctx.createLinearGradient(0,0,0,80);
    grad.addColorStop(0, color+'44');
    grad.addColorStop(1, color+'00');
  }

  new Chart(ctx, {
    type:'line',
    data:{
      labels,
      datasets:[{
        data,
        borderColor: color,
        backgroundColor: showArea ? grad : 'transparent',
        fill: showArea,
        tension: 0.4,
        pointRadius: 0,
        borderWidth: 1.5,
      }]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{display:false}, tooltip:{enabled:false} },
      scales:{ x:{display:false}, y:{display:false} },
      animation:{duration:0}
    }
  });
}
