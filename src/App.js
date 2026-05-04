import React, { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "./firebase";
import "./App.css";

const SOCIAS = {
  jheniffer: { label: "Jheniffer", color: "#e879a0", side: "left" },
  mirlene: { label: "Mirlene", color: "#7c3aed", side: "right" },
};

const CATEGORIAS = ["Investimento", "Venda", "Gasto Operacional", "Retirada", "Outro"];

function formatBRL(value) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value || 0);
}

function calcStats(lancamentos) {
  const stats = {
    jheniffer: { investido: 0, receita: 0, gasto: 0, retirada: 0 },
    mirlene: { investido: 0, receita: 0, gasto: 0, retirada: 0 },
  };

  lancamentos.forEach((l) => {
    const s = stats[l.socia];
    if (!s) return;
    if (l.categoria === "Investimento") s.investido += l.valor;
    else if (l.categoria === "Venda") s.receita += l.valor;
    else if (l.categoria === "Gasto Operacional") s.gasto += l.valor;
    else if (l.categoria === "Retirada") s.retirada += l.valor;
    else if (l.tipo === "entrada") s.receita += l.valor;
    else s.gasto += l.valor;
  });

  const calcSaldo = (s) => s.investido + s.receita - s.gasto - s.retirada;

  const jSaldo = calcSaldo(stats.jheniffer);
  const mSaldo = calcSaldo(stats.mirlene);
  const total = jSaldo + mSaldo;

  const jPct = total === 0 ? 50 : Math.max(0, Math.min(100, (jSaldo / total) * 100));
  const mPct = 100 - jPct;

  return { ...stats, jSaldo, mSaldo, total, jPct, mPct };
}

