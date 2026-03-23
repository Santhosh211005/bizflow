import { useState, useEffect, useCallback } from "react";
 
// ─── STORAGE HOOK ────────────────────────────────────────────────────────────
function useLocalStorage(key, initial) {
  const [val, setVal] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : initial; }
    catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* ignore */ } }, [key, val]);
  return [val, setVal];
}
 
// ─── TOAST ───────────────────────────────────────────────────────────────────
function useToast() {
  const [toasts, setToasts] = useState([]);
  const show = useCallback((msg, type = "success") => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  }, []);
  return { toasts, show };
}
 
function ToastContainer({ toasts }) {
  const colors = { success: "#22c55e", error: "#ef4444", info: "#3b82f6", warning: "#f59e0b" };
  return (
    <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, display: "flex", flexDirection: "column", gap: 8, pointerEvents: "none" }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          background: colors[t.type] || colors.success, color: "#fff",
          padding: "11px 18px", borderRadius: 10, fontSize: 14, fontWeight: 500,
          boxShadow: "0 4px 24px rgba(0,0,0,.4)",
          animation: "slideIn .3s ease", whiteSpace: "nowrap"
        }}>{t.msg}</div>
      ))}
    </div>
  );
}
 
// ─── MODAL ───────────────────────────────────────────────────────────────────
function Modal({ open, onClose, title, children, maxWidth = 520 }) {
  useEffect(() => {
    const fn = e => { if (e.key === "Escape") onClose(); };
    if (open) document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,.7)", zIndex: 200,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 16
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "#18181f", border: "1px solid #2e2e3a", borderRadius: 16,
        padding: 28, width: "100%", maxWidth, maxHeight: "92vh", overflowY: "auto"
      }}>
        <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 20, fontWeight: 700, marginBottom: 20, color: "#f1f0f5" }}>{title}</div>
        {children}
      </div>
    </div>
  );
}
 
// ─── UI PRIMITIVES ────────────────────────────────────────────────────────────
const Input = ({ label, ...props }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
    {label && <label style={{ fontSize: 11, color: "#888899", textTransform: "uppercase", letterSpacing: ".7px" }}>{label}</label>}
    <input {...props} style={{
      background: "#22222c", border: "1px solid #2e2e3a", color: "#f1f0f5",
      borderRadius: 8, padding: "10px 12px", fontFamily: "'DM Sans', sans-serif",
      fontSize: 14, outline: "none", width: "100%", transition: "border .2s",
      ...props.style
    }}
      onFocus={e => e.target.style.borderColor = "#f97316"}
      onBlur={e => e.target.style.borderColor = "#2e2e3a"}
    />
  </div>
);
 
const Select = ({ label, children, ...props }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
    {label && <label style={{ fontSize: 11, color: "#888899", textTransform: "uppercase", letterSpacing: ".7px" }}>{label}</label>}
    <select {...props} style={{
      background: "#22222c", border: "1px solid #2e2e3a", color: "#f1f0f5",
      borderRadius: 8, padding: "10px 12px", fontFamily: "'DM Sans', sans-serif",
      fontSize: 14, outline: "none", width: "100%",
      ...props.style
    }}>{children}</select>
  </div>
);
 
const Textarea = ({ label, ...props }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
    {label && <label style={{ fontSize: 11, color: "#888899", textTransform: "uppercase", letterSpacing: ".7px" }}>{label}</label>}
    <textarea {...props} style={{
      background: "#22222c", border: "1px solid #2e2e3a", color: "#f1f0f5",
      borderRadius: 8, padding: "10px 12px", fontFamily: "'DM Sans', sans-serif",
      fontSize: 14, outline: "none", width: "100%", resize: "vertical", minHeight: 65,
      ...props.style
    }}
      onFocus={e => e.target.style.borderColor = "#f97316"}
      onBlur={e => e.target.style.borderColor = "#2e2e3a"}
    />
  </div>
);
 
const Btn = ({ variant = "primary", size = "md", children, style, ...props }) => {
  const variants = {
    primary: { background: "#f97316", color: "#fff" },
    outline: { background: "transparent", color: "#f1f0f5", border: "1px solid #2e2e3a" },
    danger:  { background: "#ef4444", color: "#fff" },
    green:   { background: "#22c55e", color: "#fff" },
    ghost:   { background: "#22222c", color: "#f1f0f5", border: "1px solid #2e2e3a" },
  };
  const sizes = { md: { padding: "10px 20px", fontSize: 14 }, sm: { padding: "5px 12px", fontSize: 12 } };
  return (
    <button {...props} style={{
      ...variants[variant], ...sizes[size],
      borderRadius: 8, border: "none", fontFamily: "'DM Sans', sans-serif",
      fontWeight: 500, cursor: "pointer", display: "inline-flex", alignItems: "center",
      gap: 6, whiteSpace: "nowrap", transition: "opacity .15s, transform .1s",
      ...style
    }}
      onMouseEnter={e => e.currentTarget.style.opacity = ".85"}
      onMouseLeave={e => e.currentTarget.style.opacity = "1"}
      onMouseDown={e => e.currentTarget.style.transform = "scale(.97)"}
      onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}
    >{children}</button>
  );
};
 
