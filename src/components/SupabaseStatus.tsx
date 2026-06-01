/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { isSupabaseConfigured, getSupabaseSetupSQL } from '../supabaseClient';
import { goalService } from '../goalService';
import { Database, AlertTriangle, CheckCircle, Copy, Check, Terminal, ExternalLink } from 'lucide-react';

interface SupabaseStatusProps {
  onSyncComplete?: () => void;
}

export default function SupabaseStatus({ onSyncComplete }: SupabaseStatusProps) {
  const isConfigured = isSupabaseConfigured();
  const [showSQL, setShowSQL] = useState(false);
  const [copied, setCopied] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);

  const handleCopySQL = () => {
    navigator.clipboard.writeText(getSupabaseSetupSQL());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSync = async () => {
    setSyncing(true);
    setSyncResult(null);
    try {
      const res = await goalService.syncLocalToCloud();
      if (res.success) {
        setSyncResult(`Sincronizado com sucesso! ${res.insertedCount} metas/registros adicionados.`);
        if (onSyncComplete) onSyncComplete();
      } else {
        setSyncResult(`Erro na sincronização: ${res.error || 'Erro desconhecido'}`);
      }
    } catch (err: any) {
      setSyncResult(`Erro ao sincronizar: ${err?.message || 'Falha de rede'}`);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl overflow-hidden shadow-lg" id="supabase-status-widget">
      {/* Banner de status */}
      <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className={`p-2.5 rounded-xl ${isConfigured ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_8px_rgba(16,185,129,0.2)]' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'}`}>
            <Database className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-slate-100 text-sm">Integração com Supabase</h3>
              {isConfigured ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  <CheckCircle className="w-3 h-3" /> Conectado
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded-full border border-amber-500/20">
                  <AlertTriangle className="w-3 h-3" /> Modo Local (Offline-First)
                </span>
              )}
            </div>
            <p className="text-xs text-slate-450 mt-1 max-w-xl">
              {isConfigured
                ? 'Suas metas estão sendo salvas e sincronizadas automaticamente com o banco de dados em tempo real.'
                : 'O sistema está rodando localmente (armazenamento seguro no seu navegador). Para salvar em nuvem, configure as chaves Supabase no arquivo .env ou no painel de Secrets.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isConfigured ? (
            <button
              onClick={handleSync}
              disabled={syncing}
              className="text-xs bg-[#10b981] hover:bg-[#059669] text-white active:scale-95 font-bold px-4 py-2 rounded-xl transition duration-200 disabled:opacity-50 cursor-pointer shadow-md shadow-emerald-555/10"
              id="sync-supabase-btn"
            >
              {syncing ? 'Sincronizando...' : 'Sincronizar Dados'}
            </button>
          ) : (
            <a
              href="https://supabase.com"
              target="_blank"
              rel="noreferrer"
              className="text-xs text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 font-bold px-4 py-2 rounded-xl border border-white/10 transition duration-200 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Criar Supabase
            </a>
          )}
          <button
            onClick={() => setShowSQL(!showSQL)}
            className="text-xs text-slate-300 hover:text-white bg-white/5 hover:bg-white/15 px-4 py-2 rounded-xl border border-white/10 transition duration-200 flex items-center gap-1.5 cursor-pointer font-bold"
            id="toggle-sql-btn"
          >
            <Terminal className="w-3.5 h-3.5" /> {showSQL ? 'Ocultar SQL' : 'Ver SQL'}
          </button>
        </div>
      </div>

      {/* Resultados de Sincronização */}
      {syncResult && (
        <div className="border-t border-white/10 px-5 py-3 text-xs bg-[#10b981]/15 text-emerald-300 flex items-center justify-between" id="sync-result-alert">
          <span className="flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-400" /> {syncResult}
          </span>
          <button onClick={() => setSyncResult(null)} className="text-[10px] text-slate-300 hover:text-slate-100 uppercase font-bold cursor-pointer">Fechar</button>
        </div>
      )}

      {/* Seção explicativa sobre SQL Setup */}
      {showSQL && (
        <div className="border-t border-white/10 bg-black/20 p-5 transition-all" id="sql-view-panel">
          <div className="flex items-center justify-between mb-3.5">
            <div>
              <h4 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-amber-500 animate-pulse" /> Estrutura do Banco de Dados
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">Execute o script abaixo no SQL Editor do Supabase para criar as tabelas correpondentes.</p>
            </div>
            <button
              onClick={handleCopySQL}
              className="text-xs px-3 py-1.5 bg-white/5 hover:bg-white/10 text-slate-200 rounded-lg flex items-center gap-1.5 transition border border-white/10 cursor-pointer font-bold"
              id="copy-sql-btn"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copiado!' : 'Copiar Script'}
            </button>
          </div>
          <div className="relative rounded-xl border border-white/10 overflow-hidden max-h-[220px] overflow-y-auto">
            <pre className="p-4 text-[11px] font-mono text-slate-300 bg-black/30 select-all leading-relaxed whitespace-pre-wrap">
              {getSupabaseSetupSQL()}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
