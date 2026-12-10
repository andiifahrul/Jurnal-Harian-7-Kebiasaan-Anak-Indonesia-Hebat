import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { parseQuestionConfig } from '../../lib/questionUtils';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const BASE_BAR_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: { precision: 0 },
    },
  },
};

const PALETTE = [
  '#059669',
  '#f59e0b',
  '#0284c7',
  '#4f46e5',
  '#0d9488',
  '#7c3aed',
  '#e11d48',
];

export default function HabitCharts({ students, journals, questions, chartRefs }) {
  const studentCounts = students.map((s) => ({
    label: s.display_name || s.full_name.split(' ')[0],
    count: journals.filter((j) => j.student_id === s.id).length,
  }));

  const choiceQuestions = questions
    .map((q) => ({ ...q, _cfg: parseQuestionConfig(q) }))
    .filter((q) => q.question_type !== 'text' && q._cfg.items.length > 0);

  const setRef = (key, title) => (instance) => {
    if (chartRefs?.current) {
      chartRefs.current[key] = instance ? { instance, title } : null;
    }
  };

  return (
    <section className="space-y-4">
      <h2 className="text-base font-extrabold text-slate-900">
        Visualisasi Grafik Monitoring
      </h2>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-slate-800">
            Keaktifan Pengisian per Siswa
          </h3>
          <div className="h-56">
            <Bar
              ref={setRef('activity', 'Grafik Keaktifan Pengisian per Siswa')}
              options={BASE_BAR_OPTIONS}
              data={{
                labels: studentCounts.map((s) => s.label),
                datasets: [
                  {
                    label: 'Total Jurnal',
                    data: studentCounts.map((s) => s.count),
                    backgroundColor: '#059669',
                    borderRadius: 6,
                  },
                ],
              }}
            />
          </div>
        </div>

        {choiceQuestions.map((q, idx) => {
          const opts = q._cfg.items;
          const counts = opts.map((opt) =>
            journals.filter((j) => {
              const ans = (j.answers || []).find((a) => a.question_id === q.id);
              return ans && Array.isArray(ans.answer_values) && ans.answer_values.includes(opt);
            }).length
          );
          const color = PALETTE[(idx + 1) % PALETTE.length];

          return (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <h3 className="mb-3 text-sm font-bold text-slate-800">{q.title}</h3>
              <div className="h-56">
                <Bar
                  ref={setRef(`q_${q.id}`, `Grafik: ${q.title}`)}
                  options={BASE_BAR_OPTIONS}
                  data={{
                    labels: opts,
                    datasets: [
                      {
                        label: 'Jumlah Pilihan',
                        data: counts,
                        backgroundColor: color,
                        borderRadius: 6,
                      },
                    ],
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