const Badge = ({ color = "green", children }) => {
  const colors = {
    green: { bg: "rgba(34,197,94,.15)", fg: "#22c55e" },
    red:   { bg: "rgba(239,68,68,.15)", fg: "#ef4444" },
    blue:  { bg: "rgba(59,130,246,.15)", fg: "#3b82f6" },
    yellow:{ bg: "rgba(234,179,8,.15)", fg: "#eab308" },
    orange:{ bg: "rgba(249,115,22,.15)", fg: "#f97316" },
  };
  const c = colors[color] || colors.green;
  return (
    <span style={{
      background: c.bg, color: c.fg, padding: "3px 10px",
      borderRadius: 20, fontSize: 11, fontWeight: 500, textTransform: "uppercase", letterSpacing: ".4px"
    }}>{children}</span>
  );
};
 
const Card = ({ label, value, color = "#f1f0f5" }) => (
  <div style={{ background: "#18181f", border: "1px solid #2e2e3a", borderRadius: 14, padding: 18 }}>
    <div style={{ fontSize: 11, color: "#888899", textTransform: "uppercase", letterSpacing: ".8px", marginBottom: 8 }}>{label}</div>
    <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 26, fontWeight: 700, color }}>{value}</div>
  </div>
);
 
const Panel = ({ title, children, style }) => (
  <div style={{ background: "#18181f", border: "1px solid #2e2e3a", borderRadius: 14, padding: 20, marginBottom: 16, ...style }}>
    {title && (
      <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 15, fontWeight: 700, color: "#f1f0f5", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#f97316", flexShrink: 0, display: "inline-block" }} />{title}
      </div>
    )}
    {children}
  </div>
);
 
function Table({ heads, rows, empty = "No data yet" }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr>{heads.map((h, i) => (
            <th key={i} style={{ textAlign: "left", padding: "9px 12px", color: "#888899", fontSize: 11, textTransform: "uppercase", letterSpacing: ".7px", borderBottom: "1px solid #2e2e3a", fontWeight: 500 }}>{h}</th>
          ))}</tr>
        </thead>
        <tbody>
          {rows.length === 0
            ? <tr><td colSpan={heads.length} style={{ textAlign: "center", padding: 30, color: "#888899", fontSize: 13 }}>{empty}</td></tr>
            : rows}
        </tbody>
      </table>
    </div>
  );
}
 
function Td({ children, style }) {
  return <td style={{ padding: "11px 12px", borderBottom: "1px solid #2e2e3a", verticalAlign: "middle", color: "#f1f0f5", ...style }}>{children}</td>;
}
 
const today = () => new Date().toISOString().split("T")[0];
const fmt = n => "₹" + (n || 0).toLocaleString("en-IN");
const uid = () => Date.now() + Math.random();
 
// ─── SECTIONS ─────────────────────────────────────────────────────────────────
 
// DASHBOARD
function Dashboard({ customers, bills, payments, reminders, stock, onNav }) {
  const billed = bills.reduce((s, b) => s + b.total, 0);
  const paid = payments.reduce((s, p) => s + p.amount, 0);
  const stockLevel = stock.reduce((s, e) => e.type === "add" ? s + e.qty : s - e.qty, 0);
  const pending = reminders.filter(r => !r.done);
  const ri = { "Payment Due": "💰", "Follow Up": "📞", "Service Due": "🔧", "Water Delivery": "🫙", Other: "📌" };
 
  return (
    <div>
      {/* Download Banner */}
      <div style={{
        background: "linear-gradient(135deg,rgba(249,115,22,.14),rgba(249,115,22,.04))",
        border: "1px solid rgba(249,115,22,.3)", borderRadius: 14, padding: 20,
        marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 14
      }}>
        <div>
          <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 15, color: "#f1f0f5", marginBottom: 4 }}>💾 Your data saves automatically in this browser</div>
          <div style={{ fontSize: 13, color: "#888899" }}>All entries are stored locally — works offline once loaded.</div>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Btn variant="primary" onClick={() => onNav("customers")}>+ Add Customer</Btn>
          <Btn variant="ghost" onClick={() => onNav("billing")}>+ New Bill</Btn>
        </div>
      </div>
 
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(175px,1fr))", gap: 14, marginBottom: 20 }}>
        <Card label="Customers" value={customers.length} color="#f97316" />
        <Card label="Total Billed" value={fmt(billed)} color="#22c55e" />
        <Card label="Amount Due" value={fmt(billed - paid)} color="#ef4444" />
        <Card label="Water Stock" value={stockLevel + " btls"} color="#eab308" />
      </div>
 
      <Panel title="Pending Reminders">
        {pending.length === 0
          ? <div style={{ textAlign: "center", padding: "24px 0", color: "#888899", fontSize: 13 }}>No pending reminders 🎉</div>
          : pending.slice(0, 5).map(r => (
            <div key={r.id} style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: "1px solid #2e2e3a" }}>
              <span style={{ fontSize: 20 }}>{ri[r.type] || "📌"}</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14, color: "#f1f0f5" }}>{r.name}</div>
                <div style={{ fontSize: 12, color: "#888899", marginTop: 2 }}>{r.type} · Due: {r.date}</div>
              </div>
            </div>
          ))}
      </Panel>
 
      <Panel title="Recent Bills">
        <Table
          heads={["Customer", "Amount", "Date", "Status"]}
          empty="No bills yet"
          rows={[...bills].reverse().slice(0, 6).map(b => (
            <tr key={b.id}>
              <Td>{b.cname}</Td>
              <Td style={{ color: "#f97316", fontWeight: 600 }}>{fmt(b.total)}</Td>
              <Td style={{ fontSize: 12 }}>{b.date}</Td>
              <Td><Badge color={b.status === "Paid" ? "green" : "red"}>{b.status}</Badge></Td>
            </tr>
          ))}
        />
      </Panel>
    </div>
  );
}
 
