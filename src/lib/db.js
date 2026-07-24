const fs = require('fs');
const path = require('path');

// Safe file path for Vercel serverless (/tmp) and local environments
const DB_FILE = process.env.VERCEL
  ? path.join('/tmp', 'leaddesk_data.json')
  : path.join(__dirname, '..', '..', 'leaddesk_data.json');

// Initial seed data
const initialData = {
  admin: {
    id: "admin-1",
    email: "admin@digitalheroes.com",
    password: "AdminPass123!",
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

// In-memory fallback if file system is read-only
let memoryDb = JSON.parse(JSON.stringify(initialData));

function initDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      saveDb(memoryDb);
    }
  } catch (err) {
    console.error('Init DB warning:', err.message);
  }
}

function readDb() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      memoryDb = parsed;
      return parsed;
    }
  } catch (err) {
    console.error('Database read error, using memory fallback:', err.message);
  }
  return memoryDb;
}

function saveDb(data) {
  memoryDb = data;
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Database save warning (using memory state):', err.message);
  }
}

const db = {
  getAdmin: () => {
    const data = readDb();
    return data.admin || initialData.admin;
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
    
    if (!data.leads) data.leads = [];
    data.leads.unshift(newLead);
    saveDb(data);
    return newLead;
  },

  updateLeadStatus: (id, status) => {
    const data = readDb();
    const index = (data.leads || []).findIndex(l => l.id === id);
    if (index === -1) return null;

    data.leads[index].status = status;
    data.leads[index].updated_at = new Date().toISOString();
    saveDb(data);
    return data.leads[index];
  }
};

initDb();

module.exports = db;
