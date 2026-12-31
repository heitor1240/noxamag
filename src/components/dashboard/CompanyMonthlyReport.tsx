import { useEffect, useState } from 'react';
import { BarChart3, Download, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { fetchMonthlyReport, generateReportCSV } from '@/hooks/useAnalytics';

type Report = Awaited<ReturnType<typeof fetchMonthlyReport>>;
export function CompanyMonthlyReport({
  companyId,
  companyName,
}: {
  companyId: string;
  companyName: string;
}) {
  const [report, setReport] = useState<Report>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchMonthlyReport(companyId, companyName)
      .then((data) => active && setReport(data))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [companyId, companyName]);
  const download = () => {
    if (!report) return;
    const url = URL.createObjectURL(
      new Blob([`\uFEFF${generateReportCSV(report)}`], { type: 'text/csv;charset=utf-8' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = `relatorio-noxamag-${new Date().toISOString().slice(0, 7)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };
  const metrics = report
    ? ([
        ['Visualizações do perfil', report.totals.pageViews],
        ['Cliques no WhatsApp', report.totals.whatsappClicks],
        ['Cliques no card', report.totals.cardClicks],
        ['Cliques no site', report.totals.websiteClicks],
        ['Como chegar', report.totals.directionsClicks],
        ['Compartilhamentos', report.totals.shareClicks],
      ] as const)
    : [];
  return (
    <section className="rounded-2xl border border-border p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <BarChart3 className="h-5 w-5 text-primary" />
            Relatório do mês
          </h2>
          <p className="text-sm text-muted-foreground">
            {report
              ? `${report.monthName} · ${report.startDate} a ${report.endDate}`
              : 'Visitas e cliques do seu perfil.'}
          </p>
        </div>
        <Button type="button" variant="outline" onClick={download} disabled={!report}>
          <Download className="mr-2 h-4 w-4" />
          Baixar CSV
        </Button>
      </div>
      {loading ? (
        <Loader2 className="h-5 w-5 animate-spin" />
      ) : report ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {metrics.map(([label, value]) => (
            <div key={label} className="rounded-xl bg-muted/50 p-4">
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Não foi possível carregar o relatório agora.
        </p>
      )}
    </section>
  );
}
