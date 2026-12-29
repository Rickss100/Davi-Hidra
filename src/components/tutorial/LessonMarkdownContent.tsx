'use client';

import React from 'react';
import { ArrowDown, ArrowRight, GitBranch, SquareCheck } from 'lucide-react';

/**
 * Renderiza formatação inline de Markdown de forma segura (sem dangerouslySetInnerHTML):
 * - Links [texto](https://... ou /rota)
 * - Negrito **texto**
 * - Itálico *texto*
 * - Código inline `texto`
 */
export function renderInlineMarkdown(text: string): React.ReactNode {
  const tokenRegex = /(\[[^\]]+\]\((?:https?:\/\/|\/)[^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    // Link [label](url)
    const linkMatch = part.match(/^\[([^\]]+)\]\(((?:https?:\/\/|\/)[^)]+)\)$/);
    if (linkMatch) {
      const label = linkMatch[1] ?? '';
      const href = linkMatch[2] ?? '#';
      const isExternal = href.startsWith('http');
      return (
        <a
          key={idx}
          href={href}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className="font-semibold text-emerald-400 underline decoration-emerald-500/50 underline-offset-2 hover:text-emerald-300 transition-colors"
        >
          {label}
        </a>
      );
    }

    // Negrito **texto**
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }

    // Itálico *texto*
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic text-slate-200">
          {part.slice(1, -1)}
        </em>
      );
    }

    // Código inline `texto`
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-800/90 px-1.5 py-0.5 font-mono text-[11px] text-emerald-300 border border-slate-700/60"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function cleanMermaidLabel(raw: string): string[] {
  return raw
    .replace(/^["']|["']$/g, '')
    .replace(/<\/?b>/gi, '')
    .split(/<br\s*\/?>/i)
    .map((s) => s.trim())
    .filter(Boolean);
}

interface ParsedFlowStep {
  from: string;
  to: string;
  edgeLabel?: string;
}

interface ParsedSubgraph {
  title: string;
  nodes: string[];
}

function MermaidDiagramCard({ code }: { code: string }) {
  const lines = code
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const firstLine = lines[0] ?? '';

  // 0) Pie Chart (ex: Aulas 4.6 e 5.5)
  if (/^pie\b/i.test(firstLine)) {
    const titleMatch = firstLine.match(/^pie\s+title\s+(.+)$/i);
    const title = titleMatch?.[1]?.trim() || 'Distribuição Ilustrativa';
    const slices: Array<{ label: string; value: number }> = [];

    for (const line of lines.slice(1)) {
      const m = line.match(/^"([^"]+)"\s*:\s*([0-9]+(?:\.[0-9]+)?)$/);
      if (m && m[1] && m[2]) {
        slices.push({ label: m[1].trim(), value: Number(m[2]) });
      }
    }

    const total = slices.reduce((acc, s) => acc + s.value, 0) || 100;
    return (
      <div className="my-6 rounded-2xl border border-emerald-500/25 bg-slate-900/80 p-4 sm:p-5">
        <div className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
          <GitBranch className="h-3.5 w-3.5" />
          <span>{title}</span>
        </div>
        <div className="space-y-2.5">
          {slices.map((slice, idx) => {
            const pct = Math.round((slice.value / total) * 1000) / 10;
            return (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">{slice.label}</span>
                  <span className="font-bold text-emerald-300">{pct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                    style={{ width: `${Math.min(100, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 1) Sequence Diagram
  if (firstLine.startsWith('sequenceDiagram')) {
    const aliases = new Map<string, string>();
    const steps: Array<{ kind: 'msg'; from: string; to: string; text: string } | { kind: 'note'; text: string }> = [];

    for (const line of lines.slice(1)) {
      const partMatch = line.match(/^(?:actor|participant)\s+(\S+)\s+as\s+(.+)$/i);
      if (partMatch && partMatch[1] && partMatch[2]) {
        aliases.set(partMatch[1], partMatch[2].trim());
        continue;
      }

      const noteMatch = line.match(/^Note\s+[^:]+:\s*(.+)$/i);
      if (noteMatch && noteMatch[1]) {
        steps.push({ kind: 'note', text: cleanMermaidLabel(noteMatch[1]).join(' — ') });
        continue;
      }

      const msgMatch = line.match(/^([A-Za-z0-9_]+)\s*--?>>?\s*([A-Za-z0-9_]+)\s*:\s*(.+)$/);
      if (msgMatch && msgMatch[1] && msgMatch[2] && msgMatch[3]) {
        steps.push({
          kind: 'msg',
          from: aliases.get(msgMatch[1]) ?? msgMatch[1],
          to: aliases.get(msgMatch[2]) ?? msgMatch[2],
          text: msgMatch[3].trim(),
        });
      }
    }

    return (
      <div className="my-6 rounded-2xl border border-emerald-500/25 bg-slate-900/80 p-4 sm:p-5">
        <div className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
          <GitBranch className="h-3.5 w-3.5" />
          <span>Diagrama Visual do Fluxo</span>
        </div>
        <div className="space-y-2.5">
          {steps.map((step, i) =>
            step.kind === 'note' ? (
              <div
                key={i}
                className="rounded-xl border border-amber-500/30 bg-amber-950/20 px-3.5 py-2.5 text-xs text-amber-200"
              >
                {step.text}
              </div>
            ) : (
              <div
                key={i}
                className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-xs"
              >
                <div className="flex items-center gap-1.5 font-semibold text-emerald-300 shrink-0">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/15 text-[10px] font-bold text-emerald-400">
                    {i + 1}
                  </span>
                  <span>{step.from}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                  <span className="text-teal-300">{step.to}</span>
                </div>
                <span className="text-slate-300">{step.text}</span>
              </div>
            )
          )}
        </div>
      </div>
    );
  }

  // 2) Flowchart (LR / TD / TB)
  const isHorizontal = /flowchart\s+LR/i.test(firstLine);
  const nodeLabels = new Map<string, string[]>();
  const subgraphs: ParsedSubgraph[] = [];
  const edges: ParsedFlowStep[] = [];
  let activeSubgraph: ParsedSubgraph | null = null;

  const registerNodeFromToken = (token: string): string => {
    const trimmed = token.trim();
    const defMatch = trimmed.match(/^([A-Za-z0-9_]+)\s*(?:\[\s*"([^"]+)"\s*\]|\{\s*"([^"]+)"\s*\}|\[\s*([^\]]+)\s*\])/);
    if (defMatch && defMatch[1]) {
      const id = defMatch[1];
      const rawLabel = defMatch[2] ?? defMatch[3] ?? defMatch[4] ?? id;
      nodeLabels.set(id, cleanMermaidLabel(rawLabel));
      if (activeSubgraph && !activeSubgraph.nodes.includes(id)) {
        activeSubgraph.nodes.push(id);
      }
      return id;
    }
    const bareId = trimmed.replace(/[^A-Za-z0-9_]/g, '');
    if (activeSubgraph && bareId && !activeSubgraph.nodes.includes(bareId)) {
      activeSubgraph.nodes.push(bareId);
    }
    return bareId || trimmed;
  };

  for (const line of lines.slice(1)) {
    if (line === 'end') {
      if (activeSubgraph) {
        subgraphs.push(activeSubgraph);
        activeSubgraph = null;
      }
      continue;
    }

    const subMatch = line.match(/^subgraph\s+\S+\s*\[\s*"?([^"\]]+)"?\s*\]/i);
    if (subMatch && subMatch[1]) {
      activeSubgraph = { title: subMatch[1].trim(), nodes: [] };
      continue;
    }

    if (line.includes('-->')) {
      const edgeMatch = line.match(/^(.+?)\s*-->\s*(?:\|([^|]+)\|)?\s*(.+)$/);
      if (edgeMatch && edgeMatch[1] && edgeMatch[3]) {
        const leftPart = edgeMatch[1].trim();
        const edgeLabel = edgeMatch[2]?.trim();
        const rightPart = edgeMatch[3].trim();

        const leftIds = leftPart.split('&').map((part) => registerNodeFromToken(part));
        const rightId = registerNodeFromToken(rightPart);
        for (const lid of leftIds) {
          edges.push({ from: lid, to: rightId, edgeLabel });
        }
      }
      continue;
    }

    // Standalone node definition
    registerNodeFromToken(line);
  }

  if (activeSubgraph) {
    subgraphs.push(activeSubgraph);
  }

  // Se houver subgraphs (ex.: comparativo lado a lado), exibe cartões agrupados por coluna
  if (subgraphs.length > 0) {
    return (
      <div className="my-6 rounded-2xl border border-emerald-500/25 bg-slate-900/80 p-4 sm:p-5">
        <div className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
          <GitBranch className="h-3.5 w-3.5" />
          <span>Diagrama Comparativo</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subgraphs.map((sg, sgIdx) => {
            const isNegative = sg.title.includes('❌');
            return (
              <div
                key={sgIdx}
                className={`rounded-xl border p-4 space-y-2.5 ${
                  isNegative
                    ? 'border-rose-500/30 bg-rose-950/15'
                    : 'border-emerald-500/30 bg-emerald-950/15'
                }`}
              >
                <p
                  className={`text-xs font-bold ${
                    isNegative ? 'text-rose-300' : 'text-emerald-300'
                  }`}
                >
                  {sg.title}
                </p>
                <div className="space-y-2">
                  {sg.nodes.map((nodeId, nIdx) => {
                    const labelLines = nodeLabels.get(nodeId) ?? [nodeId];
                    return (
                      <React.Fragment key={nodeId}>
                        <div className="rounded-lg border border-slate-800/90 bg-slate-950/80 px-3 py-2 text-xs text-slate-200">
                          {labelLines.map((l, lIdx) => (
                            <p key={lIdx} className={lIdx === 0 ? 'font-semibold text-white' : 'text-[11px] text-slate-400'}>
                              {l}
                            </p>
                          ))}
                        </div>
                        {nIdx < sg.nodes.length - 1 && (
                          <div className="flex justify-center">
                            <ArrowDown className="h-3.5 w-3.5 text-slate-500" />
                          </div>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Flowchart sequencial ou hierárquico
  const orderedIds = Array.from(nodeLabels.keys());
  return (
    <div className="my-6 rounded-2xl border border-emerald-500/25 bg-slate-900/80 p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
        <GitBranch className="h-3.5 w-3.5" />
        <span>Diagrama Visual</span>
      </div>
      <div className={isHorizontal ? 'flex flex-wrap items-center gap-2' : 'space-y-2'}>
        {edges.length > 0
          ? edges.map((edge, idx) => {
              const fromLines = nodeLabels.get(edge.from) ?? [edge.from];
              const toLines = nodeLabels.get(edge.to) ?? [edge.to];
              return (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/75 px-3.5 py-2.5 text-xs w-full"
                >
                  <div className="font-semibold text-white">
                    {fromLines.join(' · ')}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-400 shrink-0">
                    <ArrowRight className="h-3.5 w-3.5" />
                    {edge.edgeLabel && (
                      <span className="rounded-md bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5">
                        {edge.edgeLabel}
                      </span>
                    )}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                  <div className="font-semibold text-teal-300">
                    {toLines.join(' · ')}
                  </div>
                </div>
              );
            })
          : orderedIds.map((id) => (
              <div
                key={id}
                className="rounded-xl border border-slate-800 bg-slate-950/75 px-3.5 py-2.5 text-xs font-semibold text-white"
              >
                {(nodeLabels.get(id) ?? [id]).join(' · ')}
              </div>
            ))}
      </div>
    </div>
  );
}

export function LessonMarkdownContent({ content }: { content: string }) {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeLang = '';
  let codeLines: string[] = [];
  let inTable = false;
  let tableRows: string[][] = [];

  const flushTable = (key: string) => {
    if (tableRows.length > 0) {
      const header = tableRows[0] || [];
      const body = tableRows.slice(1).filter((r) => !r.every((c) => /^:?-+:?$/.test(c.trim()) || c.includes('---')));
      elements.push(
        <div key={key} className="my-6 overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60 p-1">
          <table className="w-full text-left text-xs text-slate-300">
            {header.length > 0 && (
              <thead className="border-b border-slate-800 bg-slate-950/60 text-emerald-400 font-bold">
                <tr>
                  {header.map((col, idx) => (
                    <th key={idx} className="p-3">
                      {renderInlineMarkdown(col.trim())}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody className="divide-y divide-slate-800/60">
              {body.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-800/30 transition-colors">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="p-3">
                      {renderInlineMarkdown(cell.trim())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      tableRows = [];
    }
    inTable = false;
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();

    // Bloco de código ou Mermaid
    if (trimmed.startsWith('```')) {
      if (inCodeBlock) {
        const joined = codeLines.join('\n');
        if (codeLang.toLowerCase() === 'mermaid') {
          elements.push(<MermaidDiagramCard key={`mermaid-${idx}`} code={joined} />);
        } else {
          elements.push(
            <div
              key={`code-${idx}`}
              className="my-5 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-emerald-300"
            >
              <pre>{joined}</pre>
            </div>
          );
        }
        codeLines = [];
        codeLang = '';
        inCodeBlock = false;
      } else {
        flushTable(`table-before-code-${idx}`);
        codeLang = trimmed.slice(3).trim();
        inCodeBlock = true;
      }
      return;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      return;
    }

    // Tabela Markdown
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      inTable = true;
      const cols = trimmed
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim());
      tableRows.push(cols);
      return;
    } else if (inTable) {
      flushTable(`table-${idx}`);
    }

    // Separador horizontal
    if (trimmed === '---') {
      elements.push(<hr key={`hr-${idx}`} className="my-6 border-slate-800/80" />);
      return;
    }

    // Títulos
    if (trimmed.startsWith('# ')) {
      elements.push(
        <h1 key={`h1-${idx}`} className="mt-2 mb-4 text-xl sm:text-2xl font-black text-white tracking-tight">
          {renderInlineMarkdown(trimmed.replace('# ', ''))}
        </h1>
      );
      return;
    }
    if (trimmed.startsWith('## ')) {
      elements.push(
        <h2 key={`h2-${idx}`} className="mt-8 mb-3 text-lg font-bold text-emerald-400 flex items-center gap-2">
          {renderInlineMarkdown(trimmed.replace('## ', ''))}
        </h2>
      );
      return;
    }
    if (trimmed.startsWith('### ')) {
      elements.push(
        <h3 key={`h3-${idx}`} className="mt-5 mb-2 text-sm font-semibold text-teal-300">
          {renderInlineMarkdown(trimmed.replace('### ', ''))}
        </h3>
      );
      return;
    }

    // Citação ou Alerta (Blockquote)
    if (trimmed.startsWith('>')) {
      const quoteText = trimmed.replace(/^>\s*/, '');
      if (!quoteText) return;
      const isHighlight =
        quoteText.includes('💡') ||
        quoteText.includes('💎') ||
        quoteText.includes('🛡️') ||
        quoteText.includes('👑');
      const isAlert = quoteText.includes('🚫') || quoteText.includes('⚠️') || quoteText.includes('🚨');

      elements.push(
        <div
          key={`quote-${idx}`}
          className={`my-3 rounded-xl border p-4 text-xs sm:text-sm leading-relaxed ${
            isHighlight
              ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200'
              : isAlert
              ? 'border-rose-500/40 bg-rose-950/20 text-rose-200'
              : 'border-slate-800 bg-slate-900/60 text-slate-300'
          }`}
        >
          {renderInlineMarkdown(quoteText)}
        </div>
      );
      return;
    }

    // Checklist (- [ ] / - [x])
    const checklistMatch = trimmed.match(/^-\s*\[([ xX])\]\s*(.+)$/);
    if (checklistMatch && checklistMatch[2]) {
      elements.push(
        <div key={`chk-${idx}`} className="my-1.5 flex items-start gap-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <SquareCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400/80" />
          <span>{renderInlineMarkdown(checklistMatch[2])}</span>
        </div>
      );
      return;
    }

    // Listas
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      elements.push(
        <li key={`li-${idx}`} className="ml-5 my-1 text-xs sm:text-sm text-slate-300 list-disc leading-relaxed">
          {renderInlineMarkdown(trimmed.replace(/^[-*]\s*/, ''))}
        </li>
      );
      return;
    }
    if (/^\d+\.\s/.test(trimmed)) {
      elements.push(
        <li key={`oli-${idx}`} className="ml-5 my-1 text-xs sm:text-sm text-slate-300 list-decimal leading-relaxed">
          {renderInlineMarkdown(trimmed.replace(/^\d+\.\s*/, ''))}
        </li>
      );
      return;
    }

    // Parágrafo comum
    if (trimmed.length > 0) {
      elements.push(
        <p key={`p-${idx}`} className="my-3 text-xs sm:text-sm leading-relaxed text-slate-300">
          {renderInlineMarkdown(trimmed)}
        </p>
      );
    }
  });

  flushTable('table-end');
  return <>{elements}</>;
}
