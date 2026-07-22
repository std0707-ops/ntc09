const dates = ['06/04','06/07','06/10','06/13','06/16','06/19','06/22','06/25','06/28','07/01'];
const stations = {
  '基隆': { values: [13,11,3,4,5,9,17,9,5,11], color: '#ff7048' },
  '汐止': { values: [15,12,3,6,6,10,17,11,6,11], color: '#3fa9a0' },
  '板橋': { values: [15,12,3,6,6,12,16,13,7,11], color: '#8d78b5' },
  '士林': { values: [13,12,3,5,6,11,16,13,7,11], color: '#c19440' }
};

const svg = document.querySelector('#line-chart');
const gridLayer = document.querySelector('#grid-layer');
const axisLayer = document.querySelector('#axis-layer');
const linePath = document.querySelector('#line-path');
const areaPath = document.querySelector('#area-path');
const pointLayer = document.querySelector('#point-layer');
const tooltip = document.querySelector('#chart-tooltip');
const chartWrap = document.querySelector('.chart-wrap');
const selectedStation = document.querySelector('#selected-station');
const selectedValue = document.querySelector('#selected-value');
const chartSummary = document.querySelector('#chart-summary');
const chartDesc = document.querySelector('#chart-desc');
const ns = 'http://www.w3.org/2000/svg';
const plot = { left: 58, top: 22, width: 760, height: 280 };
const minY = 0;
const maxY = 20;

function el(name, attrs, text) {
  const node = document.createElementNS(ns, name);
  Object.entries(attrs || {}).forEach(([key, value]) => node.setAttribute(key, value));
  if (text) node.textContent = text;
  return node;
}

function xAt(index) { return plot.left + (index / (dates.length - 1)) * plot.width; }
function yAt(value) { return plot.top + ((maxY - value) / (maxY - minY)) * plot.height; }

function buildAxes() {
  [0,5,10,15,20].forEach((tick) => {
    const y = yAt(tick);
    gridLayer.appendChild(el('line', { x1: plot.left, x2: plot.left + plot.width, y1: y, y2: y, class: 'grid-line' }));
    axisLayer.appendChild(el('text', { x: plot.left - 14, y: y + 4, 'text-anchor': 'end', class: 'axis-label' }, String(tick)));
  });
  dates.forEach((date, index) => {
    axisLayer.appendChild(el('text', { x: xAt(index), y: plot.top + plot.height + 34, 'text-anchor': 'middle', class: 'axis-label' }, date));
  });
  axisLayer.appendChild(el('text', { x: plot.left, y: plot.top - 6, class: 'axis-label' }, 'μg/m³'));
}

function showTooltip(event, station, date, value) {
  const rect = chartWrap.getBoundingClientRect();
  tooltip.textContent = `${station} · 2026/${date} · ${value} μg/m³`;
  tooltip.style.left = `${event.clientX - rect.left}px`;
  tooltip.style.top = `${event.clientY - rect.top}px`;
  tooltip.classList.add('show');
}

function draw(station) {
  const data = stations[station];
  const points = data.values.map((value, index) => [xAt(index), yAt(value)]);
  const line = points.map((point, index) => `${index ? 'L' : 'M'} ${point[0]} ${point[1]}`).join(' ');
  const area = `${line} L ${points[points.length - 1][0]} ${plot.top + plot.height} L ${points[0][0]} ${plot.top + plot.height} Z`;
  linePath.setAttribute('d', line);
  linePath.setAttribute('class', 'chart-line');
  linePath.style.stroke = data.color;
  areaPath.setAttribute('d', area);
  areaPath.setAttribute('class', 'chart-area');
  areaPath.style.fill = `${data.color}1a`;
  pointLayer.replaceChildren();
  points.forEach((point, index) => {
    const circle = el('circle', { cx: point[0], cy: point[1], r: 6, class: 'chart-point', 'aria-label': `${station}，2026年${dates[index].replace('/','月')}日，${data.values[index]}微克每立方公尺` });
    circle.style.stroke = data.color;
    circle.addEventListener('pointerenter', (event) => showTooltip(event, station, dates[index], data.values[index]));
    circle.addEventListener('pointermove', (event) => showTooltip(event, station, dates[index], data.values[index]));
    circle.addEventListener('pointerleave', () => tooltip.classList.remove('show'));
    pointLayer.appendChild(circle);
  });
  const average = data.values.reduce((sum, value) => sum + value, 0) / data.values.length;
  selectedStation.textContent = `${station}測站`;
  const minimum = Math.min(...data.values);
  const maximum = Math.max(...data.values);
  selectedValue.innerHTML = `${average.toFixed(1)} <small>μg/m³</small>`;
  chartSummary.textContent = `平均 ${average.toFixed(1)} · 最低 ${minimum} · 最高 ${maximum} μg/m³`;
  chartDesc.textContent = `目前顯示${station}測站，2026年6月4日至7月1日共10次採樣，平均濃度為每立方公尺${average.toFixed(1)}微克，最低${minimum}，最高${maximum}。`;
}

buildAxes();
draw('基隆');
document.querySelectorAll('.station-button').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.station-button').forEach((item) => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    draw(button.dataset.station);
  });
});

const menuButton = document.querySelector('.menu-button');
const nav = document.querySelector('#site-nav');
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!open));
  nav.classList.toggle('open', !open);
});
nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  menuButton.setAttribute('aria-expanded', 'false');
  nav.classList.remove('open');
}));
