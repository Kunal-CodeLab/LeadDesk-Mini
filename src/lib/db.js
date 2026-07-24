const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_FILE = path.join(__dirname, '..', 'leaddesk_data.json');

// Initial seed data
const initialData = {
  admin: {
    id: "admin-1",
    email: "admin@digitalheroes.com",
    // Hashed password for "AdminPass123!"
    passwordHash: "$2a$10$vWd0N1xvhC/uXwW8PZ5W8.rWbVwP.f3pG1g5/jX8K2/88L6O8K.6K", 
    name: "Digital Heroes Admin"
  },
  leads: [
    {
      id: "lead-101",
      name: "Sophia Martinez",
      email: "sophia@luxedeco.com",
      budget: "$5,000 - $10,000",
      message: "Looking for a complete Shopify redesign with custom Liquid sections and speed optimization.",
      status: "New",
      created_at: new Date(Date.now() - 3600000 * 24 * 2).toISOString()
    },
    {
      id: "lead-102",
      name: "Marcus Vance",
      email: "marcus@vancethreads.co",
      budget: "$10,000+",
      message: "We need custom headless Shopify integration and ERP sync for our streetwear brand.",
      status: "Contacted",
      created_at: new Date(Date.now() - 3600000 * 24 * 5).toISOString()
    },
    {
      id: "lead-103",
      name: "Elena Rostova",
      email: "elena@glowskin.io",
      budget: "$2,500 - $5,000",
      message: "Need CRO audit and subscription bundle feature added to our existing store.",
      status: "Closed",
      created_at: new Date(Date.now() - 3600000 * 24 * 10).toISOString()
    }
  ]
};

// Initialize DB file if not exists
function initDb() {
  if (!fs.existsSync(DB_FILE)) {
    saveDb(initialData);
  }
}

function readDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      initDb();
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Database read error, reinitializing:', err);
    return initialData;
  }
}

function saveDb(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Database save error:', err);
  }
}

// Database helper API
const db = {
  getAdmin: () => {
    const data = readDb();
    return data.admin;
  },
  
  getLeads: ({ search = '', status = '' } = {}) => {
    const data = readDb();
    let leads = data.leads || [];

    if (status && status !== 'All') {
      leads = leads.filter(l => l.status.toLowerCase() === status.toLowerCase());
    }

    if (search) {
      const q = search.toLowerCase();
      leads = leads.filter(l => 
        l.name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.message.toLowerCase().includes(q) ||
        l.budget.toLowerCase().includes(q)
      );
    }

    // Sort newest first
    return leads.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  getLeadById: (id) => {
    const data = readDb();
    return (data.leads || []).find(l => l.id === id);
  },

  createLead: ({ name, email, budget, message }) => {
    const data = readDb();
    const newLead = {
      id: `lead-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      budget,
      message: message.trim(),
      status: "New",
      created_at: new Date().toISOString()
    };
    
    data.leads.unshift(newLead);
    saveDb(data);
    return newLead;
  },

  updateLeadStatus: (id, status) => {
    const data = readDb();
    const index = data.leads.findIndex(l => l.id === id);
    if (index === -1) return null;

    data.leads[index].status = status;
    data.leads[index].updated_at = new Date().toISOString();
    saveDb(data);
    return data.leads[index];
  }
};

// Auto initialize DB
initDb();

module.exports = db;