// CUSTOMERS
function Customers({ customers, bills, payments, onAdd, onDelete, onQuickBill, toast }) {
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", service: "General Service", address: "", notes: "" });
 
  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search)
  );
 
  const submit = () => {
    if (!form.name.trim()) return toast("Name is required", "error");
    if (!form.phone.trim()) return toast("Phone is required", "error");
    onAdd({ ...form, id: uid() });
    setForm({ name: "", phone: "", service: "General Service", address: "", notes: "" });
    setModal(false);
    toast(`Customer "${form.name}" added ✓`);
  };
 
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
        <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 20, fontWeight: 700, color: "#f1f0f5" }}>Customers</h2>
        <Btn onClick={() => setModal(true)}>+ Add Customer</Btn>
      </div>
 
      <input placeholder="Search by name or phone…" value={search} onChange={e => setSearch(e.target.value)}
        style={{ background: "#22222c", border: "1px solid #2e2e3a", color: "#f1f0f5", borderRadius: 8, padding: "10px 14px", fontSize: 14, outline: "none", width: "100%", marginBottom: 16, fontFamily: "'DM Sans',sans-serif" }} />
 
      <Panel>
        <Table
          heads={["Name", "Phone", "Service", "Billed", "Due", "Actions"]}
          empty="No customers yet — add one!"
          rows={filtered.map(c => {
            const billed = bills.filter(b => b.cid === c.id).reduce((s, b) => s + b.total, 0);
            const pd = payments.filter(p => p.cid === c.id).reduce((s, p) => s + p.amount, 0);
            const due = billed - pd;
            return (
              <tr key={c.id} style={{ cursor: "default" }}>
                <Td>
                  <div style={{ fontWeight: 600 }}>{c.name}</div>
                  {c.notes && <div style={{ fontSize: 11, color: "#888899", marginTop: 2 }}>{c.notes}</div>}
                </Td>
                <Td>{c.phone}</Td>
                <Td><Badge color="blue">{c.service}</Badge></Td>
                <Td style={{ color: "#22c55e" }}>{fmt(billed)}</Td>
                <Td style={{ color: due > 0 ? "#ef4444" : "#22c55e", fontWeight: due > 0 ? 600 : 400 }}>{fmt(due)}</Td>
                <Td>
                  <div style={{ display: "flex", gap: 6 }}>
                    <Btn variant="outline" size="sm" onClick={() => onQuickBill(c.id)}>🧾 Bill</Btn>
                    <Btn variant="danger" size="sm" onClick={() => { if (confirm("Delete customer?")) { onDelete(c.id); toast("Deleted", "info"); } }}>✕</Btn>
                  </div>
                </Td>
              </tr>
            );
          })}
        />
      </Panel>
 
      <Modal open={modal} onClose={() => setModal(false)} title="Add Customer">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 12 }}>
          <Input label="Full Name *" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ravi Kumar" />
          <Input label="Phone *" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="98765 43210" type="tel" />
          <Select label="Service Type" value={form.service} onChange={e => setForm({ ...form, service: e.target.value })}>
            {["General Service", "Repair", "Salon", "Cleaning", "Water Delivery", "Other"].map(s => <option key={s}>{s}</option>)}
          </Select>
          <Input label="Address" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Optional" />
          <div style={{ gridColumn: "1/-1" }}>
            <Textarea label="Notes" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Any notes about this customer…" />
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 18 }}>
          <Btn variant="outline" onClick={() => setModal(false)}>Cancel</Btn>
          <Btn onClick={submit}>Save Customer</Btn>
        </div>
      </Modal>
    </div>
  );
}
 