export default function App() {
  const [lancamentos, setLancamentos] = useState([]);
  const [form, setForm] = useState({
    socia: "jheniffer",
    categoria: "Venda",
    descricao: "",
    produto: "",
    valor: "",
    tipo: "entrada",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState("dashboard");
  const [filter, setFilter] = useState("todos");

  useEffect(() => {
    const q = query(collection(db, "lancamentos"), orderBy("criadoEm", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setLancamentos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return unsub;
  }, []);

  const stats = calcStats(lancamentos);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.descricao || !form.valor) return;
    setSaving(true);
    const tipo =
      form.categoria === "Investimento" || form.categoria === "Venda"
        ? "entrada"
        : "saida";
    await addDoc(collection(db, "lancamentos"), {
      ...form,
      valor: parseFloat(form.valor),
      tipo,
      criadoEm: new Date().toISOString(),
    });
    setForm({ socia: "jheniffer", categoria: "Venda", descricao: "", produto: "", valor: "", tipo: "entrada" });
    setSaving(false);
  }

  async function handleDelete(id) {
    if (!window.confirm("Remover este lançamento?")) return;
    await deleteDoc(doc(db, "lancamentos", id));
  }

  const listaFiltrada =
    filter === "todos" ? lancamentos : lancamentos.filter((l) => l.socia === filter);

  const needle = stats.jPct; // 0-100, 50 = centro

  return (
    <div className="app">
      {/* ===== HEADER / BALANÇA ===== */}
      <header className="header">
        <div className="header-bg" />
        <div className="header-content">
          <h1 className="app-title">Gestão de Sócias</h1>

          <div className="balanca-wrapper">
            {/* JHENIFFER */}
            <div className="socia-card socia-left" style={{ "--cor": SOCIAS.jheniffer.color }}>
              <div className="socia-avatar">J</div>
              <div className="socia-info">
                <span className="socia-nome">Jheniffer</span>
                <span className="socia-pct">{stats.jPct.toFixed(1)}%</span>
                <span className="socia-saldo">{formatBRL(stats.jSaldo)}</span>
              </div>
            </div>

            {/* BARRA BALANÇA */}
            <div className="balanca-barra-wrap">
              <div className="balanca-label-top">Participação atual</div>
              <div className="balanca-track">
                <div
                  className="balanca-fill-j"
                  style={{ width: `${needle}%` }}
                />
                <div
                  className="balanca-fill-m"
                  style={{ width: `${100 - needle}%` }}
                />
                <div
                  className="balanca-needle"
                  style={{ left: `${needle}%` }}
                />
              </div>
              <div className="balanca-label-bottom">
                <span style={{ color: SOCIAS.jheniffer.color }}>{stats.jPct.toFixed(0)}%</span>
                <span className="total-label">Total: {formatBRL(stats.total)}</span>
                <span style={{ color: SOCIAS.mirlene.color }}>{stats.mPct.toFixed(0)}%</span>
              </div>
            </div>

            {/* MIRLENE */}
            <div className="socia-card socia-right" style={{ "--cor": SOCIAS.mirlene.color }}>
              <div className="socia-avatar">M</div>
              <div className="socia-info">
                <span className="socia-nome">Mirlene</span>
                <span className="socia-pct">{stats.mPct.toFixed(1)}%</span>
                <span className="socia-saldo">{formatBRL(stats.mSaldo)}</span>
              </div>
            </div>
          </div>

          {/* CARDS RESUMO */}
          <div className="resumo-cards">
            {["jheniffer", "mirlene"].map((s) => (
              <div key={s} className="resumo-card" style={{ "--cor": SOCIAS[s].color }}>
                <span className="resumo-nome">{SOCIAS[s].label}</span>
                <div className="resumo-grid">
                  <div className="resumo-item">
                    <span>Investido</span>
                    <strong>{formatBRL(stats[s].investido)}</strong>
                  </div>
                  <div className="resumo-item">
                    <span>Receita</span>
                    <strong>{formatBRL(stats[s].receita)}</strong>
                  </div>
                  <div className="resumo-item">
                    <span>Gastos</span>
                    <strong>{formatBRL(stats[s].gasto)}</strong>
                  </div>
                  <div className="resumo-item">
                    <span>Retiradas</span>
                    <strong>{formatBRL(stats[s].retirada)}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* ===== TABS ===== */}
      <nav className="tabs">
        <button className={tab === "dashboard" ? "tab active" : "tab"} onClick={() => setTab("dashboard")}>📊 Lançamentos</button>
        <button className={tab === "novo" ? "tab active" : "tab"} onClick={() => setTab("novo")}>➕ Novo</button>
      </nav>

      <main className="main">
        {/* ===== FORMULÁRIO ===== */}
        {tab === "novo" && (
          <section className="card form-card">
            <h2 className="section-title">Novo Lançamento</h2>
            <form onSubmit={handleSubmit} className="form">
              <div className="form-row">
                <label>
                  Sócia
                  <select value={form.socia} onChange={(e) => setForm({ ...form, socia: e.target.value })}>
                    <option value="jheniffer">Jheniffer</option>
                    <option value="mirlene">Mirlene</option>
                  </select>
                </label>
                <label>
                  Categoria
                  <select value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })}>
                    {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </label>
              </div>
              <div className="form-row">
                <label style={{ flex: 2 }}>
                  Descrição *
                  <input
                    type="text"
                    placeholder="Ex: Compra de estoque, Venda produto X..."
                    value={form.descricao}
                    onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Produto / Tag
                  <input
                    type="text"
                    placeholder="Ex: Camiseta M"
                    value={form.produto}
                    onChange={(e) => setForm({ ...form, produto: e.target.value })}
                  />
                </label>
              </div>
              <div className="form-row">
                <label>
                  Valor (R$) *
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0,00"
                    value={form.valor}
                    onChange={(e) => setForm({ ...form, valor: e.target.value })}
                    required
                  />
                </label>
              </div>
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? "Salvando..." : "Salvar Lançamento"}
              </button>
            </form>
          </section>
        )}

        {/* ===== LISTA ===== */}
        {tab === "dashboard" && (
          <section className="card">
            <div className="list-header">
              <h2 className="section-title">Histórico</h2>
              <div className="filter-tabs">
                {["todos", "jheniffer", "mirlene"].map((f) => (
                  <button
                    key={f}
                    className={filter === f ? "filter-btn active" : "filter-btn"}
                    onClick={() => setFilter(f)}
                  >
                    {f === "todos" ? "Todas" : SOCIAS[f].label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="empty">Carregando...</div>
            ) : listaFiltrada.length === 0 ? (
              <div className="empty">Nenhum lançamento ainda. Adicione o primeiro! 🚀</div>
            ) : (
              <ul className="lancamentos">
                {listaFiltrada.map((l) => {
                  const isEntrada = l.categoria === "Investimento" || l.categoria === "Venda";
                  const cor = SOCIAS[l.socia]?.color || "#888";
                  return (
                    <li key={l.id} className="lancamento-item">
                      <div className="lanc-cor" style={{ background: cor }} />
                      <div className="lanc-info">
                        <div className="lanc-top">
                          <span className="lanc-socia" style={{ color: cor }}>{SOCIAS[l.socia]?.label}</span>
                          <span className="lanc-categoria">{l.categoria}</span>
                          {l.produto && <span className="lanc-produto">#{l.produto}</span>}
                        </div>
                        <span className="lanc-descricao">{l.descricao}</span>
                        <span className="lanc-data">{new Date(l.criadoEm).toLocaleDateString("pt-BR")}</span>
                      </div>
                      <div className="lanc-valor-wrap">
                        <span className={`lanc-valor ${isEntrada ? "entrada" : "saida"}`}>
                          {isEntrada ? "+" : "-"}{formatBRL(l.valor)}
                        </span>
                        <button className="btn-delete" onClick={() => handleDelete(l.id)}>🗑</button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
