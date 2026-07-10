const MUST_DATA = {
  branches: [
    { id: 'downtown', name: 'Downtown Flagship', location: '123 Main St', manager: 'Mike Chen', type: 'company' },
    { id: 'mall', name: 'Westfield Mall', location: 'Level 2, Food Court', manager: 'Lisa Park', type: 'company' },
    { id: 'airport', name: 'International Airport', location: 'Terminal 3, Gate B', manager: 'Sarah Okonkwo', type: 'franchise' },
  ],

  users: {
    owner: {
      name: 'Jamal',
      role: 'Owner & Head of Ops',
      avatar: 'J',
      branchAccess: ['all'],
      permissions: ['dashboard', 'pnl', 'purchases', 'inventory', 'recipes', 'menu', 'franchise'],
    },
    franchise: {
      name: 'Sarah Okonkwo',
      role: 'Franchise Owner',
      avatar: 'S',
      branchAccess: ['airport'],
      permissions: ['dashboard', 'pnl', 'inventory', 'menu'],
    },
  },

  pnl: {
    downtown: { revenue: 84200, cogs: 29470, labor: 21050, overhead: 12630, margin: 28.4 },
    mall: { revenue: 61800, cogs: 22866, labor: 15450, overhead: 9888, margin: 22.1 },
    airport: { revenue: 95400, cogs: 36252, labor: 23850, overhead: 14310, margin: 21.8 },
  },

  monthlyTrend: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    revenue: [198000, 215000, 228000, 221000, 241400, 241400],
    costs: [142000, 153000, 161000, 158000, 172800, 172800],
  },

  suppliers: [
    { id: 'sup1', name: 'Fresh Farms Co.', category: 'Produce', contact: 'orders@freshfarms.com', rating: 4.8, activeOrders: 2 },
    { id: 'sup2', name: 'Prime Meats Ltd.', category: 'Protein', contact: 'sales@primemeats.com', rating: 4.6, activeOrders: 1 },
    { id: 'sup3', name: 'Global Dry Goods', category: 'Pantry', contact: 'supply@globaldry.com', rating: 4.5, activeOrders: 3 },
    { id: 'sup4', name: 'Coastal Seafood', category: 'Seafood', contact: 'wholesale@coastalsea.com', rating: 4.9, activeOrders: 0 },
  ],

  purchaseOrders: [
    { id: 'PO-1042', supplier: 'Fresh Farms Co.', branch: 'downtown', items: 'Tomatoes, Lettuce, Herbs', total: 1240, status: 'pending', date: '2026-06-18', requester: 'Mike Chen' },
    { id: 'PO-1041', supplier: 'Prime Meats Ltd.', branch: 'mall', items: 'Beef patties, Chicken breast', total: 3890, status: 'approved', date: '2026-06-17', requester: 'Lisa Park' },
    { id: 'PO-1040', supplier: 'Global Dry Goods', branch: 'airport', items: 'Buns, Spices, Oil', total: 2150, status: 'delivered', date: '2026-06-15', requester: 'Sarah Okonkwo' },
    { id: 'PO-1039', supplier: 'Coastal Seafood', branch: 'downtown', items: 'Salmon fillets, Shrimp', total: 4520, status: 'pending', date: '2026-06-16', requester: 'Mike Chen' },
  ],

  inventory: [
    { id: 'inv1', name: 'Beef Patty (150g)', unit: 'pcs', reorderAt: 200, branches: { downtown: 340, mall: 85, airport: 210 } },
    { id: 'inv2', name: 'Brioche Bun', unit: 'pcs', reorderAt: 300, branches: { downtown: 520, mall: 180, airport: 95 } },
    { id: 'inv3', name: 'Romaine Lettuce', unit: 'heads', reorderAt: 50, branches: { downtown: 72, mall: 28, airport: 15 } },
    { id: 'inv4', name: 'Tomatoes', unit: 'kg', reorderAt: 40, branches: { downtown: 55, mall: 22, airport: 18 } },
    { id: 'inv5', name: 'Cheddar Cheese', unit: 'kg', reorderAt: 15, branches: { downtown: 24, mall: 8, airport: 6 } },
    { id: 'inv6', name: 'Cooking Oil', unit: 'L', reorderAt: 20, branches: { downtown: 45, mall: 30, airport: 12 } },
    { id: 'inv7', name: 'Salmon Fillet', unit: 'kg', reorderAt: 10, branches: { downtown: 14, mall: 0, airport: 8 } },
  ],

  transfers: [
    { id: 'TR-88', from: 'downtown', to: 'mall', item: 'Beef Patty (150g)', qty: 100, status: 'in-transit', date: '2026-06-19' },
    { id: 'TR-87', from: 'downtown', to: 'airport', item: 'Brioche Bun', qty: 150, status: 'completed', date: '2026-06-17' },
  ],

  ingredients: [
    { id: 'ing1', name: 'Beef Patty (150g)', unitCost: 2.40, unit: 'pcs' },
    { id: 'ing2', name: 'Brioche Bun', unitCost: 0.65, unit: 'pcs' },
    { id: 'ing3', name: 'Romaine Lettuce', unitCost: 1.20, unit: 'heads' },
    { id: 'ing4', name: 'Tomatoes', unitCost: 3.50, unit: 'kg' },
    { id: 'ing5', name: 'Cheddar Cheese', unitCost: 12.00, unit: 'kg' },
    { id: 'ing6', name: 'Special Sauce', unitCost: 0.35, unit: 'portion' },
    { id: 'ing7', name: 'Salmon Fillet', unitCost: 18.50, unit: 'kg' },
    { id: 'ing8', name: 'Avocado', unitCost: 1.80, unit: 'pcs' },
  ],

  recipes: [
    {
      id: 'rec1',
      name: 'Classic Smash Burger',
      category: 'Burgers',
      servings: 1,
      menuPrice: 14.99,
      ingredients: [
        { id: 'ing1', qty: 1 },
        { id: 'ing2', qty: 1 },
        { id: 'ing3', qty: 0.25 },
        { id: 'ing4', qty: 0.05 },
        { id: 'ing5', qty: 0.03 },
        { id: 'ing6', qty: 1 },
      ],
    },
    {
      id: 'rec2',
      name: 'Grilled Salmon Bowl',
      category: 'Bowls',
      servings: 1,
      menuPrice: 18.99,
      ingredients: [
        { id: 'ing7', qty: 0.18 },
        { id: 'ing3', qty: 0.5 },
        { id: 'ing4', qty: 0.08 },
        { id: 'ing8', qty: 0.5 },
      ],
    },
    {
      id: 'rec3',
      name: 'Double Stack Deluxe',
      category: 'Burgers',
      servings: 1,
      menuPrice: 19.99,
      ingredients: [
        { id: 'ing1', qty: 2 },
        { id: 'ing2', qty: 1 },
        { id: 'ing3', qty: 0.25 },
        { id: 'ing4', qty: 0.05 },
        { id: 'ing5', qty: 0.05 },
        { id: 'ing6', qty: 1.5 },
      ],
    },
  ],

  menuItems: [
    { id: 'm1', recipeId: 'rec1', name: 'Classic Smash Burger', category: 'Burgers', basePrice: 14.99, available: { downtown: true, mall: true, airport: true } },
    { id: 'm2', recipeId: 'rec2', name: 'Grilled Salmon Bowl', category: 'Bowls', basePrice: 18.99, available: { downtown: true, mall: true, airport: false } },
    { id: 'm3', recipeId: 'rec3', name: 'Double Stack Deluxe', category: 'Burgers', basePrice: 19.99, available: { downtown: true, mall: true, airport: true }, customPrice: { airport: 21.99 } },
    { id: 'm4', recipeId: null, name: 'Truffle Fries', category: 'Sides', basePrice: 7.99, available: { downtown: true, mall: false, airport: true } },
    { id: 'm5', recipeId: null, name: 'House Lemonade', category: 'Drinks', basePrice: 4.50, available: { downtown: true, mall: true, airport: true } },
  ],

  franchiseRoles: [
    {
      role: 'Owner / Head of Ops',
      type: 'owner',
      description: 'Full visibility and control across all company-owned and franchise locations.',
      permissions: ['All branches P&L', 'Approve purchase orders', 'Manage suppliers', 'Edit master recipes & menu', 'Onboard franchises', 'System configuration'],
    },
    {
      role: 'Branch Manager',
      type: 'manager',
      description: 'Operational control for a single company-owned branch.',
      permissions: ['Branch P&L (read)', 'Create purchase requests', 'Manage local inventory', 'Execute menu (no edit)', 'Staff scheduling'],
    },
    {
      role: 'Franchise Owner',
      type: 'franchise',
      description: 'Limited access scoped to their franchise location only.',
      permissions: ['Own branch P&L', 'Local inventory view', 'Customize menu pricing', 'Request transfers', 'No supplier or recipe edit'],
    },
  ],
};

