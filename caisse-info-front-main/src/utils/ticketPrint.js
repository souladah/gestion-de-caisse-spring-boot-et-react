const currencyFormatter = new Intl.NumberFormat('fr-MA', {
  style: 'currency',
  currency: 'MAD',
})

const dateFormatter = new Intl.DateTimeFormat('fr-MA', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

function money(value) {
  return currencyFormatter.format(Number(value || 0))
}

function dateTime(value) {
  return value ? dateFormatter.format(new Date(value)) : dateFormatter.format(new Date())
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

function getSaleLines(vente) {
  const venteLines = vente?.lignes || []
  if (venteLines.length > 0) {
    return venteLines.map(line => ({
      name: line.produit?.nom || 'Article',
      quantity: line.quantite || 0,
      unitPrice: line.prixUnitaire || 0,
      total: line.totalLigne ?? Number(line.prixUnitaire || 0) * Number(line.quantite || 0),
    }))
  }

  return (vente?.commande?.lignes || []).map(line => ({
    name: line.produit?.nom || 'Article',
    quantity: line.quantite || 0,
    unitPrice: line.prixUnitaire || 0,
    total: line.sousTotal ?? Number(line.prixUnitaire || 0) * Number(line.quantite || 0),
  }))
}

function buildTicketHtml(vente) {
  const commande = vente?.commande || {}
  const lines = getSaleLines(vente)
  const ticketNumber = vente?.idVente ? `T-${String(vente.idVente).padStart(6, '0')}` : commande.numero || 'Ticket'

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(ticketNumber)}</title>
  <style>
    @page { size: 80mm auto; margin: 6mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      color: #111827;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
      font-size: 12px;
      line-height: 1.35;
    }
    .ticket { width: 100%; max-width: 72mm; margin: 0 auto; }
    .center { text-align: center; }
    .muted { color: #4b5563; }
    .title { font-size: 17px; font-weight: 800; letter-spacing: 0; }
    .line { border-top: 1px dashed #9ca3af; margin: 10px 0; }
    .row { display: flex; justify-content: space-between; gap: 8px; }
    .row strong { font-weight: 800; }
    .item { margin-bottom: 7px; }
    .item-name { font-weight: 700; overflow-wrap: anywhere; }
    .totals { font-size: 13px; }
    .grand-total { font-size: 16px; font-weight: 900; }
    table { width: 100%; border-collapse: collapse; }
    td { padding: 1px 0; vertical-align: top; }
    td:last-child { text-align: right; white-space: nowrap; }
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <main class="ticket">
    <section class="center">
      <div class="title">POS Caisse</div>
      <div class="muted">Ticket de caisse</div>
    </section>

    <div class="line"></div>

    <section>
      <div class="row"><span>Ticket</span><strong>${escapeHtml(ticketNumber)}</strong></div>
      <div class="row"><span>Commande</span><strong>${escapeHtml(commande.numero || '-')}</strong></div>
      <div class="row"><span>Date</span><strong>${escapeHtml(dateTime(vente?.dateHeure))}</strong></div>
      <div class="row"><span>Table</span><strong>${escapeHtml(commande.table?.numero || 'A emporter')}</strong></div>
      <div class="row"><span>Caissier</span><strong>${escapeHtml(vente?.caissier?.nom || '-')}</strong></div>
    </section>

    <div class="line"></div>

    <section>
      ${lines.map(line => `
        <div class="item">
          <div class="item-name">${escapeHtml(line.name)}</div>
          <table>
            <tr>
              <td>${escapeHtml(line.quantity)} x ${escapeHtml(money(line.unitPrice))}</td>
              <td>${escapeHtml(money(line.total))}</td>
            </tr>
          </table>
        </div>
      `).join('')}
    </section>

    <div class="line"></div>

    <section class="totals">
      <div class="row grand-total"><span>Total</span><span>${escapeHtml(money(vente?.montantTotal))}</span></div>
      <div class="row"><span>Paiement</span><strong>${escapeHtml(vente?.modePaiement || '-')}</strong></div>
      <div class="row"><span>Recu</span><strong>${escapeHtml(money(vente?.montantDonne))}</strong></div>
      <div class="row"><span>Rendu</span><strong>${escapeHtml(money(vente?.montantRendu))}</strong></div>
    </section>

    <div class="line"></div>

    <section class="center muted">
      Merci pour votre visite
    </section>
  </main>
  <script>
    window.addEventListener('load', () => {
      window.focus();
      window.print();
    });
  </script>
</body>
</html>`
}

export function printTicket(vente) {
  const printWindow = window.open('', '_blank', 'width=420,height=720')
  if (!printWindow) return false

  printWindow.document.open()
  printWindow.document.write(buildTicketHtml(vente))
  printWindow.document.close()
  return true
}
