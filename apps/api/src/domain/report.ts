import type { Report, ReportInput, ReportMonths } from '@yemoja/contract';
import PDFDocument from 'pdfkit';

import { describeDetail, OPTIONS } from '../content/options';
import { getAverages } from './cycle';
import { addMonths, daysBetween, formatDay, formatFull } from './dates';
import { activePatterns, type Dossier } from './dossier';
import { detectPatterns } from './patterns';

export const DISCLAIMER =
  'This lists what was logged in the Yemoja demo, which starts with example data. It is not medical advice and not a diagnosis.';

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** Only what was logged inside the chosen dates. Nothing is inferred. */
export function buildReport(input: ReportInput & { id: string }, dossier: Dossier): Report {
  const { from, to, sections } = input;
  const isInside = (date: string) => date >= from && date <= to;
  const periods = dossier.periods.filter(({ startDate }) => isInside(startDate));
  const entries = dossier.entries
    .filter(({ date }) => isInside(date))
    .sort((a, b) => a.date.localeCompare(b.date));

  const write: Record<ReportInput['sections'][number], () => { title: string; lines: string[] }> = {
    periods: () => {
      const { cycle, period } = getAverages(periods);
      return {
        title: 'Periods',
        lines: [
          ...(cycle && period
            ? [`Average cycle ${plural(cycle, 'day')}. Average period ${plural(period, 'day')}.`]
            : []),
          ...periods.map(({ startDate, endDate, days }) => {
            const heavy = days.filter(({ flow }) => flow.endsWith('heavy')).length;
            const clots = days.filter((day) => day.clots).length;
            const length = endDate ? plural(daysBetween(startDate, endDate) + 1, 'day') : 'ongoing';
            return `${formatDay(startDate)}, ${length}, ${plural(heavy, 'heavy day')}${clots ? `, clots on ${plural(clots, 'day')}` : ''}`;
          }),
        ],
      };
    },
    symptoms: () => {
      const counts = new Map<string, { days: Set<string>; severe: Set<string> }>();
      for (const { date, selections } of entries) {
        for (const { option, details } of selections) {
          if (!OPTIONS.get(option)?.isSymptom) continue;
          const count = counts.get(option) ?? { days: new Set(), severe: new Set() };
          count.days.add(date);
          if (describeDetail(option, 'severity', details.severity ?? '') === 'Severe') count.severe.add(date);
          counts.set(option, count);
        }
      }
      return {
        title: 'Symptoms',
        lines: [...counts]
          .sort(([, a], [, b]) => b.days.size - a.days.size)
          .map(
            ([option, { days, severe }]) =>
              `${OPTIONS.get(option)!.name}, logged on ${plural(days.size, 'day')}${severe.size ? `, severe on ${severe.size}` : ''}`,
          ),
      };
    },
    patterns: () => {
      const muted = new Set(dossier.patterns.map(({ key }) => key));
      for (const { key } of activePatterns(dossier)) muted.delete(key);
      const lines = detectPatterns(periods, entries)
        .filter(({ key }) => !muted.has(key))
        .map(
          ({ title, evidence, cycles }) =>
            `${title}. ${evidence}. Dates ${cycles
              .flatMap(({ dates }) => dates)
              .map(formatDay)
              .join(', ')}.`,
        );
      return {
        title: 'Patterns',
        lines:
          lines.length > 0
            ? lines
            : ['No patterns in these dates. It takes at least 3 full cycles to spot one.'],
      };
    },
    changes: () => ({
      title: 'Medication and contraception changes',
      lines: dossier.markers
        .filter(({ date }) => isInside(date))
        .map(
          ({ date, action, name }) =>
            `${formatDay(date)}, ${action === 'start' ? 'started' : 'stopped'} ${name}`,
        ),
    }),
    notes: () => ({
      title: 'Notes',
      lines: entries.filter(({ note }) => note).map(({ date, note }) => `${formatDay(date)}. ${note}`),
    }),
    transcripts: () => ({
      title: 'Voice note transcripts',
      lines: entries.flatMap(({ date, voice }) => (voice ? [`${formatDay(date)}. ${voice.transcript}`] : [])),
    }),
  };

  return {
    ...input,
    title: `${dossier.persona.name}’s cycle and symptom report`,
    content: sections.map((section) => {
      const { title, lines } = write[section]();
      return { title, lines: lines.length > 0 ? lines : ['Nothing logged in these dates.'] };
    }),
  };
}

/** Everything a doctor is likely to want, for the last few months. */
export function buildRecentReport(months: ReportMonths, dossier: Dossier): Report {
  return buildReport(
    {
      id: `last-${months}`,
      from: addMonths(dossier.today, -months),
      to: dossier.today,
      sections: ['periods', 'symptoms', 'patterns', 'changes'],
    },
    dossier,
  );
}

export function renderReport(report: Report): Promise<Uint8Array<ArrayBuffer>> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 56, info: { Title: report.title, Author: 'Yemoja' } });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(new Uint8Array(Buffer.concat(chunks))));
    doc.on('error', reject);

    doc.fillColor('#28415a').font('Helvetica-Bold').fontSize(12).text('yemoja.');
    doc.moveDown(1).fontSize(22).text(report.title);
    doc
      .moveDown(0.3)
      .font('Helvetica')
      .fontSize(11)
      .text(`${formatFull(report.from)} to ${formatFull(report.to)}`);
    for (const { title, lines } of report.content) {
      doc.moveDown(1.4).font('Helvetica-Bold').fontSize(14).text(title);
      doc.font('Helvetica').fontSize(11);
      for (const line of lines) doc.moveDown(0.4).text(line, { lineGap: 2 });
    }
    doc.moveDown(2).fontSize(9).text(DISCLAIMER);
    doc.end();
  });
}
