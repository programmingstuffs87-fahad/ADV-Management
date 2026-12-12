import React, { useState, useEffect, useMemo } from 'react';
import { DollarSign, TrendingUp, TrendingDown, CreditCard, Plus, ArrowUpRight, Search, FileText, Download, Trash, Edit, Check, Eye, MessageSquare } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { AppState, Page, Payment, Expense, Invoice, InvoiceItem } from '../types';
import SendWhatsAppModal from '../components/SendWhatsAppModal';
import { formatCurrency, parseCurrencyInput } from '../utils/currency';

interface Props { state: AppState; onNavigate: (page: Page, id?: string) => void; }

const MONTHLY_DATA = [
  { month: 'Apr', revenue: 180000, expenses: 45000, outstanding: 30000 },
  { month: 'May', revenue: 220000, expenses: 52000, outstanding: 45000 },
  { month: 'Jun', revenue: 195000, expenses: 48000, outstanding: 35000 },
  { month: 'Jul', revenue: 310000, expenses: 65000, outstanding: 55000 },
  { month: 'Aug', revenue: 280000, expenses: 58000, outstanding: 70000 },
  { month: 'Sep', revenue: 265000, expenses: 55000, outstanding: 90000 },
];

const TT = { contentStyle: { background: '#111d2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', fontSize: 12, color: '#e8f0fe' }, formatter: (v: any) => [formatCurrency(v), ''] };

const STATUS_COLORS: Record<string, { bg: string, text: string }> = {
  'draft': { bg: 'var(--text-muted)20', text: 'var(--text-muted)' },
  'issued': { bg: 'var(--blue-subtle)', text: 'var(--blue)' },
  'partially-paid': { bg: 'var(--amber-subtle)', text: 'var(--amber)' },
  'paid': { bg: 'var(--green-subtle)', text: 'var(--green)' },
  'overdue': { bg: 'var(--red-subtle)', text: 'var(--red)' },
  'void': { bg: 'var(--text-faint)20', text: 'var(--text-faint)' },
  'cancelled': { bg: 'var(--text-faint)20', text: 'var(--text-faint)' },
  'pending': { bg: 'var(--amber-subtle)', text: 'var(--amber)' },
  'completed': { bg: 'var(--green-subtle)', text: 'var(--green)' },
};

function StatusBadge({ status }: { status: string }) {
  const c = STATUS_COLORS[status.toLowerCase()] || STATUS_COLORS['draft'];
  return <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: '6px', background: c.bg, color: c.text, textTransform: 'capitalize' }}>{status.replace('-', ' ')}</span>;
}

