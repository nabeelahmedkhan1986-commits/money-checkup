import { formatGBP, formatCompactGBP } from './data.js';

export function renderRunwayBar(scenario, { dark = false } = {}) {
  const cashMonths = scenario.coveredByOther ? 6 : Math.max(0, Math.min(6, scenario.cashMonths));
  const totalMonths = scenario.coveredByOther ? 6 : Math.max(cashMonths, Math.min(6, scenario.withInvMonths));
  const cashPct = Math.round((cashMonths / 6) * 100);
  const invPct = Math.round((totalMonths / 6) * 100);

  return `
    <div class="mz-runway-meter ${dark ? 'mz-runway-meter--dark' : ''}">
      <div class="mz-meter-track">
        <div class="mz-meter-inv" style="width:${invPct}%"></div>
        <div class="mz-meter-cash mz-fill-${scenario.tone}" style="width:${cashPct}%"></div>
        <div class="mz-meter-ticks" aria-hidden="true">
          <span></span><span></span><span></span><span></span><span></span>
        </div>
      </div>
      <div class="mz-meter-labels">
        <span>0m</span>
        <span>3m</span>
        <span class="mz-meter-goal">6m goal</span>
      </div>
    </div>
  `;
}

export function renderTrendsBar(metrics) {
  const { needs, wants, saved, overspent } = metrics.grid;
  return `
    <div class="mz-trends-bar-wrap">
      <div class="mz-trends-bar" role="img" aria-label="Out of every £100: £${needs} essentials, £${wants} wants, £${saved} left over">
        ${needs > 0 ? `<div class="mz-seg mz-seg-needs" style="width:${needs}%"></div>` : ''}
        ${wants > 0 ? `<div class="mz-seg mz-seg-wants" style="width:${wants}%"></div>` : ''}
        ${!overspent && saved > 0 ? `<div class="mz-seg mz-seg-saved" style="width:${saved}%"></div>` : ''}
      </div>
      <div class="mz-trends-legend">
        <div class="mz-legend-pill">
          <span class="mz-dot mz-seg-needs"></span>
          <span>Essentials</span>
          <strong>£${needs}</strong>
        </div>
        <div class="mz-legend-pill">
          <span class="mz-dot mz-seg-wants"></span>
          <span>Wants</span>
          <strong>£${wants}</strong>
        </div>
        <div class="mz-legend-pill">
          <span class="mz-dot ${overspent ? 'mz-seg-coral' : 'mz-seg-saved'}"></span>
          <span>${overspent ? 'Short' : 'Left over'}</span>
          <strong class="${overspent ? 'c-coral' : 'c-mint'}">${overspent ? formatGBP(Math.abs(metrics.monthlyLeftOver)) : `£${saved}`}</strong>
        </div>
      </div>
    </div>
  `;
}

export function renderYearWaveChart(monthlyWave) {
  const width = 360;
  const height = 160;
  const padL = 42;
  const padR = 14;
  const padT = 18;
  const padB = 26;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const vals = monthlyWave.map((d) => d.running);
  const minVal = Math.min(0, ...vals);
  const maxVal = Math.max(1000, ...vals);
  const range = Math.max(1, maxVal - minVal);

  const x = (i) => padL + (i / 11) * chartW;
  const y = (v) => padT + ((maxVal - v) / range) * chartH;
  const zeroY = y(0);

  const points = monthlyWave.map((d, i) => `${x(i).toFixed(1)},${y(d.running).toFixed(1)}`).join(' ');
  const areaPoints = `${x(0).toFixed(1)},${zeroY.toFixed(1)} ${points} ${x(11).toFixed(1)},${zeroY.toFixed(1)}`;

  const showMinLabel = minVal < 0 && (padT + chartH - zeroY) >= 16;

  const dots = monthlyWave.map((d, i) => {
    const cx = x(i).toFixed(1);
    const cy = y(d.running).toFixed(1);
    const isDip = d.netMonth < 0;
    const isBonus = d.bonus > 0;
    const fill = isDip ? '#FE5C57' : isBonus ? '#00A86B' : '#112331';
    const showMonthLabel = i % 2 === 0 || i === 11;
    return `
      <g>
        <circle cx="${cx}" cy="${cy}" r="${isDip || isBonus ? 4 : 2.6}" fill="${fill}" stroke="#FFFFFF" stroke-width="1.5">
          <title>${d.month}: ${formatGBP(d.netMonth, { signed: true })} · Running: ${formatGBP(d.running)}</title>
        </circle>
        ${showMonthLabel ? `<text x="${cx}" y="${height - 6}" text-anchor="middle" class="svg-axis">${d.short}</text>` : ''}
      </g>
    `;
  }).join('');

  return `
    <svg viewBox="0 0 ${width} ${height}" class="mz-svg" role="img" aria-label="12-month cashflow curve">
      <line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${width - padR}" y2="${zeroY.toFixed(1)}" stroke="#DDE3EA" stroke-dasharray="3 3" stroke-width="1.2" />
      <text x="${padL - 6}" y="${(zeroY + 3).toFixed(1)}" text-anchor="end" class="svg-axis">£0</text>
      <text x="${padL - 6}" y="${padT + 4}" text-anchor="end" class="svg-axis">${formatCompactGBP(maxVal)}</text>
      ${showMinLabel ? `<text x="${padL - 6}" y="${padT + chartH + 4}" text-anchor="end" class="svg-axis">${formatCompactGBP(minVal)}</text>` : ''}
      <polygon points="${areaPoints}" fill="rgba(0, 168, 107, 0.12)" />
      <polyline points="${points}" fill="none" stroke="#00A86B" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />
      ${dots}
    </svg>
  `;
}