function getIngredient(id) {
  return MUST_DATA.ingredients.find(i => i.id === id);
}

function calcRecipeCost(recipe) {
  return recipe.ingredients.reduce((sum, ri) => {
    const ing = getIngredient(ri.id);
    return sum + (ing ? ing.unitCost * ri.qty : 0);
  }, 0);
}

function getConsolidatedPnl() {
  const branches = Object.values(MUST_DATA.pnl);
  const revenue = branches.reduce((s, b) => s + b.revenue, 0);
  const cogs = branches.reduce((s, b) => s + b.cogs, 0);
  const labor = branches.reduce((s, b) => s + b.labor, 0);
  const overhead = branches.reduce((s, b) => s + b.overhead, 0);
  const profit = revenue - cogs - labor - overhead;
  const margin = (profit / revenue) * 100;
  return { revenue, cogs, labor, overhead, profit, margin };
}

function getBranchName(id) {
  const b = MUST_DATA.branches.find(x => x.id === id);
  return b ? b.name : id;
}

function formatCurrency(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
}

function formatCurrencyPrecise(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

function isLowStock(item, branchId) {
  const qty = item.branches[branchId];
  return qty <= item.reorderAt;
}

function getLowStockAlerts(branchFilter) {
  const alerts = [];
  MUST_DATA.branches.forEach(branch => {
    if (branchFilter !== 'all' && branch.id !== branchFilter) return;
    MUST_DATA.inventory.forEach(item => {
      if (isLowStock(item, branch.id)) {
        alerts.push({
          branch: branch.name,
          branchId: branch.id,
          item: item.name,
          qty: item.branches[branch.id],
          reorderAt: item.reorderAt,
        });
      }
    });
  });
  return alerts;
}