// BILLING
function Billing({ customers, bills, onAdd, onDelete, onMarkPaid, toast }) {
  const [modal, setModal] = useState(false);
  const [invModal, setInvModal] = useState(null);
  const [form, setForm] = useState({ cid: "", date: today(), note: "" });
  const [items, setItems] = useState([{ desc: "", qty: 1, rate: 0 }]);
 
  const addItem = () => setItems(i => [...i, { desc: "", qty: 1, rate: 0 }]);
  const removeItem = i => { if (items.length === 1) return toast("Need at least one item", "error"); setItems(prev => prev.filter((_, idx) => idx !== i)); };
  const updItem = (i, f, v) => setItems(prev => prev.map((it, idx) => idx === i ? { ...it, [f]: f === "desc" ? v : (parseFloat(v) || 0) } : it));
  const total = items.reduce((s, it) => s + it.qty * it.rate, 0);
 
  const openModal = () => {
    setForm({ cid: customers[0]?.id || "", date: today(), note: "" });
    setItems([{ desc: "", qty: 1, rate: 0 }]);
    setModal(true);
  };
 
  const submit = () => {
    if (!form.cid) return toast("Add a customer first", "error");
    if (total <= 0) return toast("Add items with a valid rate", "error");
    const cust = customers.find(c => c.id == form.cid);
    const invNo = "INV-" + (1001 + bills.length);
    onAdd({ id: uid(), invNo, cid: Number(form.cid), cname: cust.name, items: [...items], total, date: form.date, note: form.note, status: "Unpaid" });
    setModal(false);
    toast("Bill " + invNo + " created ✓");
  };
 
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
        <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 20, fontWeight: 700, color: "#f1f0f5" }}>Billing</h2>
        <Btn onClick={openModal}>+ New Bill</Btn>
      </div>
 
      <Panel>
        <Table
          heads={["Invoice #", "Customer", "Items", "Amount", "Date", "Status", "Actions"]}
          empty="No bills yet"
          rows={[...bills].reverse().map(b => (
            <tr key={b.id}>
              <Td style={{ fontWeight: 600, color: "#f97316" }}>{b.invNo}</Td>
              <Td>{b.cname}</Td>
              <Td style={{ fontSize: 12, color: "#888899", maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {b.items.map(i => i.desc).filter(Boolean).join(", ") || "—"}
              </Td>
              <Td style={{ color: "#f97316", fontWeight: 600 }}>{fmt(b.total)}</Td>
              <Td style={{ fontSize: 12 }}>{b.date}</Td>
              <Td><Badge color={b.status === "Paid" ? "green" : "red"}>{b.status}</Badge></Td>
              <Td>
                <div style={{ display: "flex", gap: 6 }}>
                  <Btn variant="outline" size="sm" onClick={() => setInvModal(b)}>View</Btn>
                  {b.status !== "Paid" && <Btn variant="green" size="sm" onClick={() => { onMarkPaid(b.id); toast("Marked as Paid ✓"); }}>Paid</Btn>}
                  <Btn variant="danger" size="sm" onClick={() => { if (confirm("Delete bill?")) { onDelete(b.id); toast("Deleted", "info"); } }}>✕</Btn>
                </div>
              </Td>
            </tr>
          ))}
        />
      </Panel>
 
      {/* Create Bill Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Create Bill" maxWidth={560}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 12, marginBottom: 16 }}>
          <Select label="Customer *" value={form.cid} onChange={e => setForm({ ...form, cid: e.target.value })}>
            {customers.length === 0
              ? <option value="">— Add a customer first —</option>
              : customers.map(c => <option key={c.id} value={c.id}>{c.name} — {c.phone}</option>)}
          </Select>
          <Input label="Date *" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
        </div>
 
        <div style={{ fontSize: 11, color: "#888899", textTransform: "uppercase", letterSpacing: ".7px", marginBottom: 10 }}>Line Items</div>
        {items.map((it, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr 65px 90px 34px", gap: 8, marginBottom: 8, alignItems: "center" }}>
            <input value={it.desc} onChange={e => updItem(i, "desc", e.target.value)} placeholder="Description"
              style={{ background: "#22222c", border: "1px solid #2e2e3a", color: "#f1f0f5", borderRadius: 8, padding: "9px 10px", fontSize: 13, outline: "none", fontFamily: "'DM Sans',sans-serif" }} />
            <input type="number" value={it.qty} min={1} onChange={e => updItem(i, "qty", e.target.value)} placeholder="Qty"
              style={{ background: "#22222c", border: "1px solid #2e2e3a", color: "#f1f0f5", borderRadius: 8, padding: "9px 6px", fontSize: 13, outline: "none", textAlign: "center", fontFamily: "'DM Sans',sans-serif" }} />
            <input type="number" value={it.rate || ""} min={0} onChange={e => updItem(i, "rate", e.target.value)} placeholder="₹ Rate"
              style={{ background: "#22222c", border: "1px solid #2e2e3a", color: "#f1f0f5", borderRadius: 8, padding: "9px 10px", fontSize: 13, outline: "none", fontFamily: "'DM Sans',sans-serif" }} />
            <Btn variant="danger" size="sm" onClick={() => removeItem(i)} style={{ padding: "9px 8px", justifyContent: "center" }}>✕</Btn>
          </div>
        ))}
        <Btn variant="outline" size="sm" onClick={addItem} style={{ marginBottom: 14 }}>+ Add Item</Btn>
 
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderTop: "1px solid #2e2e3a", borderBottom: "1px solid #2e2e3a", marginBottom: 12 }}>
          <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: "#f1f0f5" }}>Total</span>
          <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 24, fontWeight: 700, color: "#f97316" }}>{fmt(total)}</span>
        </div>
        <Textarea label="Note" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} placeholder="Optional note…" />
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 18 }}>
          <Btn variant="outline" onClick={() => setModal(false)}>Cancel</Btn>
          <Btn onClick={submit}>Create Bill</Btn>
        </div>
      </Modal>
 
      {/* Invoice View Modal */}
      <Modal open={!!invModal} onClose={() => setInvModal(null)} title="Invoice Preview" maxWidth={600}>
        {invModal && <InvoiceView bill={invModal} customer={customers.find(c => c.id === invModal.cid)} />}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 18 }}>
          <Btn variant="outline" onClick={() => setInvModal(null)}>Close</Btn>
          <Btn onClick={() => window.print()}>🖨 Print / PDF</Btn>
        </div>
      </Modal>
    </div>
  );
}
 