export function renderHorizonChart(horizon) {
  const { projection, startAge, endAge } = horizon;
  const width = 360;
  const height = 175;
  const padL = 44;
  const padR = 46;
  const padT = 20;
  const padB = 26;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const maxVal = Math.max(50000, projection[projection.length - 1].high);
  const x = (yr) => padL + (yr / 30) * chartW;
  const y = (val) => padT + ((maxVal - val) / maxVal) * chartH;

  const pathFor = (key) => projection.map((p) => `${x(p.year).toFixed(1)},${y(p[key]).toFixed(1)}`).join(' ');
  const highPts = pathFor('high');
  const medPts = pathFor('med');
  const lowPts = pathFor('low');
  const revLow = [...projection].reverse().map((p) => `${x(p.year).toFixed(1)},${y(p.low).toFixed(1)}`).join(' ');
  const fanArea = `${highPts} ${revLow}`;

  const last = projection[projection.length - 1];
  const age57Year = 57 - startAge;
  const show57 = age57Year > 2 && age57Year < 28;

  return `
    <svg viewBox="0 0 ${width} ${height}" class="mz-svg" role="img" aria-label="30-year growth from age ${startAge} to ${endAge}">
      <line x1="${padL}" y1="${padT + chartH}" x2="${width - padR}" y2="${padT + chartH}" stroke="#E5EAEF" stroke-width="1" />
      <line x1="${padL}" y1="${padT + chartH / 2}" x2="${width - padR}" y2="${padT + chartH / 2}" stroke="#F0F3F6" stroke-width="1" />
      <text x="${padL - 6}" y="${padT + 4}" text-anchor="end" class="svg-axis">${formatCompactGBP(maxVal)}</text>
      <text x="${padL - 6}" y="${padT + chartH + 3}" text-anchor="end" class="svg-axis">£0</text>

      ${show57 ? `
        <line x1="${x(age57Year).toFixed(1)}" y1="${padT}" x2="${x(age57Year).toFixed(1)}" y2="${padT + chartH}" stroke="#F59E0B" stroke-dasharray="3 3" stroke-width="1.2" />
        <text x="${(x(age57Year) + 4).toFixed(1)}" y="${padT + 10}" class="svg-tag">Age 57</text>
      ` : ''}

      <polygon points="${fanArea}" fill="rgba(0, 168, 107, 0.14)" />
      <polyline points="${highPts}" fill="none" stroke="#00A86B" stroke-width="1.5" stroke-dasharray="3 3" />
      <polyline points="${medPts}" fill="none" stroke="#00A86B" stroke-width="2.4" />
      <polyline points="${lowPts}" fill="none" stroke="#68B899" stroke-width="1.4" />

      <text x="${(x(30) + 5).toFixed(1)}" y="${(y(last.high) + 3).toFixed(1)}" class="svg-end">${formatCompactGBP(last.high)}</text>
      <text x="${(x(30) + 5).toFixed(1)}" y="${(y(last.med) + 3).toFixed(1)}" class="svg-end svg-end--mint">${formatCompactGBP(last.med)}</text>
      <text x="${(x(30) + 5).toFixed(1)}" y="${(y(last.low) + 3).toFixed(1)}" class="svg-end">${formatCompactGBP(last.low)}</text>

      ${[0, 10, 20, 30].map((yr) => `
        <text x="${x(yr).toFixed(1)}" y="${height - 6}" text-anchor="middle" class="svg-axis">${startAge + yr}</text>
      `).join('')}
    </svg>
  `;
}
