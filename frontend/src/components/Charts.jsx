import { Bar, Doughnut } from 'react-chartjs-2'
import 'chart.js/auto'
const C = ['#12306b', '#138808', '#ff9933', '#c0392b', '#5b7db1', '#7a9e3b', '#d9a441']
export const BarChart = ({ labels, data, label, color = C[0], horizontal }) =>
  <Bar data={{ labels, datasets: [{ label, data, backgroundColor: color }] }} options={{ indexAxis: horizontal ? 'y' : 'x', responsive: true, plugins: { legend: { display: false } } }} />
export const MultiBar = ({ labels, sets }) =>
  <Bar data={{ labels, datasets: sets.map((s, i) => ({ label: s.label, data: s.data, backgroundColor: C[i === 0 ? 0 : 1] })) }} options={{ responsive: true }} />
export const Pie = ({ obj }) => <Doughnut data={{ labels: Object.keys(obj), datasets: [{ data: Object.values(obj), backgroundColor: C }] }} options={{ plugins: { legend: { position: 'bottom' } } }} />
