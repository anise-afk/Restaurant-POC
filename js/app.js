/* MUST Restaurant Operations POC — App Logic */

const App = {
  currentRole: null,
  currentView: 'dashboard',
  selectedBranch: 'all',
  charts: {},
  menuOverrides: JSON.parse(JSON.stringify(MUST_DATA.menuItems.map(m => ({
    id: m.id,
    available: { ...m.available },
    customPrice: m.customPrice ? { ...m.customPrice } : {},
  })))),

  navItems: [
    { id: 'dashboard', icon: '📊', label: 'Dashboard', permission: 'dashboard' },
    { id: 'pnl', icon: '💰', label: 'P&L Reporting', permission: 'pnl' },
    { id: 'purchases', icon: '📦', label: 'Purchases', permission: 'purchases' },
    { id: 'inventory', icon: '📋', label: 'Inventory', permission: 'inventory' },
    { id: 'recipes', icon: '🍳', label: 'Recipes', permission: 'recipes' },
    { id: 'menu', icon: '🍽️', label: 'Menu', permission: 'menu' },
    { id: 'franchise', icon: '🏢', label: 'Franchise Ready', permission: 'franchise' },
  ],

  init() {
    document.querySelectorAll('.role-card').forEach(btn => {
      btn.addEventListener('click', () => this.login(btn.dataset.role));
    });
    document.getElementById('logout-btn').addEventListener('click', () => this.logout());
    document.getElementById('branch-select').addEventListener('change', e => {
      this.selectedBranch = e.target.value;
      this.render();
    });
    document.getElementById('modal-close').addEventListener('click', () => this.closeModal());
    document.getElementById('modal-overlay').addEventListener('click', e => {
      if (e.target.id === 'modal-overlay') this.closeModal();
    });
  },

  login(role) {
    this.currentRole = role;
    const user = MUST_DATA.users[role];
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
    document.getElementById('user-name').textContent = user.name;
    document.getElementById('user-role').textContent = user.role;
    document.getElementById('user-avatar').textContent = user.avatar;
    document.getElementById('sidebar-role-label').textContent = role === 'owner' ? 'HQ Operations' : 'Franchise Portal';

    if (role === 'franchise') {
      this.selectedBranch = 'airport';
      document.getElementById('branch-select-wrap').classList.add('hidden');
    } else {
      this.selectedBranch = 'all';
      document.getElementById('branch-select-wrap').classList.remove('hidden');
    }

    this.renderNav();
    this.navigate('dashboard');
  },

  logout() {
    this.destroyCharts();
    this.currentRole = null;
    document.getElementById('app').classList.add('hidden');
    document.getElementById('login-screen').classList.remove('hidden');
  },

  getUser() {
    return MUST_DATA.users[this.currentRole];
  },

  getAccessibleBranches() {
    const user = this.getUser();
    if (user.branchAccess.includes('all')) return MUST_DATA.branches;
    return MUST_DATA.branches.filter(b => user.branchAccess.includes(b.id));
  },

  can(permission) {
    return this.getUser().permissions.includes(permission);
  },

  renderNav() {
    const nav = document.getElementById('sidebar-nav');
    nav.innerHTML = this.navItems
      .filter(item => this.can(item.permission))
      .map(item => `
        <button class="nav-item ${this.currentView === item.id ? 'active' : ''}" data-view="${item.id}">
          <span class="icon">${item.icon}</span>
          ${item.label}
        </button>
      `).join('');

    nav.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => this.navigate(btn.dataset.view));
    });
  },

  navigate(view) {
    this.currentView = view;
    this.renderNav();
    this.render();
  },

  render() {
    this.populateBranchSelect();
    const titles = {
      dashboard: ['Dashboard', this.selectedBranch === 'all' ? 'Performance across all branches' : getBranchName(this.selectedBranch)],
      pnl: ['P&L Reporting', 'Revenue, costs, and margins in real time'],
      purchases: ['Purchase Management', 'Suppliers, orders, and approval workflow'],
      inventory: ['Inventory Management', 'Live stock, alerts, and branch transfers'],
      recipes: ['Recipe Management', 'Standardized recipes with live ingredient costs'],
      menu: ['Menu Management', 'Central menu with branch-level customization'],
      franchise: ['Franchise-Ready Architecture', 'Role-based access designed to scale'],
    };
    const [title, subtitle] = titles[this.currentView];
    document.getElementById('page-title').textContent = title;
    document.getElementById('page-subtitle').textContent = subtitle;

    const content = document.getElementById('content');
    this.destroyCharts();

    const renderers = {
      dashboard: () => this.renderDashboard(),
      pnl: () => this.renderPnl(),
      purchases: () => this.renderPurchases(),
      inventory: () => this.renderInventory(),
      recipes: () => this.renderRecipes(),
      menu: () => this.renderMenu(),
      franchise: () => this.renderFranchise(),
    };

    content.innerHTML = renderers[this.currentView]();
    this.bindViewEvents();
  },

  populateBranchSelect() {
    const select = document.getElementById('branch-select');
    const branches = this.getAccessibleBranches();
    const options = this.can('dashboard') && this.currentRole === 'owner'
      ? [{ id: 'all', name: 'All Branches' }, ...branches]
      : branches;

    select.innerHTML = options.map(b =>
      `<option value="${b.id}" ${this.selectedBranch === b.id ? 'selected' : ''}>${b.name}</option>`
    ).join('');
  },

  connectionBanner(text) {
    return `<div class="connection-banner"><span style="font-size:1.5rem">🔗</span><p>${text}</p></div>`;
  },

  renderDashboard() {
    const consolidated = getConsolidatedPnl();
    const branch = this.selectedBranch;
    const alerts = getLowStockAlerts(branch === 'all' ? 'all' : branch).slice(0, 4);
    const pendingPOs = MUST_DATA.purchaseOrders.filter(po =>
      po.status === 'pending' && (branch === 'all' || po.branch === branch)
    );

    let kpis;
    if (branch === 'all') {
      kpis = [
        { label: 'Total Revenue', value: formatCurrency(consolidated.revenue), change: '+8.2% vs last month', up: true },
        { label: 'Net Profit', value: formatCurrency(consolidated.profit), change: '+5.4% vs last month', up: true },
        { label: 'Avg. Margin', value: consolidated.margin.toFixed(1) + '%', change: '-0.3pp vs last month', up: false },
        { label: 'Active Branches', value: MUST_DATA.branches.length, change: '1 franchise · 2 company-owned', up: true },
      ];
    } else {
      const p = MUST_DATA.pnl[branch];
      const profit = p.revenue - p.cogs - p.labor - p.overhead;
      kpis = [
        { label: 'Branch Revenue', value: formatCurrency(p.revenue), change: '+6.1% vs last month', up: true },
        { label: 'Net Profit', value: formatCurrency(profit), change: '+3.8% vs last month', up: true },
        { label: 'Food Cost %', value: ((p.cogs / p.revenue) * 100).toFixed(1) + '%', change: 'Target: 32%', up: true },
        { label: 'Margin', value: p.margin + '%', change: 'Industry avg: 24%', up: p.margin > 24 },
      ];
    }

    const branchCards = MUST_DATA.branches
      .filter(b => branch === 'all' || b.id === branch)
      .filter(b => this.getAccessibleBranches().some(ab => ab.id === b.id))
      .map(b => {
        const p = MUST_DATA.pnl[b.id];
        const profit = p.revenue - p.cogs - p.labor - p.overhead;
        return `
          <div class="branch-card" data-branch="${b.id}">
            <h3>${b.name}</h3>
            <div class="location">${b.location} · ${b.type === 'franchise' ? 'Franchise' : 'Company-owned'}</div>
            <div class="branch-metrics">
              <div class="branch-metric"><span>Revenue</span><strong>${formatCurrency(p.revenue)}</strong></div>
              <div class="branch-metric"><span>Profit</span><strong>${formatCurrency(profit)}</strong></div>
              <div class="branch-metric"><span>Margin</span><strong>${p.margin}%</strong></div>
            </div>
          </div>`;
      }).join('');

    return `
      ${this.connectionBanner('<strong>Connected platform:</strong> Sales feed P&L · Purchases update inventory · Recipes drive menu costs · All modules share one data layer.')}

      <div class="grid-4">
        ${kpis.map(k => `
          <div class="kpi-card">
            <div class="kpi-label">${k.label}</div>
            <div class="kpi-value">${k.value}</div>
            <div class="kpi-change ${k.up ? 'up' : 'down'}">${k.change}</div>
          </div>
        `).join('')}
      </div>

      <div class="grid-2 section-gap">
        <div class="panel">
          <div class="panel-header"><h2>Revenue vs Costs (6 months)</h2></div>
          <div class="panel-body"><div class="chart-container"><canvas id="chart-trend"></canvas></div></div>
        </div>
        <div class="panel">
          <div class="panel-header"><h2>Alerts & Action Items</h2></div>
          <div class="panel-body">
            <div class="alert-list">
              ${alerts.length ? alerts.map(a => `
                <div class="alert-item warning">
                  <div>
                    <strong>Low stock: ${a.item}</strong>
                    ${a.qty} ${a.branch} (reorder at ${a.reorderAt})
                  </div>
                </div>
              `).join('') : '<div class="alert-item success"><div><strong>All stock levels healthy</strong>No reorder alerts for selected scope.</div></div>'}
              ${pendingPOs.length ? pendingPOs.map(po => `
                <div class="alert-item info">
                  <div>
                    <strong>PO awaiting approval: ${po.id}</strong>
                    ${getBranchName(po.branch)} · ${formatCurrency(po.total)}
                  </div>
                </div>
              `).join('') : ''}
            </div>
          </div>
        </div>
      </div>

      <div class="section-gap">
        <div class="panel-header" style="padding:0 0 1rem;border:none"><h2>Branch Performance</h2></div>
        <div class="grid-3">${branchCards}</div>
      </div>

      <div class="section-gap panel">
        <div class="panel-header"><h2>How modules connect</h2></div>
        <div class="flow-diagram">
          <div class="flow-node">Purchases</div><span class="flow-arrow">→</span>
          <div class="flow-node highlight">Inventory</div><span class="flow-arrow">→</span>
          <div class="flow-node highlight">Recipes</div><span class="flow-arrow">→</span>
          <div class="flow-node">Menu</div><span class="flow-arrow">→</span>
          <div class="flow-node highlight">P&L</div>
        </div>
      </div>
    `;
  },

  renderPnl() {
    const branch = this.selectedBranch;
    const branches = branch === 'all'
      ? MUST_DATA.branches.filter(b => this.getAccessibleBranches().some(ab => ab.id === b.id))
      : MUST_DATA.branches.filter(b => b.id === branch);

    const rows = branches.map(b => {
      const p = MUST_DATA.pnl[b.id];
      const totalCost = p.cogs + p.labor + p.overhead;
      const profit = p.revenue - totalCost;
      return { ...b, ...p, totalCost, profit };
    });

    const consolidated = branch === 'all' ? getConsolidatedPnl() : null;

    return `
      ${this.connectionBanner('<strong>P&L linked to operations:</strong> Food costs auto-calculated from recipe ingredient prices and inventory usage.')}

      <div class="grid-4 section-gap" style="margin-top:0">
        ${branch === 'all' ? `
          <div class="kpi-card"><div class="kpi-label">Consolidated Revenue</div><div class="kpi-value">${formatCurrency(consolidated.revenue)}</div></div>
          <div class="kpi-card"><div class="kpi-label">Total Costs</div><div class="kpi-value">${formatCurrency(consolidated.cogs + consolidated.labor + consolidated.overhead)}</div></div>
          <div class="kpi-card"><div class="kpi-label">Net Profit</div><div class="kpi-value">${formatCurrency(consolidated.profit)}</div></div>
          <div class="kpi-card"><div class="kpi-label">Net Margin</div><div class="kpi-value">${consolidated.margin.toFixed(1)}%</div></div>
        ` : (() => {
          const p = MUST_DATA.pnl[branch];
          const profit = p.revenue - p.cogs - p.labor - p.overhead;
          return `
            <div class="kpi-card"><div class="kpi-label">Revenue</div><div class="kpi-value">${formatCurrency(p.revenue)}</div></div>
            <div class="kpi-card"><div class="kpi-label">COGS</div><div class="kpi-value">${formatCurrency(p.cogs)}</div></div>
            <div class="kpi-card"><div class="kpi-label">Labor + Overhead</div><div class="kpi-value">${formatCurrency(p.labor + p.overhead)}</div></div>
            <div class="kpi-card"><div class="kpi-label">Net Profit</div><div class="kpi-value">${formatCurrency(profit)}</div></div>
          `;
        })()}
      </div>

      <div class="grid-2 section-gap">
        <div class="panel">
          <div class="panel-header"><h2>Cost Breakdown</h2></div>
          <div class="panel-body"><div class="chart-container"><canvas id="chart-costs"></canvas></div></div>
        </div>
        <div class="panel">
          <div class="panel-header"><h2>Margin by Branch</h2></div>
          <div class="panel-body"><div class="chart-container"><canvas id="chart-margin"></canvas></div></div>
        </div>
      </div>

      <div class="panel section-gap">
        <div class="panel-header"><h2>Branch P&L Detail</h2></div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Branch</th><th>Revenue</th><th>COGS</th><th>Labor</th><th>Overhead</th><th>Total Cost</th><th>Profit</th><th>Margin</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map(r => `
                <tr>
                  <td><strong>${r.name}</strong></td>
                  <td>${formatCurrency(r.revenue)}</td>
                  <td>${formatCurrency(r.cogs)}</td>
                  <td>${formatCurrency(r.labor)}</td>
                  <td>${formatCurrency(r.overhead)}</td>
                  <td>${formatCurrency(r.totalCost)}</td>
                  <td>${formatCurrency(r.profit)}</td>
                  <td><span class="badge ${r.margin >= 25 ? 'badge-green' : 'badge-amber'}">${r.margin}%</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderPurchases() {
    const branch = this.selectedBranch;
    const orders = MUST_DATA.purchaseOrders.filter(po =>
      branch === 'all' || po.branch === branch
    );

    return `
      ${this.connectionBanner('<strong>Purchases → Inventory:</strong> Approved orders automatically update stock levels at the receiving branch.')}

      <div class="grid-2" style="margin-bottom:1.5rem">
        <div class="panel">
          <div class="panel-header">
            <h2>Suppliers</h2>
            ${this.currentRole === 'owner' ? '<button class="btn btn-primary btn-sm" id="btn-add-supplier">+ Add Supplier</button>' : ''}
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Supplier</th><th>Category</th><th>Rating</th><th>Active POs</th></tr></thead>
              <tbody>
                ${MUST_DATA.suppliers.map(s => `
                  <tr>
                    <td><strong>${s.name}</strong><br><span style="font-size:0.75rem;color:var(--text-muted)">${s.contact}</span></td>
                    <td>${s.category}</td>
                    <td>⭐ ${s.rating}</td>
                    <td>${s.activeOrders}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
        <div class="panel">
          <div class="panel-header"><h2>Approval Workflow</h2></div>
          <div class="panel-body">
            <div class="po-status-track">
              <div class="po-step done">Requested</div>
              <div class="po-step active">Pending Approval</div>
              <div class="po-step">Approved</div>
              <div class="po-step">Delivered</div>
            </div>
            <p style="font-size:0.85rem;color:var(--text-muted);margin-top:1rem">
              Branch managers create POs. Jamal (Owner) approves orders over $2,000. Delivered POs sync to inventory automatically.
            </p>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <h2>Purchase Orders</h2>
          <button class="btn btn-primary btn-sm" id="btn-create-po">+ Create PO</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>PO #</th><th>Supplier</th><th>Branch</th><th>Items</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${orders.map(po => `
                <tr>
                  <td><strong>${po.id}</strong><br><span style="font-size:0.75rem;color:var(--text-muted)">${po.date}</span></td>
                  <td>${po.supplier}</td>
                  <td>${getBranchName(po.branch)}</td>
                  <td>${po.items}</td>
                  <td>${formatCurrency(po.total)}</td>
                  <td><span class="badge badge-${po.status === 'delivered' ? 'green' : po.status === 'approved' ? 'blue' : 'amber'}">${po.status}</span></td>
                  <td>
                    ${po.status === 'pending' && this.currentRole === 'owner'
                      ? `<button class="btn btn-success btn-sm btn-approve-po" data-id="${po.id}">Approve</button>`
                      : `<button class="btn btn-secondary btn-sm btn-view-po" data-id="${po.id}">View</button>`}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderInventory() {
    const branch = this.selectedBranch;
    const showAll = branch === 'all';
    const alerts = getLowStockAlerts(showAll ? 'all' : branch);

    const stockRows = MUST_DATA.inventory.map(item => {
      if (showAll) {
        const total = Object.values(item.branches).reduce((a, b) => a + b, 0);
        const lowBranches = MUST_DATA.branches.filter(b => isLowStock(item, b.id)).map(b => b.name);
        return { item, total, lowBranches };
      }
      return { item, qty: item.branches[branch], low: isLowStock(item, branch) };
    });

    return `
      ${this.connectionBanner('<strong>Inventory hub:</strong> Stock levels update from purchases, deplete from sales (via recipes), and move between branches via transfers.')}

      ${alerts.length ? `
        <div class="panel" style="margin-bottom:1.5rem">
          <div class="panel-header"><h2>⚠️ Low Stock Alerts (${alerts.length})</h2></div>
          <div class="panel-body">
            <div class="alert-list">
              ${alerts.map(a => `
                <div class="alert-item warning">
                  <div>
                    <strong>${a.item} — ${a.branch}</strong>
                    Only ${a.qty} remaining (reorder at ${a.reorderAt})
                    ${this.currentRole === 'owner' ? `<button class="btn btn-primary btn-sm btn-reorder" style="margin-left:0.5rem" data-item="${a.item}" data-branch="${a.branchId}">Create PO</button>` : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      ` : ''}

      <div class="grid-2">
        <div class="panel">
          <div class="panel-header">
            <h2>Live Stock Levels</h2>
            ${this.can('purchases') || this.currentRole === 'owner' ? '<button class="btn btn-secondary btn-sm" id="btn-transfer">⇄ Transfer Stock</button>' : ''}
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  ${showAll ? MUST_DATA.branches.map(b => `<th>${b.name.split(' ')[0]}</th>`).join('') + '<th>Total</th>' : '<th>Qty</th><th>Status</th>'}
                </tr>
              </thead>
              <tbody>
                ${showAll ? stockRows.map(({ item, total, lowBranches }) => `
                  <tr>
                    <td><strong>${item.name}</strong></td>
                    ${MUST_DATA.branches.map(b => {
                      const q = item.branches[b.id];
                      return `<td class="${isLowStock(item, b.id) ? 'badge-red' : ''}">${q}</td>`;
                    }).join('')}
                    <td><strong>${total}</strong></td>
                  </tr>
                `).join('') : stockRows.map(({ item, qty, low }) => `
                  <tr>
                    <td><strong>${item.name}</strong></td>
                    <td>${qty} ${item.unit}</td>
                    <td><span class="badge badge-${low ? 'red' : 'green'}">${low ? 'Low' : 'OK'}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="panel">
          <div class="panel-header"><h2>Recent Transfers</h2></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Transfer</th><th>Route</th><th>Item</th><th>Qty</th><th>Status</th></tr></thead>
              <tbody>
                ${MUST_DATA.transfers.map(t => `
                  <tr>
                    <td><strong>${t.id}</strong><br><span style="font-size:0.75rem;color:var(--text-muted)">${t.date}</span></td>
                    <td>${getBranchName(t.from).split(' ')[0]} → ${getBranchName(t.to).split(' ')[0]}</td>
                    <td>${t.item}</td>
                    <td>${t.qty}</td>
                    <td><span class="badge badge-${t.status === 'completed' ? 'green' : 'blue'}">${t.status}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  renderRecipes() {
    const recipeCards = MUST_DATA.recipes.map(recipe => {
      const cost = calcRecipeCost(recipe);
      const foodCostPct = (cost / recipe.menuPrice) * 100;
      const margin = recipe.menuPrice - cost;
      const ingredientLines = recipe.ingredients.map(ri => {
        const ing = getIngredient(ri.id);
        const lineCost = ing.unitCost * ri.qty;
        return `<div class="ingredient-line"><span>${ing.name} (${ri.qty} ${ing.unit})</span><span>${formatCurrencyPrecise(lineCost)}</span></div>`;
      }).join('');

      return `
        <div class="panel">
          <div class="panel-header">
            <h2>${recipe.name}</h2>
            <span class="badge badge-gray">${recipe.category}</span>
          </div>
          <div class="panel-body">
            <div class="grid-3" style="margin-bottom:1rem">
              <div><div class="kpi-label">Food Cost</div><div class="kpi-value" style="font-size:1.25rem">${formatCurrencyPrecise(cost)}</div></div>
              <div><div class="kpi-label">Menu Price</div><div class="kpi-value" style="font-size:1.25rem">${formatCurrencyPrecise(recipe.menuPrice)}</div></div>
              <div><div class="kpi-label">Food Cost %</div><div class="kpi-value" style="font-size:1.25rem;color:${foodCostPct <= 32 ? 'var(--green)' : 'var(--amber)'}">${foodCostPct.toFixed(1)}%</div></div>
            </div>
            <div class="recipe-cost-breakdown">
              <strong style="font-size:0.8rem">Ingredient breakdown (live prices):</strong>
              ${ingredientLines}
              <div class="ingredient-line" style="font-weight:600;color:var(--text);margin-top:0.25rem">
                <span>Gross margin per dish</span><span>${formatCurrencyPrecise(margin)}</span>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    return `
      ${this.connectionBanner('<strong>Recipes → Menu → P&L:</strong> Change an ingredient price here and food costs update across menu margins and branch P&L automatically.')}

      <div class="panel" style="margin-bottom:1.5rem">
        <div class="panel-header"><h2>Ingredient Price Library</h2></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Ingredient</th><th>Unit</th><th>Unit Cost</th><th>Used In</th></tr></thead>
            <tbody>
              ${MUST_DATA.ingredients.map(ing => {
                const usedIn = MUST_DATA.recipes.filter(r => r.ingredients.some(ri => ri.id === ing.id)).map(r => r.name);
                return `<tr><td><strong>${ing.name}</strong></td><td>${ing.unit}</td><td>${formatCurrencyPrecise(ing.unitCost)}</td><td>${usedIn.join(', ') || '—'}</td></tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:1rem">${recipeCards}</div>
    `;
  },

  renderMenu() {
    const branch = this.selectedBranch === 'all' ? 'downtown' : this.selectedBranch;
    const branchName = getBranchName(branch);
    const isFranchiseView = this.currentRole === 'franchise';

    const menuRows = MUST_DATA.menuItems.map(item => {
      const override = this.menuOverrides.find(o => o.id === item.id);
      const available = override.available[branch];
      const price = override.customPrice[branch] || item.basePrice;
      const recipe = item.recipeId ? MUST_DATA.recipes.find(r => r.id === item.recipeId) : null;
      const cost = recipe ? calcRecipeCost(recipe) : null;

      return `
        <div class="menu-item-row">
          <div class="menu-item-info">
            <h4>${item.name}</h4>
            <span>${item.category}${cost ? ` · Food cost: ${formatCurrencyPrecise(cost)} (${((cost / price) * 100).toFixed(0)}%)` : ''}</span>
          </div>
          <div style="display:flex;align-items:center;gap:1rem">
            <strong>${formatCurrencyPrecise(price)}</strong>
            ${isFranchiseView || this.currentRole === 'owner' ? `
              <button class="toggle ${available ? 'on' : ''}" data-menu-id="${item.id}" data-branch="${branch}" title="Toggle availability"></button>
            ` : `<span class="badge badge-${available ? 'green' : 'gray'}">${available ? 'Active' : 'Hidden'}</span>`}
          </div>
        </div>
      `;
    }).join('');

    return `
      ${this.connectionBanner('<strong>Central menu, local flexibility:</strong> Jamal pushes menu updates to all branches. Franchise owners can adjust pricing and toggle items for their location.')}

      ${!isFranchiseView ? `
        <div class="panel" style="margin-bottom:1rem">
          <div class="panel-body" style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap">
            <label style="font-size:0.85rem;font-weight:600">Preview branch:</label>
            <select id="menu-branch-preview">
              ${MUST_DATA.branches.map(b => `<option value="${b.id}" ${b.id === branch ? 'selected' : ''}>${b.name}</option>`).join('')}
            </select>
            <button class="btn btn-primary btn-sm" id="btn-push-menu">Push updates to all branches</button>
          </div>
        </div>
      ` : ''}

      <div class="grid-2">
        <div class="panel">
          <div class="panel-header"><h2>Menu — ${branchName}</h2></div>
          <div class="panel-body">${menuRows}</div>
        </div>
        <div class="panel">
          <div class="panel-header"><h2>Branch Customization</h2></div>
          <div class="panel-body">
            <div class="alert-list">
              <div class="alert-item info">
                <div><strong>Airport: Double Stack Deluxe</strong>Custom price $21.99 (base $19.99) — premium location pricing</div>
              </div>
              <div class="alert-item info">
                <div><strong>Airport: Grilled Salmon Bowl</strong>Hidden — limited kitchen equipment at terminal location</div>
              </div>
              <div class="alert-item info">
                <div><strong>Mall: Truffle Fries</strong>Hidden — not offered in food court format</div>
              </div>
            </div>
            <p style="font-size:0.85rem;color:var(--text-muted);margin-top:1rem">
              Toggle items above to simulate branch-level menu changes. Changes sync instantly to POS and update projected margins in P&L.
            </p>
          </div>
        </div>
      </div>
    `;
  },

  renderFranchise() {
    return `
      ${this.connectionBanner('<strong>Franchise-ready from day one:</strong> New locations plug into the same platform with scoped access — no rebuild required.')}

      <div class="arch-grid section-gap" style="margin-top:0">
        ${MUST_DATA.franchiseRoles.map(r => `
          <div class="arch-card ${r.type}">
            <h3>${r.role}</h3>
            <p>${r.description}</p>
            <ul class="permission-list">${r.permissions.map(p => `<li>${p}</li>`).join('')}</ul>
          </div>
        `).join('')}
      </div>

      <div class="grid-2 section-gap">
        <div class="panel">
          <div class="panel-header"><h2>Current Locations</h2></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Branch</th><th>Type</th><th>Manager</th><th>Status</th></tr></thead>
              <tbody>
                ${MUST_DATA.branches.map(b => `
                  <tr>
                    <td><strong>${b.name}</strong><br><span style="font-size:0.75rem;color:var(--text-muted)">${b.location}</span></td>
                    <td><span class="badge badge-${b.type === 'franchise' ? 'green' : 'blue'}">${b.type === 'franchise' ? 'Franchise' : 'Company-owned'}</span></td>
                    <td>${b.manager}</td>
                    <td><span class="badge badge-green">Active</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
        <div class="panel">
          <div class="panel-header">
            <h2>Onboard New Franchise</h2>
            <button class="btn btn-primary btn-sm" id="btn-onboard">+ Add Location</button>
          </div>
          <div class="panel-body">
            <div class="flow-diagram" style="flex-direction:column;gap:0.75rem">
              <div class="flow-node">1. Create franchise account</div>
              <div class="flow-arrow">↓</div>
              <div class="flow-node">2. Assign branch & role permissions</div>
              <div class="flow-arrow">↓</div>
              <div class="flow-node highlight">3. Clone master menu & recipes</div>
              <div class="flow-arrow">↓</div>
              <div class="flow-node">4. Initialize inventory & suppliers</div>
              <div class="flow-arrow">↓</div>
              <div class="flow-node highlight">5. Go live — scoped dashboard</div>
            </div>
          </div>
        </div>
      </div>

      <div class="panel section-gap">
        <div class="panel-header"><h2>Multi-Tenant Architecture (Conceptual)</h2></div>
        <div class="panel-body">
          <div class="flow-diagram">
            <div class="flow-node highlight">MUST Core Platform</div>
            <span class="flow-arrow">→</span>
            <div class="flow-node">Shared Recipes & Menu</div>
            <span class="flow-arrow">→</span>
            <div class="flow-node">Branch Data Isolation</div>
            <span class="flow-arrow">→</span>
            <div class="flow-node highlight">Role-Based Views</div>
          </div>
          <p style="font-size:0.85rem;color:var(--text-muted);margin-top:1rem;text-align:center">
            Each franchise sees only their data. Jamal sees everything. One codebase, infinite locations.
          </p>
        </div>
      </div>
    `;
  },

  bindViewEvents() {
    document.querySelectorAll('.branch-card').forEach(card => {
      card.addEventListener('click', () => {
        this.selectedBranch = card.dataset.branch;
        document.getElementById('branch-select').value = card.dataset.branch;
        this.render();
      });
    });

    if (this.currentView === 'dashboard') this.initTrendChart();
    if (this.currentView === 'pnl') this.initPnlCharts();

    document.getElementById('btn-create-po')?.addEventListener('click', () => this.showCreatePOModal());
    document.getElementById('btn-add-supplier')?.addEventListener('click', () => this.showToast('Supplier added to directory (demo)'));
    document.getElementById('btn-transfer')?.addEventListener('click', () => this.showTransferModal());
    document.getElementById('btn-onboard')?.addEventListener('click', () => this.showOnboardModal());
    document.getElementById('btn-push-menu')?.addEventListener('click', () => this.showToast('Menu updates pushed to all 3 branches'));
    document.getElementById('menu-branch-preview')?.addEventListener('change', e => {
      this.selectedBranch = e.target.value;
      this.render();
    });

    document.querySelectorAll('.btn-approve-po').forEach(btn => {
      btn.addEventListener('click', () => {
        const po = MUST_DATA.purchaseOrders.find(p => p.id === btn.dataset.id);
        if (po) { po.status = 'approved'; this.showToast(`${po.id} approved — inventory will update on delivery`); this.render(); }
      });
    });

    document.querySelectorAll('.btn-view-po').forEach(btn => {
      btn.addEventListener('click', () => {
        const po = MUST_DATA.purchaseOrders.find(p => p.id === btn.dataset.id);
        if (po) this.showPODetailModal(po);
      });
    });

    document.querySelectorAll('.btn-reorder').forEach(btn => {
      btn.addEventListener('click', () => {
        this.showToast(`Purchase order draft created for ${btn.dataset.item} at ${getBranchName(btn.dataset.branch)}`);
      });
    });

    document.querySelectorAll('.toggle').forEach(toggle => {
      toggle.addEventListener('click', () => {
        const override = this.menuOverrides.find(o => o.id === toggle.dataset.menuId);
        const branch = toggle.dataset.branch;
        if (override) {
          override.available[branch] = !override.available[branch];
          toggle.classList.toggle('on');
          this.showToast(`Menu item ${override.available[branch] ? 'enabled' : 'hidden'} for ${getBranchName(branch)}`);
        }
      });
    });
  },

  initTrendChart() {
    const ctx = document.getElementById('chart-trend');
    if (!ctx) return;
    this.charts.trend = new Chart(ctx, {
      type: 'line',
      data: {
        labels: MUST_DATA.monthlyTrend.labels,
        datasets: [
          { label: 'Revenue', data: MUST_DATA.monthlyTrend.revenue, borderColor: '#c45c26', backgroundColor: 'rgba(196,92,38,0.1)', fill: true, tension: 0.3 },
          { label: 'Costs', data: MUST_DATA.monthlyTrend.costs, borderColor: '#6b635a', backgroundColor: 'rgba(107,99,90,0.1)', fill: true, tension: 0.3 },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom' } },
        scales: {
          y: { ticks: { callback: v => '$' + (v / 1000) + 'k' } },
        },
      },
    });
  },

  initPnlCharts() {
    const branch = this.selectedBranch;
    const branches = branch === 'all'
      ? MUST_DATA.branches
      : MUST_DATA.branches.filter(b => b.id === branch);

    const costCtx = document.getElementById('chart-costs');
    if (costCtx) {
      if (branch === 'all') {
        const c = getConsolidatedPnl();
        this.charts.costs = new Chart(costCtx, {
          type: 'doughnut',
          data: {
            labels: ['COGS', 'Labor', 'Overhead'],
            datasets: [{ data: [c.cogs, c.labor, c.overhead], backgroundColor: ['#c45c26', '#1d4ed8', '#6b635a'] }],
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } },
        });
      } else {
        const p = MUST_DATA.pnl[branch];
        this.charts.costs = new Chart(costCtx, {
          type: 'doughnut',
          data: {
            labels: ['COGS', 'Labor', 'Overhead'],
            datasets: [{ data: [p.cogs, p.labor, p.overhead], backgroundColor: ['#c45c26', '#1d4ed8', '#6b635a'] }],
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } },
        });
      }
    }

    const marginCtx = document.getElementById('chart-margin');
    if (marginCtx) {
      this.charts.margin = new Chart(marginCtx, {
        type: 'bar',
        data: {
          labels: branches.map(b => b.name.split(' ')[0]),
          datasets: [{
            label: 'Margin %',
            data: branches.map(b => MUST_DATA.pnl[b.id].margin),
            backgroundColor: branches.map(b => MUST_DATA.pnl[b.id].margin >= 25 ? '#2d6a4f' : '#b45309'),
            borderRadius: 6,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true, max: 35, ticks: { callback: v => v + '%' } } },
        },
      });
    }
  },

  destroyCharts() {
    Object.values(this.charts).forEach(c => c.destroy());
    this.charts = {};
  },

  showModal(title, body, footer) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = body;
    document.getElementById('modal-footer').innerHTML = footer || '';
    document.getElementById('modal-overlay').classList.remove('hidden');
  },

  closeModal() {
    document.getElementById('modal-overlay').classList.add('hidden');
  },

  showCreatePOModal() {
    this.showModal('Create Purchase Order', `
      <div class="form-group"><label>Supplier</label><select id="po-supplier">${MUST_DATA.suppliers.map(s => `<option>${s.name}</option>`).join('')}</select></div>
      <div class="form-row">
        <div class="form-group"><label>Branch</label><select id="po-branch">${this.getAccessibleBranches().map(b => `<option value="${b.id}">${b.name}</option>`).join('')}</select></div>
        <div class="form-group"><label>Estimated Total ($)</label><input type="number" id="po-total" value="1500"></div>
      </div>
      <div class="form-group"><label>Items</label><textarea id="po-items" rows="3" placeholder="List items to order...">Beef patties, Buns, Cheese</textarea></div>
    `, `
      <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
      <button class="btn btn-primary" id="po-submit">Submit for Approval</button>
    `);
    document.getElementById('po-submit').addEventListener('click', () => {
      const total = parseInt(document.getElementById('po-total').value) || 0;
      MUST_DATA.purchaseOrders.unshift({
        id: 'PO-' + (1043 + MUST_DATA.purchaseOrders.length),
        supplier: document.getElementById('po-supplier').value,
        branch: document.getElementById('po-branch').value,
        items: document.getElementById('po-items').value,
        total,
        status: 'pending',
        date: '2026-06-20',
        requester: this.getUser().name,
      });
      this.closeModal();
      this.showToast('Purchase order submitted for approval');
      this.render();
    });
  },

  showPODetailModal(po) {
    this.showModal(`Purchase Order ${po.id}`, `
      <p><strong>Supplier:</strong> ${po.supplier}</p>
      <p><strong>Branch:</strong> ${getBranchName(po.branch)}</p>
      <p><strong>Items:</strong> ${po.items}</p>
      <p><strong>Total:</strong> ${formatCurrency(po.total)}</p>
      <p><strong>Requested by:</strong> ${po.requester}</p>
      <div class="po-status-track" style="margin-top:1.5rem">
        <div class="po-step done">Requested</div>
        <div class="po-step ${po.status === 'pending' ? 'active' : 'done'}">Pending</div>
        <div class="po-step ${po.status === 'approved' || po.status === 'delivered' ? 'done' : ''}">Approved</div>
        <div class="po-step ${po.status === 'delivered' ? 'done' : ''}">Delivered</div>
      </div>
    `, `<button class="btn btn-secondary" onclick="App.closeModal()">Close</button>`);
  },

  showTransferModal() {
    this.showModal('Transfer Inventory', `
      <div class="form-group"><label>From Branch</label><select id="tr-from">${MUST_DATA.branches.map(b => `<option value="${b.id}">${b.name}</option>`).join('')}</select></div>
      <div class="form-group"><label>To Branch</label><select id="tr-to">${MUST_DATA.branches.map(b => `<option value="${b.id}">${b.name}</option>`).join('')}</select></div>
      <div class="form-group"><label>Item</label><select id="tr-item">${MUST_DATA.inventory.map(i => `<option>${i.name}</option>`).join('')}</select></div>
      <div class="form-group"><label>Quantity</label><input type="number" id="tr-qty" value="50"></div>
    `, `
      <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
      <button class="btn btn-primary" id="tr-submit">Initiate Transfer</button>
    `);
    document.getElementById('tr-submit').addEventListener('click', () => {
      MUST_DATA.transfers.unshift({
        id: 'TR-' + (89 + MUST_DATA.transfers.length),
        from: document.getElementById('tr-from').value,
        to: document.getElementById('tr-to').value,
        item: document.getElementById('tr-item').value,
        qty: parseInt(document.getElementById('tr-qty').value) || 0,
        status: 'in-transit',
        date: '2026-06-20',
      });
      this.closeModal();
      this.showToast('Inventory transfer initiated');
      this.render();
    });
  },

  showOnboardModal() {
    this.showModal('Onboard New Franchise Location', `
      <div class="form-group"><label>Location Name</label><input type="text" id="fr-name" placeholder="e.g. Riverside Plaza"></div>
      <div class="form-group"><label>Address</label><input type="text" id="fr-address" placeholder="Full address"></div>
      <div class="form-group"><label>Franchise Owner</label><input type="text" id="fr-owner" placeholder="Owner name"></div>
      <div class="form-group"><label>Clone From</label><select><option>Downtown Flagship (recommended)</option><option>Westfield Mall</option></select></div>
      <p style="font-size:0.8rem;color:var(--text-muted);margin-top:0.5rem">This will create a scoped account, clone the master menu & recipes, and initialize empty inventory.</p>
    `, `
      <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
      <button class="btn btn-primary" id="fr-submit">Create Franchise</button>
    `);
    document.getElementById('fr-submit').addEventListener('click', () => {
      this.closeModal();
      this.showToast('Franchise location created — Riverside Plaza is ready for setup (demo)');
    });
  },

  showToast(message) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  },
};

document.addEventListener('DOMContentLoaded', () => App.init());