function InvoiceView({ bill, customer }) {
  return (
    <div style={{ background: "#fff", color: "#111", borderRadius: 12, padding: 28 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
        <div>
          <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 22, color: "#f97316" }}>BizFlow</div>
          <div style={{ fontSize: 12, color: "#999", marginTop: 2 }}>Business Invoice</div>
        </div>
        <div style={{ textAlign: "right", fontSize: 13, color: "#444" }}>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{bill.invNo}</div>
          <div>Date: {bill.date}</div>
          <div style={{ marginTop: 4 }}>
            <span style={{ background: bill.status === "Paid" ? "#22c55e" : "#ef4444", color: "#fff", padding: "2px 10px", borderRadius: 20, fontSize: 11 }}>{bill.status}</span>
          </div>
        </div>
      </div>
      <div style={{ marginBottom: 14, fontSize: 13, color: "#444" }}>
        <strong>Bill To:</strong><br />
        <span style={{ fontSize: 16, fontWeight: 600, color: "#111" }}>{bill.cname}</span><br />
        {customer?.phone}{customer?.address && <><br />{customer.address}</>}
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead><tr>
          {["Description", "Qty", "Rate", "Amount"].map(h => (
            <th key={h} style={{ background: "#f97316", color: "#fff", padding: "8px 10px", textAlign: "left" }}>{h}</th>
          ))}
        </tr></thead>
        <tbody>{bill.items.map((it, i) => (
          <tr key={i}><td style={{ padding: "8px 10px", borderBottom: "1px solid #eee" }}>{it.desc || "—"}</td>
            <td style={{ padding: "8px 10px", borderBottom: "1px solid #eee" }}>{it.qty}</td>
            <td style={{ padding: "8px 10px", borderBottom: "1px solid #eee" }}>₹{it.rate}</td>
            <td style={{ padding: "8px 10px", borderBottom: "1px solid #eee" }}>₹{it.qty * it.rate}</td>
          </tr>
        ))}</tbody>
      </table>
      <div style={{ textAlign: "right", fontWeight: 700, fontSize: 18, marginTop: 12, color: "#f97316" }}>Grand Total: {fmt(bill.total)}</div>
      {bill.note && <div style={{ marginTop: 12, fontSize: 12, color: "#777", borderTop: "1px solid #eee", paddingTop: 10 }}>Note: {bill.note}</div>}
    </div>
  );
}
 
