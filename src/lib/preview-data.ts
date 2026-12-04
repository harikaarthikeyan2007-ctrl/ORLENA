import type {
  Account,
  EducationModule,
  MonthlyBudget,
  SavingsGoal,
  Transaction,
} from "@/types/finance";

export const PREVIEW_ACCOUNTS: Account[] = [
  {
    id: "acc-hdfc",
    name: "Primary Savings",
    institution: "HDFC Bank",
    type: "bank",
    balancePaise: 24500000, // ₹2,45,000.00
    lastFourDigits: "4821",
  },
  {
    id: "acc-upi",
    name: "Everyday UPI Wallet",
    institution: "UPI Lite",
    type: "upi_wallet",
    balancePaise: 325000, // ₹3,250.00
  },
  {
    id: "acc-mf",
    name: "Nifty 50 Index SIP",
    institution: "Direct Mutual Fund",
    type: "investment",
    balancePaise: 18500000, // ₹1,85,000.00
  },
  {
    id: "acc-cash",
    name: "Cash Reserve",
    institution: "Wallet",
    type: "cash",
    balancePaise: 450000, // ₹4,500.00
  },
  {
    id: "acc-cc",
    name: "Millennia Credit Card",
    institution: "HDFC Bank",
    type: "credit_card",
    balancePaise: 1420050, // ₹14,200.50
    lastFourDigits: "9014",
  },
];

export const PREVIEW_TRANSACTIONS: Transaction[] = [
  {
    id: "tx-1",
    title: "Monthly Salary Credit",
    type: "income",
    amountPaise: 9500000, // ₹95,000.00
    category: "Salary",
    accountId: "acc-hdfc",
    date: "2026-12-01",
  },
  {
    id: "tx-2",
    title: "Apartment Rent",
    type: "expense",
    amountPaise: 2200000, // ₹22,000.00
    category: "Housing",
    accountId: "acc-hdfc",
    date: "2026-12-02",
  },
  {
    id: "tx-3",
    title: "Nifty 50 Monthly SIP",
    type: "transfer",
    amountPaise: 1500000, // ₹15,000.00
    category: "Investments",
    accountId: "acc-hdfc",
    toAccountId: "acc-mf",
    date: "2026-12-02",
  },
  {
    id: "tx-4",
    title: "Fresh Groceries & Essentials",
    type: "expense",
    amountPaise: 425050, // ₹4,250.50
    category: "Groceries",
    accountId: "acc-upi",
    date: "2026-12-03",
  },
  {
    id: "tx-5",
    title: "Fiber Broadband & Mobile",
    type: "expense",
    amountPaise: 119900, // ₹1,199.00
    category: "Utilities",
    accountId: "acc-cc",
    date: "2026-12-04",
  },
];

export const PREVIEW_BUDGETS: MonthlyBudget[] = [
  {
    id: "bud-housing",
    category: "Housing",
    month: "2026-12",
    limitPaise: 2500000,
    spentPaise: 2200000,
  },
  {
    id: "bud-groceries",
    category: "Groceries",
    month: "2026-12",
    limitPaise: 1000000,
    spentPaise: 425050,
  },
  {
    id: "bud-utilities",
    category: "Utilities",
    month: "2026-12",
    limitPaise: 400000,
    spentPaise: 119900,
  },
  {
    id: "bud-dining",
    category: "Dining & Leisure",
    month: "2026-12",
    limitPaise: 500000,
    spentPaise: 430000,
  },
];

export const PREVIEW_GOALS: SavingsGoal[] = [
  {
    id: "goal-emergency",
    name: "6-Month Emergency Fund",
    category: "emergency",
    targetPaise: 30000000, // ₹3,00,000.00
    savedPaise: 21000000, // ₹2,10,000.00
    targetDate: "2027-06-01",
  },
  {
    id: "goal-laptop",
    name: "Workstation Upgrade",
    category: "purchase",
    targetPaise: 12000000, // ₹1,20,000.00
    savedPaise: 6500000, // ₹65,000.00
    targetDate: "2027-03-15",
  },
  {
    id: "goal-ppf",
    name: "Annual PPF Contribution",
    category: "investment",
    targetPaise: 15000000, // ₹1,50,000.00
    savedPaise: 10000000, // ₹1,00,000.00
    targetDate: "2027-03-31",
  },
];

export const PREVIEW_EDUCATION_MODULES: EducationModule[] = [
  {
    id: "mod-1",
    slug: "50-30-20-indian-budget",
    title: "The 50 / 30 / 20 Rule for Indian Salaries",
    subtitle: "Structure needs, lifestyle, and SIPs without spreadsheet fatigue.",
    category: "Budgeting",
    readMinutes: 4,
    summary:
      "Learn how to split monthly in-hand salary across essentials, flexible wants, and automated savings before spending begins.",
    keyTakeaways: [
      "Automate the 20% savings transfer on salary day.",
      "Keep EMI obligations inside the 50% needs ceiling.",
      "Review discretionary UPI micro-spends weekly.",
    ],
  },
  {
    id: "mod-2",
    slug: "emergency-fund-foundation",
    title: "Building Your 6-Month Emergency Cushion",
    subtitle: "Why liquidity matters more than chasing returns first.",
    category: "Safety",
    readMinutes: 5,
    summary:
      "Understand how to size your safety buffer using monthly essential expenses and park it safely in sweep-in FDs or liquid funds.",
    keyTakeaways: [
      "Calculate 6x of essential monthly bills, not total income.",
      "Never lock emergency reserves in equity or lock-in products.",
      "Separate emergency funds from your daily UPI bank account.",
    ],
  },
  {
    id: "mod-3",
    slug: "upi-and-digital-fraud-safety",
    title: "UPI Hygiene & Digital Payment Security",
    subtitle: "Practical habits to keep everyday digital payments safe.",
    category: "Safety",
    readMinutes: 3,
    summary:
      "You never enter a UPI PIN to receive money. Learn essential security habits for India's real-time payment ecosystem.",
    keyTakeaways: [
      "UPI PIN is strictly for debiting money, never receiving.",
      "Use a separate low-balance account or UPI Lite for daily QR scans.",
      "Verify collect requests carefully before authenticating.",
    ],
  },
  {
    id: "mod-4",
    slug: "sip-compounding-basics",
    title: "SIPs, Index Funds & Long-Term Compounding",
    subtitle: "How consistent monthly investing beats market timing.",
    category: "Investing",
    readMinutes: 6,
    summary:
      "Explore rupee-cost averaging, direct vs regular mutual fund plans, and why starting early compounds dramatically.",
    keyTakeaways: [
      "Direct plans avoid recurring distributor commissions.",
      "Broad index funds offer low-cost market participation.",
      "Time in the market matters more than timing dips.",
    ],
  },
];