export default function Finance({ state, onNavigate }: Props) {
  const [section, setSection] = useState<'overview'|'invoices'|'payments'|'expenses'>('overview');
  
  const [payments, setPayments] = useState<Payment[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  
  const [paymentTotal, setPaymentTotal] = useState(0);
  const [expenseTotal, setExpenseTotal] = useState(0);
  const [invoiceTotal, setInvoiceTotal] = useState(0);

  const [paymentPage, setPaymentPage] = useState(1);
  const [expensePage, setExpensePage] = useState(1);
  const [invoicePage, setInvoicePage] = useState(1);
  
  const [searchQuery, setSearchQuery] = useState('');
  
  const [invoiceModal, setInvoiceModal] = useState<{ open: boolean, data: Partial<Invoice> | null }>({ open: false, data: null });
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [whatsappModal, setWhatsappModal] = useState<{ open: boolean, invoice: Invoice | null }>({ open: false, invoice: null });

  const fetchFinance = async () => {
    const p = await window.api.finance.listPayments({ page: paymentPage, limit: 10, search: searchQuery });
    if (p.success) { setPayments(p.data || []); setPaymentTotal(p.total || 0); }
    const e = await window.api.finance.listExpenses({ page: expensePage, limit: 10, search: searchQuery });
    if (e.success) { setExpenses(e.data || []); setExpenseTotal(e.total || 0); }
    const i = await window.api.finance.listInvoices({ page: invoicePage, limit: 10, search: searchQuery });
    if (i.success) { setInvoices(i.data || []); setInvoiceTotal(i.total || 0); }
  };

  useEffect(() => {
    fetchFinance();
  }, [paymentPage, expensePage, invoicePage, searchQuery]);

  const { totalRevenue, totalExpenses, outstandingReceivables, overdueInvoices } = useMemo(() => {
    let rev = 0;
    let exp = 0;
    let out = 0;
    let overdue = 0;

    payments.forEach(p => { if (p.status === 'paid' || p.status === 'completed') rev += p.amount; });
    expenses.forEach(e => { exp += e.amount; });
    invoices.forEach(i => {
      if (i.status !== 'void' && i.status !== 'cancelled' && i.status !== 'draft') {
        out += i.balanceDue;
        if (i.status === 'overdue') overdue += 1;
      }
    });
    
    return { totalRevenue: rev, totalExpenses: exp, outstandingReceivables: out, overdueInvoices: overdue };
  }, [payments, expenses, invoices]);

  const filteredPayments = payments;
  const filteredExpenses = expenses;
  const filteredInvoices = invoices;

  const handleCreateInvoice = () => {
    setInvoiceModal({ open: true, data: { items: [{ description: '', quantity: 1, unitPrice: 0, lineTotal: 0 }] } });
  };

  const handleEditInvoice = async (id: string) => {
    const res = await window.api.finance.getInvoice(id);
    if (res.success) {
      setInvoiceModal({ open: true, data: res.data });
    }
  };

  const handleDeleteInvoice = async (id: string) => {
    if (!confirm('Are you sure you want to delete this invoice?')) return;
    const res = await window.api.finance.deleteInvoice(id);
    if (res.success) {
      fetchFinance();
    } else {
      alert('Error: ' + res.error);
    }
  };

  const handleGenerateInvoicePDF = (inv: Invoice) => {
    alert(`Generating PDF for Invoice ${inv.invoiceNumber}... (Implementation depends on PDF library)`);
    window.print();
  };

  const handleGenerateReceipt = (pay: Payment) => {
    alert(`Generating Receipt for Payment ${pay.id}... (Implementation depends on PDF library)`);
    window.print();
  };

  return (
    <div style={{ padding: '28px 32px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 22 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>Finance</h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Fees, payments, expenses and billing</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setExpenseModalOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 7, color: 'var(--text)', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}><Plus size={13} /> Record Expense</button>
          <button onClick={() => setPaymentModalOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 7, color: 'var(--text)', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}><Plus size={13} /> Record Payment</button>
          <button onClick={handleCreateInvoice} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: 'var(--blue)', border: 'none', borderRadius: 7, color: 'white', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}><Plus size={13} /> Create Invoice</button>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 22 }}>
        {[
          { label: 'Total Collected', value: totalRevenue, icon: TrendingUp, color: 'var(--green)', change: 'All time' },
          { label: 'Outstanding Receivables', value: outstandingReceivables, icon: CreditCard, color: 'var(--amber)', change: 'From invoices' },
          { label: 'Overdue Invoices', value: overdueInvoices, isCount: true, icon: TrendingDown, color: 'var(--red)', change: 'Needs attention' },
          { label: 'Total Expenses', value: totalExpenses, icon: DollarSign, color: 'var(--blue)', change: 'All time' },
        ].map((s, i) => (
          <div key={i} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: '6px', background: s.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <s.icon size={16} style={{ color: s.color }} />
              </div>
              <span style={{ fontSize: 11, color: s.color }}>{s.change}</span>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>
              {s.isCount ? s.value : formatCurrency(s.value)}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 2, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', padding: 4, width: 'fit-content' }}>
          {['overview','invoices','payments','expenses'].map(s => (
            <button key={s} onClick={() => setSection(s as any)} style={{ padding: '7px 16px', borderRadius: 6, border: 'none', background: section === s ? 'var(--bg-elevated)' : 'transparent', color: section === s ? 'var(--text)' : 'var(--text-muted)', cursor: 'pointer', fontSize: 13, fontWeight: section === s ? 500 : 400, textTransform: 'capitalize' }}>{s}</button>
          ))}
        </div>
        {section !== 'overview' && (
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }} />
            <input 
              value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search..." 
              style={{ padding: '8px 12px 8px 30px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text)', fontSize: 13, width: 220 }} 
            />
          </div>
        )}
      </div>

      {section === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
          {/* Revenue chart */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontWeight: 600, fontSize: 14 }}>Revenue & Expenses</span>
            </div>
            <div style={{ padding: '16px 8px' }}>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={MONTHLY_DATA} margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#7c8ea6' }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip {...TT} />
                  <Legend wrapperStyle={{ fontSize: 11, color: '#7c8ea6' }} />
                  <Bar dataKey="revenue" name="Revenue" fill="#3b82f6" radius={[4,4,0,0]} opacity={0.85} />
                  <Bar dataKey="expenses" name="Expenses" fill="#ef4444" radius={[4,4,0,0]} opacity={0.65} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          {/* Recent Invoices */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 600, fontSize: 14 }}>Recent Invoices</span>
              <button onClick={() => setSection('invoices')} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>View all <ArrowUpRight size={12} /></button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                {invoices.slice(0, 6).map(i => (
                  <tr key={i.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '11px 16px' }}>
                      <div style={{ fontSize: 13, color: 'var(--text)', fontWeight: 500 }}>{i.clientName}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{i.invoiceNumber}</div>
                    </td>
                    <td style={{ padding: '11px 16px', fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{formatCurrency(i.total)}</td>
                    <td style={{ padding: '11px 16px' }}><StatusBadge status={i.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === 'invoices' && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr className='table-tr' style={{ borderBottom: '1px solid var(--border)' }}>
                {['Invoice #','Client','Case','Issue Date','Due Date','Total','Balance','Status','Actions'].map(h => (
                  <th key={h} style={{ padding: '10px 18px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', letterSpacing: 0.5, textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map(i => (
                <tr key={i.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '13px 18px', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text)' }}>{i.invoiceNumber}</td>
                  <td style={{ padding: '13px 18px', fontSize: 13, color: 'var(--text)', fontWeight: 500, cursor: 'pointer', textDecoration: 'underline' }} onClick={() => onNavigate('client-profile', i.clientId)}>{i.clientName}</td>
                  <td style={{ padding: '13px 18px', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--blue-light)', cursor: i.caseId ? 'pointer' : 'default', textDecoration: i.caseId ? 'underline' : 'none' }} onClick={() => { if (i.caseId) onNavigate('case-detail', i.caseId); }}>{i.caseNumber || '-'}</td>
                  <td style={{ padding: '13px 18px', fontSize: 12, color: 'var(--text-muted)' }}>{i.issueDate}</td>
                  <td style={{ padding: '13px 18px', fontSize: 12, color: 'var(--text-muted)' }}>{i.dueDate}</td>
                  <td style={{ padding: '13px 18px', fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{formatCurrency(i.total)}</td>
                  <td style={{ padding: '13px 18px', fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-muted)' }}>{formatCurrency(i.balanceDue)}</td>
                  <td style={{ padding: '13px 18px' }}><StatusBadge status={i.status} /></td>
                  <td style={{ padding: '13px 18px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => setWhatsappModal({ open: true, invoice: i })} title="Send WhatsApp Reminder" style={{ background: 'transparent', border: 'none', color: '#25D366', cursor: 'pointer' }}><MessageSquare size={14}/></button>
                      <button onClick={() => handleGenerateInvoicePDF(i)} title="Download PDF" style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><Download size={14}/></button>
                      <button onClick={() => handleEditInvoice(i.id)} title="Edit" style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><Edit size={14}/></button>
                      <button onClick={() => handleDeleteInvoice(i.id)} title="Delete" style={{ background: 'transparent', border: 'none', color: 'var(--red)', cursor: 'pointer' }}><Trash size={14}/></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredInvoices.length === 0 && (
                <tr><td colSpan={9} style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>No invoices found.</td></tr>
              )}
            </tbody>
          </table>
          {invoiceTotal > 10 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 20px', borderTop: '1px solid var(--border)', alignItems: 'center' }}>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Showing page {invoicePage} of {Math.ceil(invoiceTotal / 10)}</div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button disabled={invoicePage === 1} onClick={() => setInvoicePage(invoicePage - 1)} style={{ padding: '6px 12px', border: '1px solid var(--border)', background: 'var(--bg-elevated)', borderRadius: 6, color: 'var(--text)' }}>Previous</button>
                <button disabled={invoicePage >= Math.ceil(invoiceTotal / 10)} onClick={() => setInvoicePage(invoicePage + 1)} style={{ padding: '6px 12px', border: '1px solid var(--border)', background: 'var(--bg-elevated)', borderRadius: 6, color: 'var(--text)' }}>Next</button>
              </div>
            </div>
          )}
        </div>
      )}

      {section === 'payments' && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr className='table-tr' style={{ borderBottom: '1px solid var(--border)' }}>
                {['Client','Case','Amount','Date','Method','Status','Actions'].map(h => (
                  <th key={h} style={{ padding: '10px 18px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', letterSpacing: 0.5, textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredPayments.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '13px 18px', fontSize: 13, color: 'var(--text)', fontWeight: 500, cursor: 'pointer', textDecoration: 'underline' }} onClick={() => { if (p.clientId) onNavigate('client-profile', p.clientId); }}>{p.clientName}</td>
                  <td style={{ padding: '13px 18px', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--blue-light)', cursor: p.caseId ? 'pointer' : 'default', textDecoration: p.caseId ? 'underline' : 'none' }} onClick={() => { if (p.caseId) onNavigate('case-detail', p.caseId); }}>{p.caseNumber || '-'}</td>
                  <td style={{ padding: '13px 18px', fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{formatCurrency(p.amount)}</td>
                  <td style={{ padding: '13px 18px', fontSize: 12, color: 'var(--text-muted)' }}>{p.date}</td>
                  <td style={{ padding: '13px 18px', textTransform: 'capitalize', fontSize: 12 }}>{p.method.replace('-', ' ')}</td>
                  <td style={{ padding: '13px 18px' }}><StatusBadge status={p.status} /></td>
                  <td style={{ padding: '13px 18px' }}>
                    <button onClick={() => handleGenerateReceipt(p)} title="Generate Receipt" style={{ background: 'transparent', border: 'none', color: 'var(--blue)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
                      <FileText size={14}/> Receipt
                    </button>
                  </td>
                </tr>
              ))}
              {filteredPayments.length === 0 && (
                <tr><td colSpan={7} style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>No payments found.</td></tr>
              )}
            </tbody>
          </table>
          {paymentTotal > 10 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 20px', borderTop: '1px solid var(--border)', alignItems: 'center' }}>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Showing page {paymentPage} of {Math.ceil(paymentTotal / 10)}</div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button disabled={paymentPage === 1} onClick={() => setPaymentPage(paymentPage - 1)} style={{ padding: '6px 12px', border: '1px solid var(--border)', background: 'var(--bg-elevated)', borderRadius: 6, color: 'var(--text)' }}>Previous</button>
                <button disabled={paymentPage >= Math.ceil(paymentTotal / 10)} onClick={() => setPaymentPage(paymentPage + 1)} style={{ padding: '6px 12px', border: '1px solid var(--border)', background: 'var(--bg-elevated)', borderRadius: 6, color: 'var(--text)' }}>Next</button>
              </div>
            </div>
          )}
        </div>
      )}

      {section === 'expenses' && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '6px', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr className='table-tr' style={{ borderBottom: '1px solid var(--border)' }}>
                {['Title','Amount','Category','Date','Case','Notes'].map(h => (
                  <th key={h} style={{ padding: '10px 18px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', letterSpacing: 0.5, textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredExpenses.map(e => (
                <tr key={e.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '13px 18px', fontSize: 13, color: 'var(--text)' }}>{e.title}</td>
                  <td style={{ padding: '13px 18px', fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--red)', fontWeight: 500 }}>{formatCurrency(e.amount)}</td>
                  <td style={{ padding: '13px 18px', fontSize: 12, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{e.category.replace('-',' ')}</td>
                  <td style={{ padding: '13px 18px', fontSize: 12, color: 'var(--text-muted)' }}>{e.date}</td>
                  <td style={{ padding: '13px 18px', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--blue-light)' }}>{e.caseNumber || '—'}</td>
                  <td style={{ padding: '13px 18px', fontSize: 12, color: 'var(--text-muted)' }}>{e.notes || '—'}</td>
                </tr>
              ))}
              {filteredExpenses.length === 0 && (
                <tr><td colSpan={6} style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>No expenses found.</td></tr>
              )}
            </tbody>
          </table>
          {expenseTotal > 10 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 20px', borderTop: '1px solid var(--border)', alignItems: 'center' }}>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Showing page {expensePage} of {Math.ceil(expenseTotal / 10)}</div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button disabled={expensePage === 1} onClick={() => setExpensePage(expensePage - 1)} style={{ padding: '6px 12px', border: '1px solid var(--border)', background: 'var(--bg-elevated)', borderRadius: 6, color: 'var(--text)' }}>Previous</button>
                <button disabled={expensePage >= Math.ceil(expenseTotal / 10)} onClick={() => setExpensePage(expensePage + 1)} style={{ padding: '6px 12px', border: '1px solid var(--border)', background: 'var(--bg-elevated)', borderRadius: 6, color: 'var(--text)' }}>Next</button>
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Invoice Modal */}
      {invoiceModal.open && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--bg-card)', borderRadius: '6px', width: 700, maxHeight: '90vh', overflowY: 'auto', border: '1px solid var(--border)' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: 18, fontWeight: 600 }}>{invoiceModal.data?.id ? 'Edit Invoice' : 'Create Invoice'}</h2>
              <button onClick={() => setInvoiceModal({ open: false, data: null })} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 20 }}>&times;</button>
            </div>
            <div style={{ padding: '20px' }}>
              <InvoiceForm 
                initialData={invoiceModal.data} 
                onSave={async (data) => {
                  let res;
                  if (data.id) {
                    res = await window.api.finance.updateInvoice(data.id, data);
                  } else {
                    res = await window.api.finance.createInvoice(data);
                  }
                  if (res.success) {
                    setInvoiceModal({ open: false, data: null });
                    fetchFinance();
                  } else {
                    alert('Error: ' + res.error);
                  }
                }}
                onCancel={() => setInvoiceModal({ open: false, data: null })}
              />
            </div>
          </div>
        </div>
      )}

      {whatsappModal.open && whatsappModal.invoice && (
        <SendWhatsAppModal 
          onClose={() => setWhatsappModal({ open: false, invoice: null })}
          clientId={whatsappModal.invoice.clientId}
          caseId={whatsappModal.invoice.caseId}
        />
      )}

      {paymentModalOpen && (
        <RecordPaymentModal invoices={invoices} onCancel={() => setPaymentModalOpen(false)} onSave={async (data) => {
          const res = await window.api.finance.createPayment(data);
          if (res.success) {
            setPaymentModalOpen(false);
            fetchFinance();
          } else {
            alert('Error: ' + res.error);
          }
        }} />
      )}

      {expenseModalOpen && (
        <CreateExpenseModal onCancel={() => setExpenseModalOpen(false)} onSave={async (data) => {
          const res = await window.api.finance.createExpense(data);
          if (res.success) {
            setExpenseModalOpen(false);
            fetchFinance();
          } else {
            alert('Error: ' + res.error);
          }
        }} />
      )}

    </div>
  );
}

function InvoiceForm({ initialData, onSave, onCancel }: { initialData: any, onSave: (d: any) => void, onCancel: () => void }) {
  const [formData, setFormData] = useState<any>(initialData || {
    clientId: '',
    caseId: '',
    invoiceNumber: '',
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: new Date().toISOString().split('T')[0],
    status: 'draft',
    notes: '',
    items: [{ description: '', quantity: 1, unitPrice: 0, lineTotal: 0 }]
  });

  const [clients, setClients] = useState<any[]>([]);
  const [cases, setCases] = useState<any[]>([]);

  useEffect(() => {
    window.api.clients.list({ limit: 1000 }).then((res: any) => {
      if (res.success && res.data) setClients(res.data);
    });
  }, []);

  useEffect(() => {
    if (formData.clientId) {
      window.api.cases.list({ clientId: formData.clientId, limit: 1000 }).then((res: any) => {
        if (res.success && res.data) {
          setCases(res.data);
          if (formData.caseId && !res.data.find((c: any) => c.id === formData.caseId)) {
            setFormData({ ...formData, caseId: '' });
          }
        }
      });
    } else {
      setCases([]);
      setFormData({ ...formData, caseId: '' });
    }
  }, [formData.clientId]);


  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    if (field === 'quantity' || field === 'unitPrice') {
      newItems[index].lineTotal = Number(newItems[index].quantity || 0) * Number(newItems[index].unitPrice || 0);
    }
    setFormData({ ...formData, items: newItems });
  };

  const addItem = () => {
    setFormData({ ...formData, items: [...formData.items, { description: '', quantity: 1, unitPrice: 0, lineTotal: 0 }] });
  };

  const removeItem = (index: number) => {
    setFormData({ ...formData, items: formData.items.filter((_: any, i: number) => i !== index) });
  };

  const subtotal = formData.items.reduce((acc: number, item: any) => acc + (item.lineTotal || 0), 0);
  const total = subtotal; // simplified, omitting tax/discount inputs for brevity

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const items = formData.items.map((item: any) => ({
      ...item,
      unitPrice: parseCurrencyInput(item.unitPrice),
      lineTotal: parseCurrencyInput(item.unitPrice) * (item.quantity || 1)
    }));
    const newSubtotal = items.reduce((acc: number, item: any) => acc + (item.lineTotal || 0), 0);
    onSave({ ...formData, items, subtotal: newSubtotal, total: newSubtotal, balanceDue: newSubtotal });
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, marginBottom: 6, color: 'var(--text-muted)' }}>Client *</label>
          <select required value={formData.clientId} onChange={e => setFormData({...formData, clientId: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text)' }}>
            <option value="">-- Select Client --</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.name} ({c.clientNumber})</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, marginBottom: 6, color: 'var(--text-muted)' }}>Case (Optional)</label>
          <select value={formData.caseId || ''} onChange={e => setFormData({...formData, caseId: e.target.value})} disabled={!formData.clientId} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text)' }}>
            <option value="">-- No Case --</option>
            {cases.map(c => <option key={c.id} value={c.id}>{c.caseNumber} - {c.title}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, marginBottom: 6, color: 'var(--text-muted)' }}>Issue Date</label>
          <input type="date" required value={formData.issueDate} onChange={e => setFormData({...formData, issueDate: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text)' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, marginBottom: 6, color: 'var(--text-muted)' }}>Due Date</label>
          <input type="date" required value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text)' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, marginBottom: 6, color: 'var(--text-muted)' }}>Status</label>
          <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text)' }}>
            {['draft', 'issued', 'partially-paid', 'paid', 'overdue', 'void', 'cancelled'].map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ marginTop: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600 }}>Line Items</h3>
          <button type="button" onClick={addItem} style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', padding: '4px 10px', borderRadius: 6, fontSize: 12, cursor: 'pointer', color: 'var(--text)' }}>+ Add Item</button>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 16 }}>
          <thead>
            <tr className='table-tr' style={{ borderBottom: '1px solid var(--border)' }}>
              <th className='table-th' style={{ textAlign: 'left', padding: '8px 4px', fontSize: 12, color: 'var(--text-muted)' }}>Description</th>
              <th className='table-th' style={{ textAlign: 'left', padding: '8px 4px', fontSize: 12, color: 'var(--text-muted)', width: 80 }}>Qty</th>
              <th className='table-th' style={{ textAlign: 'left', padding: '8px 4px', fontSize: 12, color: 'var(--text-muted)', width: 120 }}>Unit Price</th>
              <th className='table-th' style={{ textAlign: 'left', padding: '8px 4px', fontSize: 12, color: 'var(--text-muted)', width: 120 }}>Total</th>
              <th className='table-th' style={{ width: 40 }}></th>
            </tr>
          </thead>
          <tbody>
            {formData.items.map((item: any, i: number) => (
              <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '8px 4px' }}><input required value={item.description} onChange={e => updateItem(i, 'description', e.target.value)} style={{ width: '100%', padding: 6, borderRadius: 4, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text)' }} /></td>
                <td style={{ padding: '8px 4px' }}><input type="number" required min="1" value={item.quantity} onChange={e => updateItem(i, 'quantity', e.target.value)} style={{ width: '100%', padding: 6, borderRadius: 4, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text)' }} /></td>
                <td style={{ padding: '8px 4px' }}><input type="number" required min="0" value={item.unitPrice} onChange={e => updateItem(i, 'unitPrice', e.target.value)} style={{ width: '100%', padding: 6, borderRadius: 4, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text)' }} /></td>
                <td style={{ padding: '8px 4px', fontSize: 13, fontFamily: 'var(--font-mono)' }}>{formatCurrency(item.lineTotal || 0)}</td>
                <td style={{ padding: '8px 4px' }}><button type="button" onClick={() => removeItem(i)} style={{ background: 'transparent', border: 'none', color: 'var(--red)', cursor: 'pointer' }}><Trash size={14}/></button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ textAlign: 'right', fontSize: 14, fontWeight: 600 }}>
          Total: {formatCurrency(total)}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
        <button type="button" onClick={onCancel} style={{ padding: '8px 16px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text)', cursor: 'pointer' }}>Cancel</button>
        <button type="submit" style={{ padding: '8px 16px', background: 'var(--blue)', border: 'none', borderRadius: 6, color: 'white', cursor: 'pointer', fontWeight: 500 }}>Save Invoice</button>
      </div>
    </form>
  );
}

function RecordPaymentModal({ onSave, onCancel, invoices }: { onSave: (d: any) => void, onCancel: () => void, invoices: Invoice[] }) {
  const [formData, setFormData] = useState({
    invoiceId: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    method: 'bank-transfer',
    description: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      amount: parseCurrencyInput(formData.amount)
    });
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: 'var(--bg-card)', borderRadius: '6px', width: 400, padding: 20 }}>
        <h2 style={{ fontSize: 18, marginBottom: 16 }}>Record Payment</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Invoice</label>
            <select required value={formData.invoiceId} onChange={e => setFormData({...formData, invoiceId: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)' }}>
              <option value="">Select Invoice</option>
              {invoices.map(i => <option key={i.id} value={i.id}>{i.invoiceNumber} - {i.clientName}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Amount (PKR)</label>
            <input required type="number" step="0.01" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)' }} />
          </div>
          <div>
            <label style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Date</label>
            <input required type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)' }} />
          </div>
          <div>
            <label style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Method</label>
            <select value={formData.method} onChange={e => setFormData({...formData, method: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)' }}>
              <option value="bank-transfer">Bank Transfer</option>
              <option value="cash">Cash</option>
              <option value="cheque">Cheque</option>
              <option value="online">Online</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Description</label>
            <input value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
            <button type="button" onClick={onCancel} style={{ padding: '8px 16px', borderRadius: 6, border: '1px solid var(--border)', background: 'transparent' }}>Cancel</button>
            <button type="submit" style={{ padding: '8px 16px', borderRadius: 6, border: 'none', background: 'var(--blue)', color: 'white' }}>Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CreateExpenseModal({ onSave, onCancel }: { onSave: (d: any) => void, onCancel: () => void }) {
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: 'office',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      amount: parseCurrencyInput(formData.amount)
    });
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: 'var(--bg-card)', borderRadius: '6px', width: 400, padding: 20 }}>
        <h2 style={{ fontSize: 18, marginBottom: 16 }}>Record Expense</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Title</label>
            <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)' }} />
          </div>
          <div>
            <label style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Amount (PKR)</label>
            <input required type="number" step="0.01" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)' }} />
          </div>
          <div>
            <label style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Category</label>
            <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)' }}>
              <option value="court-fee">Court Fee</option>
              <option value="travel">Travel</option>
              <option value="office">Office</option>
              <option value="document">Document</option>
              <option value="misc">Miscellaneous</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Date</label>
            <input required type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)' }} />
          </div>
          <div>
            <label style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>Notes</label>
            <input value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-elevated)' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
            <button type="button" onClick={onCancel} style={{ padding: '8px 16px', borderRadius: 6, border: '1px solid var(--border)', background: 'transparent' }}>Cancel</button>
            <button type="submit" style={{ padding: '8px 16px', borderRadius: 6, border: 'none', background: 'var(--blue)', color: 'white' }}>Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}