// PAYMENTS
function Payments({ customers, bills, payments, onAdd, toast }) {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ cid: "", amount: "", method: "Cash", date: today(), note: "" });
 
  const totalRecv = payments.reduce((s, p) => s + p.amount, 0);
  const totalDue = bills.filter(b => b.status === "Unpaid").reduce((s, b) => s + b.total, 0);
 
  const submit = () => {
    if (!form.cid) return toast("Select a customer", "error");
    const amount = parseFloat(form.amount);
    if (!amount || amount <= 0) return toast("Enter a valid amount", "error");
    if (!form.date) return toast("Select a date", "error");
    const cust = customers.find(c => c.id == form.cid);
    onAdd({ id: uid(), cid: Number(form.cid), cname: cust.name, amount, method: form.method, date: form.date, note: form.note });
    setModal(false);
    setForm({ cid: "", amount: "", method: "Cash", date: today(), note: "" });
    toast(`Payment of ₹${amount} recorded ✓`);
  };
 
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
        <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 20, fontWeight: 700, color: "#f1f0f5" }}>Payments</h2>
        <Btn onClick={() => { setForm(f => ({ ...f, cid: customers[0]?.id || "", date: today() })); setModal(true); }}>+ Record Payment</Btn>
      </div>
 
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(175px,1fr))", gap: 14, marginBottom: 20 }}>
        <Card label="Total Received" value={fmt(totalRecv)} color="#22c55e" />
        <Card label="Outstanding Due" value={fmt(totalDue)} color="#ef4444" />
      </div>
 
      <Panel>
        <Table
          heads={["Customer", "Amount", "Method", "Date", "Note"]}
          empty="No payments yet"
          rows={[...payments].reverse().map(p => (
            <tr key={p.id}>
              <Td style={{ fontWeight: 600 }}>{p.cname}</Td>
              <Td style={{ color: "#22c55e", fontWeight: 600 }}>{fmt(p.amount)}</Td>
              <Td><Badge color="blue">{p.method}</Badge></Td>
              <Td style={{ fontSize: 12 }}>{p.date}</Td>
              <Td style={{ fontSize: 12, color: "#888899" }}>{p.note || "—"}</Td>
            </tr>
          ))}
        />
      </Panel>
 
      <Modal open={modal} onClose={() => setModal(false)} title="Record Payment">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 12 }}>
          <Select label="Customer *" value={form.cid} onChange={e => setForm({ ...form, cid: e.target.value })}>
            {customers.length === 0 ? <option value="">— Add a customer first —</option>
              : customers.map(c => <option key={c.id} value={c.id}>{c.name} — {c.phone}</option>)}
          </Select>
          <Input label="Amount (₹) *" type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="0" min="1" />
          <Select label="Method" value={form.method} onChange={e => setForm({ ...form, method: e.target.value })}>
            {["Cash", "UPI", "Bank Transfer", "Card", "Cheque"].map(m => <option key={m}>{m}</option>)}
          </Select>
          <Input label="Date *" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
          <div style={{ gridColumn: "1/-1" }}>
            <Input label="Note" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} placeholder="Optional note…" />
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 18 }}>
          <Btn variant="outline" onClick={() => setModal(false)}>Cancel</Btn>
          <Btn variant="green" onClick={submit}>✓ Record Payment</Btn>
        </div>
      </Modal>
    </div>
  );
}
 
// REMINDERS
function Reminders({ reminders, onAdd, onToggle, onDelete, toast }) {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: "", date: today(), type: "Payment Due", msg: "" });
  const RI = { "Payment Due": "💰", "Follow Up": "📞", "Service Due": "🔧", "Water Delivery": "🫙", Other: "📌" };
 
  const submit = () => {
    if (!form.name.trim()) return toast("Enter a label", "error");
    if (!form.date) return toast("Select a due date", "error");
    onAdd({ ...form, id: uid(), done: false });
    setForm({ name: "", date: today(), type: "Payment Due", msg: "" });
    setModal(false);
    toast("Reminder added ✓");
  };
 
  const active = reminders.filter(r => !r.done);
  const done = reminders.filter(r => r.done);
 
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
        <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 20, fontWeight: 700, color: "#f1f0f5" }}>Reminders</h2>
        <Btn onClick={() => { setForm({ name: "", date: today(), type: "Payment Due", msg: "" }); setModal(true); }}>+ Add Reminder</Btn>
      </div>
 
      <Panel>
        {[...active, ...done].length === 0
          ? <div style={{ textAlign: "center", padding: "30px", color: "#888899", fontSize: 13 }}>No reminders yet — add one!</div>
          : [...active, ...done].map(r => {
            const overdue = !r.done && r.date < today();
            return (
              <div key={r.id} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 0", borderBottom: "1px solid #2e2e3a", opacity: r.done ? .55 : 1 }}>
                <span style={{ fontSize: 22, marginTop: 2 }}>{RI[r.type] || "📌"}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, color: overdue ? "#ef4444" : r.done ? "#888899" : "#f1f0f5", textDecoration: r.done ? "line-through" : "none", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    {r.name} {overdue && <Badge color="red">Overdue</Badge>}
                  </div>
                  <div style={{ fontSize: 12, color: "#888899", marginTop: 3 }}>{r.type} · Due: {r.date}{r.msg ? " · " + r.msg : ""}</div>
                </div>
                <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                  <Btn variant="outline" size="sm" onClick={() => onToggle(r.id)}>{r.done ? "↩ Undo" : "✓ Done"}</Btn>
                  <Btn variant="danger" size="sm" onClick={() => { if (confirm("Delete reminder?")) { onDelete(r.id); toast("Deleted", "info"); } }}>✕</Btn>
                </div>
              </div>
            );
          })}
      </Panel>
 
      <Modal open={modal} onClose={() => setModal(false)} title="Add Reminder">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 12 }}>
          <Input label="Label / Customer *" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Who or what" />
          <Input label="Due Date *" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
          <Select label="Type" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
            {["Payment Due", "Follow Up", "Service Due", "Water Delivery", "Other"].map(t => <option key={t}>{t}</option>)}
          </Select>
          <div style={{ gridColumn: "1/-1" }}>
            <Textarea label="Details" value={form.msg} onChange={e => setForm({ ...form, msg: e.target.value })} placeholder="Reminder details…" />
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 18 }}>
          <Btn variant="outline" onClick={() => setModal(false)}>Cancel</Btn>
          <Btn onClick={submit}>Add Reminder</Btn>
        </div>
      </Modal>
    </div>
  );
}
 
// STOCK
function Stock({ stock, onAdd, onDelete, toast }) {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ type: "add", qty: "", note: "" });
 
  const cur = stock.reduce((s, e) => e.type === "add" ? s + e.qty : s - e.qty, 0);
  const added = stock.filter(e => e.type === "add").reduce((s, e) => s + e.qty, 0);
  const used = stock.filter(e => e.type === "use").reduce((s, e) => s + e.qty, 0);
  const pct = added > 0 ? Math.min(100, Math.round(cur / added * 100)) : 0;
  const barColor = pct <= 20 ? "#ef4444" : pct <= 50 ? "#eab308" : "#22c55e";
 
  const submit = () => {
    const qty = parseInt(form.qty);
    if (!qty || qty < 1) return toast("Enter a valid quantity", "error");
    if (form.type === "use" && qty > cur) return toast(`Only ${cur} bottles available!`, "error");
    onAdd({ id: uid(), type: form.type, qty, note: form.note, date: today() });
    setForm({ type: "add", qty: "", note: "" });
    setModal(false);
    toast(form.type === "add" ? `${qty} bottles added ✓` : `${qty} bottles used/sold ✓`);
  };
 
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
        <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 20, fontWeight: 700, color: "#f1f0f5" }}>Water Stock</h2>
        <Btn onClick={() => setModal(true)}>+ Update Stock</Btn>
      </div>
 
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(175px,1fr))", gap: 14, marginBottom: 20 }}>
        <Card label="Current Stock" value={cur + " btls"} color="#eab308" />
        <Card label="Total Added" value={added} color="#22c55e" />
        <Card label="Total Used/Sold" value={used} color="#ef4444" />
      </div>
 
      <Panel title="Stock Level">
        <div style={{ fontSize: 13, color: cur <= 10 ? "#ef4444" : "#888899", marginBottom: 8, fontWeight: cur <= 10 ? 600 : 400 }}>
          {cur} bottles remaining {cur === 0 ? "❌ Out of stock!" : cur <= 10 ? "⚠️ Low stock!" : ""}
        </div>
        <div style={{ height: 12, background: "#22222c", borderRadius: 6, overflow: "hidden" }}>
          <div style={{ height: "100%", width: pct + "%", background: barColor, borderRadius: 6, transition: "width .5s" }} />
        </div>
      </Panel>
 
      <Panel title="Stock History">
        <Table
          heads={["Date", "Type", "Qty", "Note", ""]}
          empty="No stock entries yet"
          rows={[...stock].reverse().map(e => (
            <tr key={e.id}>
              <Td style={{ fontSize: 12 }}>{e.date}</Td>
              <Td><Badge color={e.type === "add" ? "green" : "red"}>{e.type === "add" ? "+ Added" : "- Used"}</Badge></Td>
              <Td style={{ fontWeight: 600 }}>{e.qty}</Td>
              <Td style={{ fontSize: 12, color: "#888899" }}>{e.note || "—"}</Td>
              <Td><Btn variant="danger" size="sm" onClick={() => { if (confirm("Delete entry?")) { onDelete(e.id); } }}>✕</Btn></Td>
            </tr>
          ))}
        />
      </Panel>
 
      <Modal open={modal} onClose={() => setModal(false)} title="Update Water Stock">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 12 }}>
          <Select label="Entry Type" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
            <option value="add">➕ Add Stock (Received)</option>
            <option value="use">➖ Used / Sold</option>
          </Select>
          <Input label="Quantity (Bottles) *" type="number" value={form.qty} onChange={e => setForm({ ...form, qty: e.target.value })} placeholder="0" min="1" />
          <div style={{ gridColumn: "1/-1" }}>
            <Input label="Note" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} placeholder="e.g. Supplier delivery, sold to customer…" />
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 18 }}>
          <Btn variant="outline" onClick={() => setModal(false)}>Cancel</Btn>
          <Btn onClick={submit}>Update Stock</Btn>
        </div>
      </Modal>
    </div>
  );
}
 
// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [customers, setCustomers] = useLocalStorage("bf_customers", []);
  const [bills, setBills]         = useLocalStorage("bf_bills", []);
  const [payments, setPayments]   = useLocalStorage("bf_payments", []);
  const [reminders, setReminders] = useLocalStorage("bf_reminders", []);
  const [stock, setStock]         = useLocalStorage("bf_stock", []);
  const [activeTab, setActiveTab] = useState("dashboard");
  const { toasts, show: toast }   = useToast();
 
  // Auto mark bills paid when payments cover them
  const addPayment = pmt => {
    const next = [...payments, pmt];
    setPayments(next);
    const cidPaid = next.filter(p => p.cid === pmt.cid).reduce((s, p) => s + p.amount, 0);
    const cidBilled = bills.filter(b => b.cid === pmt.cid).reduce((s, b) => s + b.total, 0);
    if (cidPaid >= cidBilled) {
      setBills(prev => prev.map(b => b.cid === pmt.cid && b.status === "Unpaid" ? { ...b, status: "Paid" } : b));
    }
  };
 
  const tabs = [
    { id: "dashboard", label: "📊 Dashboard" },
    { id: "customers", label: "👤 Customers" },
    { id: "billing",   label: "🧾 Billing" },
    { id: "payments",  label: "💰 Payments" },
    { id: "reminders", label: "🔔 Reminders" },
    { id: "stock",     label: "🫙 Water Stock" },
  ];
 
  const now = new Date();
  const dateStr = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][now.getDay()] +
    ", " + now.getDate() + " " + ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][now.getMonth()] +
    " " + now.getFullYear();
 
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0f0f13; color: #f1f0f5; font-family: 'DM Sans', sans-serif; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-thumb { background: #2e2e3a; border-radius: 4px; }
        @keyframes slideIn { from { transform: translateX(120px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @media print { header, nav, #no-print { display: none !important; } body { background: #fff; } }
      `}</style>
 
      <ToastContainer toasts={toasts} />
 
      {/* HEADER */}
      <header style={{
        background: "#18181f", borderBottom: "1px solid #2e2e3a",
        padding: "0 20px", display: "flex", alignItems: "center",
        justifyContent: "space-between", height: 60, position: "sticky", top: 0, zIndex: 100, gap: 12
      }}>
        <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 22, color: "#f97316", letterSpacing: "-.5px", whiteSpace: "nowrap" }}>
          Biz<span style={{ color: "#f1f0f5" }}>Flow</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
          <span style={{ fontSize: 13, color: "#888899", whiteSpace: "nowrap" }}>{dateStr}</span>
        </div>
      </header>
 
      {/* NAV */}
      <nav id="no-print" style={{
        display: "flex", gap: 4, padding: "10px 20px",
        background: "#18181f", borderBottom: "1px solid #2e2e3a", overflowX: "auto"
      }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
            background: activeTab === t.id ? "#f97316" : "transparent",
            border: activeTab === t.id ? "1px solid #f97316" : "1px solid transparent",
            color: activeTab === t.id ? "#fff" : "#888899",
            padding: "8px 14px", borderRadius: 8, fontFamily: "'DM Sans',sans-serif",
            fontSize: 13, fontWeight: 500, cursor: "pointer", whiteSpace: "nowrap", transition: "all .2s"
          }}
            onMouseEnter={e => { if (activeTab !== t.id) { e.currentTarget.style.background = "#22222c"; e.currentTarget.style.color = "#f1f0f5"; } }}
            onMouseLeave={e => { if (activeTab !== t.id) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#888899"; } }}
          >{t.label}</button>
        ))}
      </nav>
 
      {/* CONTENT */}
      <main style={{ padding: "20px", maxWidth: 1100, margin: "0 auto", animation: "fadeUp .25s ease" }}>
        {activeTab === "dashboard" && (
          <Dashboard customers={customers} bills={bills} payments={payments} reminders={reminders} stock={stock} onNav={setActiveTab} />
        )}
        {activeTab === "customers" && (
          <Customers
            customers={customers} bills={bills} payments={payments} toast={toast}
            onAdd={c => setCustomers(prev => [...prev, c])}
            onDelete={id => setCustomers(prev => prev.filter(c => c.id !== id))}
            onQuickBill={() => setActiveTab("billing")}
          />
        )}
        {activeTab === "billing" && (
          <Billing
            customers={customers} bills={bills} toast={toast}
            onAdd={b => setBills(prev => [...prev, b])}
            onDelete={id => setBills(prev => prev.filter(b => b.id !== id))}
            onMarkPaid={id => setBills(prev => prev.map(b => b.id === id ? { ...b, status: "Paid" } : b))}
          />
        )}
        {activeTab === "payments" && (
          <Payments customers={customers} bills={bills} payments={payments} onAdd={addPayment} toast={toast} />
        )}
        {activeTab === "reminders" && (
          <Reminders
            reminders={reminders} toast={toast}
            onAdd={r => setReminders(prev => [...prev, r])}
            onToggle={id => setReminders(prev => prev.map(r => r.id === id ? { ...r, done: !r.done } : r))}
            onDelete={id => setReminders(prev => prev.filter(r => r.id !== id))}
          />
        )}
        {activeTab === "stock" && (
          <Stock
            stock={stock} toast={toast}
            onAdd={e => setStock(prev => [...prev, e])}
            onDelete={id => setStock(prev => prev.filter(e => e.id !== id))}
          />
        )}
      </main>
    </>
  );
}