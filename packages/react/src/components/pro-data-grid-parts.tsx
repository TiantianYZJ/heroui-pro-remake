// HeroUI Pro 复刻 · DataGrid 共享件（数据 + 小部件）
// 依据公开 Storybook 的 DOM / 计算样式独立重写，不复制 Pro 源码：
// - 状态 chip：基础版 Chip（soft · sm）+ 6px 圆点，色板走 HeroUI 语义变量
// - 行内动作：tertiary / ghost 图标按钮（32×32，圆角 24）
// - 头像 / 商品图 / 国旗：本地生成的内联 SVG，不依赖外链图片
import { Chip, Checkbox, Dropdown, buttonVariants } from "@heroui/react";
import { useId, useState } from "react";
import type { ReactNode } from "react";
import {
  Archive,
  Check,
  CircleCheck,
  Clock,
  Copy,
  Download,
  EllipsisVertical,
  PenLine,
  Star,
  Trash,
  X,
} from "lucide-react";

/* -------------------------------------------------------------------------------------------------
 * 数据
 * -----------------------------------------------------------------------------------------------*/

export type ChipTone = "success" | "warning" | "danger" | "default";

export interface Payment {
  id: string;
  customer: string;
  email: string;
  status: "Succeeded" | "Processing" | "Refunded" | "Failed";
  amount: number;
  fee: number;
  method: string;
  region: string;
  description: string;
  date: string;
}

export const PAYMENTS: Payment[] = [
  {
    id: "pay_1N3xDR",
    customer: "Emma Wilson",
    email: "emma@example.com",
    status: "Succeeded",
    amount: 2450,
    fee: 73.5,
    method: "Visa •••• 4242",
    region: "North America",
    description: "Annual subscription — Enterprise plan",
    date: "Mar 12, 2025",
  },
  {
    id: "pay_1N3x9M",
    customer: "Isabella Nguyen",
    email: "isabella@example.com",
    status: "Succeeded",
    amount: 299,
    fee: 8.97,
    method: "Visa •••• 1234",
    region: "Asia Pacific",
    description: "Quarterly subscription — Team plan",
    date: "Mar 11, 2025",
  },
  {
    id: "pay_1N3x8L",
    customer: "Jackson Lee",
    email: "jackson@example.com",
    status: "Processing",
    amount: 39,
    fee: 1.43,
    method: "Mastercard •••• 5555",
    region: "North America",
    description: "Monthly add-on — Extra seats",
    date: "Mar 10, 2025",
  },
  {
    id: "pay_1N3xCQ",
    customer: "Liam Johnson",
    email: "liam@example.com",
    status: "Refunded",
    amount: 150,
    fee: 4.5,
    method: "Mastercard •••• 6789",
    region: "Europe",
    description: "Monthly subscription — Pro plan",
    date: "Mar 8, 2025",
  },
  {
    id: "pay_1N3x7K",
    customer: "Olivia Martin",
    email: "olivia@example.com",
    status: "Succeeded",
    amount: 1999,
    fee: 59.97,
    method: "Visa •••• 4242",
    region: "North America",
    description: "Annual subscription — Pro plan",
    date: "Mar 6, 2025",
  },
  {
    id: "pay_1N3xBP",
    customer: "Sofia Davis",
    email: "sofia@example.com",
    status: "Succeeded",
    amount: 450,
    fee: 13.5,
    method: "Visa •••• 9012",
    region: "Europe",
    description: "One-time purchase — Enterprise setup",
    date: "Mar 4, 2025",
  },
  {
    id: "pay_1N3xAN",
    customer: "William Kim",
    email: "will@example.com",
    status: "Failed",
    amount: 99,
    fee: 3.17,
    method: "Amex •••• 3782",
    region: "Asia Pacific",
    description: "Monthly subscription — Starter plan",
    date: "Mar 2, 2025",
  },
];

export const PAYMENT_TONE: Record<Payment["status"], ChipTone> = {
  Succeeded: "success",
  Processing: "warning",
  Refunded: "default",
  Failed: "danger",
};

export interface UserRow {
  id: string;
  name: string;
  title: string;
  email: string;
  role: string;
}

export const USERS: UserRow[] = [
  { id: "1", name: "Lindsay Walton", title: "Front-end Developer", email: "lindsay.walton@example.com", role: "Member" },
  { id: "2", name: "Courtney Henry", title: "Designer", email: "courtney.henry@example.com", role: "Admin" },
  { id: "3", name: "Tom Cook", title: "Director of Product", email: "tom.cook@example.com", role: "Member" },
  { id: "4", name: "Whitney Francis", title: "Copywriter", email: "whitney.francis@example.com", role: "Admin" },
  { id: "5", name: "Leonard Krasner", title: "Senior Designer", email: "leonard.krasner@example.com", role: "Owner" },
  { id: "6", name: "Floyd Miles", title: "Principal Designer", email: "floyd.miles@example.com", role: "Member" },
];

export interface TaskRow {
  id: string;
  title: string;
  priority: "High" | "Medium" | "Low";
  assignee: string;
  status: "In Progress" | "To Do" | "Done";
}

export const TASKS: TaskRow[] = [
  { id: "task-1", title: "Design system audit", priority: "High", assignee: "Olivia", status: "In Progress" },
  { id: "task-2", title: "API rate limiting", priority: "High", assignee: "Jackson", status: "To Do" },
  { id: "task-3", title: "Onboarding flow redesign", priority: "Medium", assignee: "Isabella", status: "In Progress" },
  { id: "task-4", title: "Database migration script", priority: "High", assignee: "William", status: "To Do" },
  { id: "task-5", title: "Unit test coverage report", priority: "Low", assignee: "Sofia", status: "Done" },
  { id: "task-6", title: "Performance profiling", priority: "Medium", assignee: "Liam", status: "To Do" },
  { id: "task-7", title: "Accessibility audit", priority: "Medium", assignee: "Emma", status: "In Progress" },
  { id: "task-8", title: "CI pipeline optimization", priority: "Low", assignee: "Noah", status: "Done" },
];

export const PRIORITY_TONE: Record<TaskRow["priority"], ChipTone> = {
  High: "danger",
  Medium: "warning",
  Low: "default",
};

export const TASK_STATUS_TONE: Record<TaskRow["status"], ChipTone> = {
  "In Progress": "warning",
  "To Do": "default",
  Done: "success",
};

export interface ServerRow {
  id: string;
  clusterId: string;
  instances: number;
  status: "Active" | "Inactive";
  region: string;
  capacity: number;
  cost: number;
  requests: number[];
}

export const SERVERS: ServerRow[] = [
  { id: "0", clusterId: "#4586930", instances: 25, status: "Active", region: "US-West 1", capacity: 20.01, cost: 830.04, requests: [32, 35, 33, 38, 36, 41, 39, 44, 42, 47, 45, 50] },
  { id: "1", clusterId: "#4586931", instances: 13, status: "Active", region: "US-East 2", capacity: 7.36, cost: 752.72, requests: [20, 22, 26, 25, 29, 27, 31, 30, 34, 33, 37, 36] },
  { id: "2", clusterId: "#4586932", instances: 27, status: "Inactive", region: "EU-Central 1", capacity: 48.25, cost: 517.6, requests: [28, 27, 29, 26, 28, 30, 29, 31, 30, 32, 31, 33] },
  { id: "3", clusterId: "#4586933", instances: 28, status: "Inactive", region: "AP-South 1", capacity: 21.15, cost: 544.93, requests: [18, 20, 19, 22, 21, 24, 23, 26, 25, 28, 27, 30] },
  { id: "4", clusterId: "#4586934", instances: 6, status: "Active", region: "US-West 2", capacity: 73.12, cost: 412.71, requests: [44, 46, 45, 48, 47, 50, 49, 46, 45, 43, 44, 42] },
  { id: "5", clusterId: "#4586935", instances: 19, status: "Active", region: "EU-West 1", capacity: 72.65, cost: 354.06, requests: [40, 41, 43, 42, 44, 43, 45, 44, 46, 45, 47, 46] },
  { id: "6", clusterId: "#4586936", instances: 27, status: "Active", region: "CA-Central 1", capacity: 15.19, cost: 775.45, requests: [30, 33, 31, 35, 34, 37, 36, 39, 38, 41, 40, 43] },
  { id: "7", clusterId: "#4586937", instances: 27, status: "Active", region: "AP-Northeast 1", capacity: 11.35, cost: 146.05, requests: [22, 24, 23, 26, 25, 28, 27, 30, 29, 31, 30, 33] },
];

export interface ProductRow {
  id: string;
  name: string;
  sku: string;
  status: "In Stock" | "Low Stock" | "Out of Stock";
  stock: number;
  price: number;
  cost: number;
  rating: number;
  sales: number;
  hue: number;
}

const PRODUCT_NAMES = [
  "ZenCore Turbo Sensor",
  "EchoLink Advanced Mouse",
  "TechFlow Deluxe Sensor",
  "ZenCore Elite Drive",
  "PrimeByte Slim Tablet",
  "PrimeByte Ultra Cable",
  "TechFlow Ultra Headphones",
  "ZenCore Ultra Webcam",
  "PixelForge Slim Controller",
  "CloudNine Ultra Webcam",
  "NovaPulse Smart Speaker",
  "OrbitOne Wireless Keyboard",
];
const PRODUCT_SKUS = ["LGT-6242", "AUD-8905", "KEY-5382", "SPK-6950", "MON-2903", "LGT-3273", "FRN-3263", "MON-6827", "FRN-3343", "FRN-5918", "SPK-1120", "KEY-7781"];
const PRODUCT_STATUS: ProductRow["status"][] = ["In Stock", "Low Stock", "In Stock", "Low Stock", "Out of Stock", "Out of Stock", "In Stock", "Out of Stock", "In Stock", "In Stock"];
const PRODUCT_STOCK = [41, 5, 164, 4, 0, 0, 63, 0, 62, 51, 88, 12];
const PRODUCT_PRICE = [1710, 1361, 925, 1539, 1674, 1567, 927, 917, 406, 324, 1289, 742];
const PRODUCT_COST = [1105, 448, 483, 497, 618, 962, 454, 455, 212, 215, 640, 366];
const PRODUCT_RATING = [4, 3.5, 3, 4, 4, 3.5, 3.5, 3.5, 4, 3.5, 4.5, 3];
const PRODUCT_SALES = [83, 107, 390, 218, 768, 711, 206, 720, 645, 434, 512, 288];

/** 1,000 行确定性商品数据（虚拟滚动示例用）。 */
export const PRODUCTS: ProductRow[] = Array.from({ length: 1000 }, (_, index) => {
  const i = index % PRODUCT_NAMES.length;
  const cycle = Math.floor(index / PRODUCT_NAMES.length);
  return {
    id: String(index + 1),
    name: PRODUCT_NAMES[i],
    sku: PRODUCT_SKUS[i],
    status: PRODUCT_STATUS[i],
    stock: PRODUCT_STOCK[i],
    price: PRODUCT_PRICE[i] + cycle * 3,
    cost: PRODUCT_COST[i] + cycle,
    rating: PRODUCT_RATING[i],
    sales: PRODUCT_SALES[i] + cycle * 7,
    hue: (i * 37 + cycle * 11) % 360,
  };
});

export interface MemberRow {
  id: string;
  workerId: string;
  externalId: string;
  name: string;
  email: string;
  country: string;
  role: string;
  workerType: "Contractor" | "Employee";
  status: "Active" | "Inactive" | "Vacation";
  startDate: string;
  teams: string[];
  hue: number;
}

const MEMBER_NAMES = ["Aaron Carter", "Alice Johnson", "Bella Brown", "Bob Smith", "Carla Mendez", "Dylan Park", "Elena Novak", "Farid Hassan"];
const MEMBER_COUNTRIES = ["Canada", "South Korea", "United Kingdom", "United States", "Brazil", "Japan", "India", "China", "Australia", "Germany"];
const MEMBER_ROLES = [
  "Software Engineer",
  "Network Administrator",
  "Technical Support Specialist",
  "Operations Coordinator",
  "Accountant",
  "Graphic Designer",
  "QA Tester",
  "Environmental Scientist",
];
const MEMBER_STATUS: MemberRow["status"][] = ["Inactive", "Active", "Active", "Vacation", "Vacation", "Inactive", "Active", "Active"];
const MEMBER_TEAMS: string[][] = [["Platform"], ["Core", "Infra"], ["Design"], ["Support", "Core"], ["Data"], ["Security", "Platform"], ["Growth"], ["Core"]];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function memberSeed(index: number) {
  return (index * 2654435761) >>> 0;
}

/** 无符号右移：memberSeed 可能超过 2^31，直接 >> 会得到负数。 */
function shift(seed: number, bits: number) {
  return seed >>> bits;
}

const EXTERNAL_ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export const MEMBERS: MemberRow[] = Array.from({ length: 100 }, (_, index) => {
  const seed = memberSeed(index + 1);
  const name = MEMBER_NAMES[index % MEMBER_NAMES.length];
  const slug = name.toLowerCase().replace(/\s+/g, ".");
  const day = (seed % 27) + 1;
  const month = MONTHS[shift(seed, 5) % 12];
  const year = 2020 + (shift(seed, 9) % 6);
  let external = "";
  for (let i = 0; i < 8; i += 1) {
    external += EXTERNAL_ALPHABET[shift(seed, i * 3) % EXTERNAL_ALPHABET.length];
  }
  return {
    id: String(index + 1),
    workerId: `WRK-${1000000 + (shift(seed, 3) % 9000000)}`,
    externalId: `EXT-${external}`,
    name,
    email: `${slug}@example.com`,
    country: MEMBER_COUNTRIES[shift(seed, 7) % MEMBER_COUNTRIES.length],
    role: MEMBER_ROLES[shift(seed, 11) % MEMBER_ROLES.length],
    workerType: shift(seed, 13) % 2 === 0 ? "Contractor" : "Employee",
    status: MEMBER_STATUS[index % MEMBER_STATUS.length],
    startDate: `${month} ${day}, ${year}`,
    teams: MEMBER_TEAMS[shift(seed, 17) % MEMBER_TEAMS.length],
    hue: (index * 53) % 360,
  };
});

export interface InvoiceRow {
  id: string;
  client: string;
  amount: number;
  status: "Paid" | "Pending" | "Overdue";
  issued: string;
}

const INVOICE_CLIENTS = [
  "Cyberdyne Systems",
  "Soylent Corp",
  "LexCorp",
  "Pied Piper",
  "Massive Dynamic",
  "Umbrella LLC",
  "Umbrella LLC",
  "Umbrella LLC",
];
const INVOICE_STATUS: InvoiceRow["status"][] = ["Overdue", "Paid", "Paid", "Pending", "Paid", "Overdue", "Overdue", "Paid"];
const INVOICE_AMOUNTS = [9748, 2012, 9675, 8000, 6901, 6263, 389, 3059];
const INVOICE_DATES = ["Jan 6, 2025", "Feb 23, 2025", "Mar 1, 2025", "Apr 7, 2025", "May 18, 2025", "Jun 20, 2025", "Jul 1, 2025", "Aug 8, 2025"];

export const INVOICES: InvoiceRow[] = Array.from({ length: 50 }, (_, index) => {
  const i = index % INVOICE_CLIENTS.length;
  const cycle = Math.floor(index / INVOICE_CLIENTS.length);
  const seed = memberSeed(index + 7);
  const day = (seed % 27) + 1;
  const month = MONTHS[shift(seed, 5) % 12];
  return {
    id: `INV-${1000 + index}`,
    client: INVOICE_CLIENTS[i],
    amount: INVOICE_AMOUNTS[i] + cycle * 137,
    status: INVOICE_STATUS[i],
    issued: cycle === 0 ? INVOICE_DATES[i] : `${month} ${day}, 2025`,
  };
});

export interface FeatureRow {
  id: string;
  title: string;
  priority: "High" | "Medium" | "Low";
  points: number;
  enabled: boolean;
}

export const FEATURES: FeatureRow[] = [
  { id: "feat-1", title: "Dark mode", priority: "High", points: 8, enabled: true },
  { id: "feat-2", title: "CSV export", priority: "Medium", points: 3, enabled: true },
  { id: "feat-3", title: "Keyboard shortcuts", priority: "Low", points: 5, enabled: false },
  { id: "feat-4", title: "Two-factor auth", priority: "High", points: 13, enabled: true },
  { id: "feat-5", title: "Bulk import", priority: "Medium", points: 8, enabled: false },
  { id: "feat-6", title: "Audit log", priority: "High", points: 5, enabled: true },
  { id: "feat-7", title: "Webhooks", priority: "Low", points: 3, enabled: false },
  { id: "feat-8", title: "Custom branding", priority: "Medium", points: 8, enabled: true },
];

export interface EmployeeRow {
  id: string;
  name: string;
  email: string;
  department: string;
  status: "Active" | "Pending" | "Inactive";
  joined: string;
  hue: number;
}

export const EMPLOYEES: EmployeeRow[] = [
  { id: "emp-1", name: "Amara Okafor", email: "amara.okafor@company.com", department: "Support", status: "Pending", joined: "Jun 27, 2024", hue: 18 },
  { id: "emp-2", name: "Elena Rodriguez", email: "elena.rodriguez@company.com", department: "HR", status: "Active", joined: "Jan 28, 2024", hue: 330 },
  { id: "emp-3", name: "James O'Brien", email: "james.o.brien@company.com", department: "Finance", status: "Active", joined: "Apr 14, 2024", hue: 205 },
  { id: "emp-4", name: "Luca Bianchi", email: "luca.bianchi@company.com", department: "Engineering", status: "Active", joined: "Jul 25, 2024", hue: 150 },
  { id: "emp-5", name: "Marcus Chen", email: "marcus.chen@company.com", department: "Design", status: "Pending", joined: "Feb 3, 2024", hue: 265 },
  { id: "emp-6", name: "Priya Patel", email: "priya.patel@company.com", department: "HR", status: "Active", joined: "Mar 4, 2024", hue: 32 },
  { id: "emp-7", name: "Yuki Tanaka", email: "yuki.tanaka@company.com", department: "Product", status: "Inactive", joined: "May 8, 2024", hue: 190 },
];

export interface CompanyRow {
  id: string;
  name: string;
  dot: string;
  categories: { label: string; tone: string }[];
  extra: number;
  linkedIn: string;
  lastInteraction: string;
  strength: "No communication" | "Very strong" | "Weak" | "Very weak";
  followers: number;
  twitter: string;
}

export const COMPANIES: CompanyRow[] = [
  { id: "1", name: "LVMH", dot: "#f59e0b", categories: [{ label: "B2C", tone: "orange" }, { label: "Consumer Dis…", tone: "pink" }, { label: "E-commerce", tone: "emerald" }], extra: 0, linkedIn: "lvmh", lastInteraction: "No contact", strength: "No communication", followers: 198135, twitter: "LVMH" },
  { id: "2", name: "Disney", dot: "#10b981", categories: [{ label: "B2C", tone: "orange" }, { label: "E-commerce", tone: "emerald" }], extra: 0, linkedIn: "disney-music-group", lastInteraction: "No contact", strength: "No communication", followers: 10140332, twitter: "Disney" },
  { id: "3", name: "PayPal", dot: "#2563eb", categories: [{ label: "B2C", tone: "orange" }, { label: "Finance", tone: "sky" }, { label: "Financial Se…", tone: "sky" }], extra: 1, linkedIn: "paypal", lastInteraction: "No contact", strength: "No communication", followers: 969425, twitter: "PayPal" },
  { id: "4", name: "United Airlines", dot: "#0ea5e9", categories: [{ label: "Airlines", tone: "sky" }, { label: "B2C", tone: "orange" }, { label: "E-commerce", tone: "emerald" }], extra: 1, linkedIn: "united-airlines", lastInteraction: "No contact", strength: "No communication", followers: 1174209, twitter: "united" },
  { id: "5", name: "Apple", dot: "#111827", categories: [{ label: "B2C", tone: "orange" }, { label: "Consumer Ele…", tone: "pink" }, { label: "E-commerce", tone: "emerald" }], extra: 0, linkedIn: "apple", lastInteraction: "No contact", strength: "No communication", followers: 9119742, twitter: "Apple" },
  { id: "6", name: "Microsoft", dot: "#ef4444", categories: [{ label: "B2B", tone: "violet" }, { label: "Enterprise", tone: "sky" }, { label: "Information …", tone: "zinc" }], extra: 1, linkedIn: "microsoft", lastInteraction: "No contact", strength: "No communication", followers: 12814907, twitter: "Microsoft" },
  { id: "7", name: "Airbnb", dot: "#f43f5e", categories: [{ label: "B2C", tone: "orange" }, { label: "Internet", tone: "pink" }, { label: "Marketplace", tone: "amber" }], extra: 0, linkedIn: "airbnb", lastInteraction: "No contact", strength: "No communication", followers: 883549, twitter: "Airbnb" },
  { id: "8", name: "sweetgreen", dot: "#22c55e", categories: [{ label: "B2C", tone: "orange" }, { label: "E-commerce", tone: "emerald" }, { label: "Food", tone: "amber" }], extra: 1, linkedIn: "sweetgreen", lastInteraction: "about 2 hours ago", strength: "Very strong", followers: 3200, twitter: "sweetgreen" },
  { id: "9", name: "OpenPhone", dot: "#6366f1", categories: [{ label: "B2B", tone: "violet" }, { label: "B2C", tone: "orange" }, { label: "SaaS", tone: "sky" }], extra: 2, linkedIn: "openphone", lastInteraction: "2 days ago", strength: "Weak", followers: 8400, twitter: "OpenPhone" },
  { id: "10", name: "Intercom", dot: "#2563eb", categories: [{ label: "B2B", tone: "violet" }, { label: "B2C", tone: "orange" }, { label: "E-commerce", tone: "emerald" }], extra: 1, linkedIn: "intercom", lastInteraction: "No contact", strength: "No communication", followers: 42427, twitter: "intercom" },
  { id: "11", name: "Attio", dot: "#a855f7", categories: [{ label: "Automation", tone: "teal" }, { label: "B2B", tone: "violet" }, { label: "Enterprise", tone: "sky" }], extra: 1, linkedIn: "attio", lastInteraction: "about 3 hours ago", strength: "Very weak", followers: 1340, twitter: "attio" },
  { id: "12", name: "Opera", dot: "#dc2626", categories: [{ label: "B2B", tone: "violet" }, { label: "B2C", tone: "orange" }, { label: "Information …", tone: "zinc" }], extra: 2, linkedIn: "opera-software", lastInteraction: "14 days ago", strength: "Very weak", followers: 63000, twitter: "opera" },
  { id: "13", name: "Google", dot: "#2563eb", categories: [{ label: "B2B", tone: "violet" }, { label: "B2C", tone: "orange" }, { label: "Broadcasting", tone: "rose" }], extra: 1, linkedIn: "google", lastInteraction: "9 days ago", strength: "Weak", followers: 28946065, twitter: "Google" },
];

export interface FileNode {
  id: string;
  name: string;
  kind: "Folder" | "Text";
  size: string;
  modified: string;
  children?: FileNode[];
}

export const FILES: FileNode[] = [
  {
    id: "1",
    name: "Documents",
    kind: "Folder",
    size: "3 items",
    modified: "Oct 20, 2025",
    children: [
      {
        id: "2",
        name: "Project Alpha",
        kind: "Folder",
        size: "2 items",
        modified: "Aug 2, 2025",
        children: [
          { id: "3", name: "Roadmap.md", kind: "Text", size: "8 KB", modified: "Jul 30, 2025" },
          { id: "4", name: "Budget.txt", kind: "Text", size: "2 KB", modified: "Jul 21, 2025" },
        ],
      },
      { id: "8", name: "Meeting Notes.md", kind: "Text", size: "12 KB", modified: "Sep 14, 2025" },
    ],
  },
  {
    id: "5",
    name: "Photos",
    kind: "Folder",
    size: "2 items",
    modified: "Feb 3, 2026",
    children: [
      { id: "6", name: "Team offsite.png", kind: "Text", size: "1.2 MB", modified: "Jan 12, 2026" },
      { id: "7", name: "Launch party.png", kind: "Text", size: "940 KB", modified: "Jan 9, 2026" },
    ],
  },
  { id: "9", name: "readme.txt", kind: "Text", size: "4 KB", modified: "Mar 1, 2026" },
];

export interface SmallInvoice {
  id: string;
  customer: string;
  date: string;
  status: "paid" | "pending" | "overdue";
  amount: number;
}

export const SMALL_INVOICES: SmallInvoice[] = [
  { id: "INV-001", customer: "Acme Corp", date: "2024-03-01", status: "paid", amount: 1250 },
  { id: "INV-002", customer: "Globex", date: "2024-03-04", status: "paid", amount: 890 },
  { id: "INV-003", customer: "Initech", date: "2024-03-07", status: "pending", amount: 2340 },
  { id: "INV-004", customer: "Umbrella Co", date: "2024-03-09", status: "overdue", amount: 560 },
  { id: "INV-005", customer: "Hooli", date: "2024-03-12", status: "paid", amount: 1420 },
  { id: "INV-006", customer: "Stark Industries", date: "2024-03-15", status: "pending", amount: 980 },
  { id: "INV-007", customer: "Wayne Enterprises", date: "2024-03-18", status: "paid", amount: 3200 },
  { id: "INV-008", customer: "Aperture Science", date: "2024-03-21", status: "overdue", amount: 640 },
  { id: "INV-009", customer: "Cyberdyne", date: "2024-03-24", status: "paid", amount: 1750 },
  { id: "INV-010", customer: "Soylent", date: "2024-03-27", status: "pending", amount: 420 },
  { id: "INV-011", customer: "Massive Dynamic", date: "2024-03-29", status: "paid", amount: 2890 },
  { id: "INV-012", customer: "Pied Piper", date: "2024-03-31", status: "overdue", amount: 310 },
];

/* -------------------------------------------------------------------------------------------------
 * 格式化
 * -----------------------------------------------------------------------------------------------*/

export function formatMoney(value: number, fraction = 2): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: fraction,
    maximumFractionDigits: fraction,
  }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

/* -------------------------------------------------------------------------------------------------
 * 小部件
 * -----------------------------------------------------------------------------------------------*/

/** 状态圆点：6px，currentColor（与 chip 文字同色）。 */
export function GridDot() {
  return (
    <svg className="pro-data-grid__dot" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="5" fill="currentColor" />
    </svg>
  );
}

/** 状态 chip：soft · sm，圆点 + 文字（官方 .chip--success chip--sm chip--soft）。 */
export function GridChip({
  tone,
  children,
  icon,
}: {
  tone: ChipTone;
  children: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <Chip color={tone} variant="soft" size="sm" className="pro-data-grid__chip">
      {icon ?? <GridDot />}
      <Chip.Label>{children}</Chip.Label>
    </Chip>
  );
}

/** 行选择框：secondary 变体，16px 方块。 */
export function GridCheckbox({
  isSelected,
  isIndeterminate,
  onChange,
  label,
}: {
  isSelected: boolean;
  isIndeterminate?: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <Checkbox
      variant="secondary"
      className="pro-data-grid__checkbox"
      aria-label={label}
      isSelected={isSelected}
      isIndeterminate={isIndeterminate}
      onChange={onChange}
    >
      <Checkbox.Content>
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
      </Checkbox.Content>
    </Checkbox>
  );
}

export interface RowActionItem {
  id: string;
  label: string;
  icon?: ReactNode;
  danger?: boolean;
}

/** 行尾更多菜单：tertiary 图标按钮 + 下拉菜单（官方 button--icon-only button--sm button--tertiary）。 */
export function GridRowMenu({ label, items }: { label: string; items: RowActionItem[] }) {
  return (
    <Dropdown>
      <Dropdown.Trigger
        aria-label={label}
        className={`${buttonVariants({ variant: "tertiary", size: "sm", isIconOnly: true })} pro-data-grid__row-menu`}
      >
        <EllipsisVertical size={16} aria-hidden="true" />
      </Dropdown.Trigger>
      <Dropdown.Popover placement="bottom end">
        <Dropdown.Menu onAction={() => undefined}>
          {items.map((item) => (
            <Dropdown.Item key={item.id} id={item.id} textValue={item.label} className={item.danger === true ? "pro-data-grid__menu-item--danger" : undefined}>
              {item.icon}
              {item.label}
            </Dropdown.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}

export const ROW_MENU_ITEMS: RowActionItem[] = [
  { id: "copy", label: "Copy ID", icon: <Copy size={16} aria-hidden="true" /> },
  { id: "export", label: "Export", icon: <Download size={16} aria-hidden="true" /> },
  { id: "archive", label: "Archive", icon: <Archive size={16} aria-hidden="true" /> },
  { id: "delete", label: "Delete", icon: <Trash size={16} aria-hidden="true" />, danger: true },
];

/** 复制按钮：ghost 图标按钮，复制后 1.2s 内显示对勾。 */
export function GridCopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={`${buttonVariants({ variant: "ghost", size: "sm", isIconOnly: true })} pro-data-grid__icon-btn`}
      aria-label={label}
      onClick={() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1200);
      }}
    >
      {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
      <span className="pro-data-grid__sr-only">{value}</span>
    </button>
  );
}

/** 头像：本地生成的内联 SVG 人像（不依赖外链图片），40px 圆形。 */
export function GridAvatar({ name, hue, size = 40 }: { name: string; hue: number; size?: number }) {
  const bg = `hsl(${hue} 62% 58%)`;
  const fg = `hsl(${hue} 70% 88%)`;
  return (
    <span className="pro-data-grid__avatar" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 40 40" width={size} height={size}>
        <rect width="40" height="40" fill={bg} />
        <circle cx="20" cy="15.5" r="7" fill={fg} />
        <path d="M6 40c1.6-8.4 7.4-12.5 14-12.5S32.4 31.6 34 40Z" fill={fg} />
      </svg>
      <span className="pro-data-grid__sr-only">{name}</span>
    </span>
  );
}

/** 商品缩略图：渐变底 + 简化包装轮廓（官方为照片，这里用本地 SVG 代替）。 */
export function GridThumb({ hue }: { hue: number }) {
  return (
    <span
      className="pro-data-grid__thumb"
      style={{
        background: `linear-gradient(135deg, hsl(${hue} 68% 62%), hsl(${(hue + 48) % 360} 62% 46%))`,
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 40 40" width="40" height="40">
        <rect x="9" y="13" width="22" height="16" rx="3" fill="rgba(255,255,255,0.82)" />
        <rect x="9" y="13" width="22" height="5" rx="3" fill="rgba(255,255,255,0.55)" />
        <circle cx="24" cy="23" r="2.4" fill="rgba(15,23,42,0.28)" />
      </svg>
    </span>
  );
}

/** 评分：5 颗星，支持半星；琥珀色填充。 */
export function GridRating({ value }: { value: number }) {
  return (
    <span className="pro-data-grid__rating" role="img" aria-label={`${value} stars`}>
      {[0, 1, 2, 3, 4].map((index) => {
        const filled = value >= index + 1;
        const half = !filled && value > index;
        return (
          <Star
            key={index}
            size={16}
            aria-hidden="true"
            className="pro-data-grid__star"
            data-state={filled ? "full" : half ? "half" : "empty"}
          />
        );
      })}
    </span>
  );
}

/** 迷你面积图：90×36，线 + 渐变填充（官方用 recharts area-chart）。 */
export function GridSparkline({ data }: { data: number[] }) {
  const width = 90;
  const height = 36;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pad = 4;
  const points = data.map((value, index) => ({
    x: (index / (data.length - 1)) * width,
    y: pad + (1 - (value - min) / range) * (height - pad * 2),
  }));
  let line = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    line += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  const area = `${line} L ${width} ${height} L 0 ${height} Z`;
  const id = useId();
  return (
    <span className="pro-data-grid__sparkline" aria-hidden="true">
      <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height}>
        <defs>
          <linearGradient id={`pro-data-grid-spark-${id}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.24" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill={`url(#pro-data-grid-spark-${id})`} />
        <path d={line} fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/** 简易国旗（16×12，圆角 2）：Windows 不渲染国旗 emoji，所以用本地 SVG。 */
export function GridFlag({ country }: { country: string }) {
  const flag = FLAGS[country] ?? FLAGS.default;
  return (
    <span className="pro-data-grid__flag" aria-hidden="true">
      <svg viewBox="0 0 16 12" width="16" height="12">
        {flag.map((shape, index) => {
          if (shape.kind === "rect") {
            return <rect key={index} x={shape.x} y={shape.y} width={shape.w} height={shape.h} fill={shape.fill} />;
          }
          return <circle key={index} cx={shape.cx} cy={shape.cy} r={shape.r} fill={shape.fill} />;
        })}
      </svg>
    </span>
  );
}

type FlagShape =
  | { kind: "rect"; x: number; y: number; w: number; h: number; fill: string }
  | { kind: "circle"; cx: number; cy: number; r: number; fill: string };

const FLAGS: Record<string, FlagShape[]> = {
  Canada: [
    { kind: "rect", x: 0, y: 0, w: 4, h: 12, fill: "#d52b1e" },
    { kind: "rect", x: 4, y: 0, w: 8, h: 12, fill: "#ffffff" },
    { kind: "rect", x: 12, y: 0, w: 4, h: 12, fill: "#d52b1e" },
    { kind: "circle", cx: 8, cy: 6, r: 2.2, fill: "#d52b1e" },
  ],
  "South Korea": [
    { kind: "rect", x: 0, y: 0, w: 16, h: 12, fill: "#ffffff" },
    { kind: "circle", cx: 8, cy: 6, r: 3, fill: "#cd2e3a" },
    { kind: "circle", cx: 8, cy: 7, r: 1.8, fill: "#0047a0" },
  ],
  "United Kingdom": [
    { kind: "rect", x: 0, y: 0, w: 16, h: 12, fill: "#012169" },
    { kind: "rect", x: 7, y: 0, w: 2, h: 12, fill: "#ffffff" },
    { kind: "rect", x: 0, y: 5, w: 16, h: 2, fill: "#ffffff" },
    { kind: "rect", x: 7.4, y: 0, w: 1.2, h: 12, fill: "#c8102e" },
    { kind: "rect", x: 0, y: 5.4, w: 16, h: 1.2, fill: "#c8102e" },
  ],
  "United States": [
    { kind: "rect", x: 0, y: 0, w: 16, h: 12, fill: "#ffffff" },
    { kind: "rect", x: 0, y: 0, w: 16, h: 2.4, fill: "#b22234" },
    { kind: "rect", x: 0, y: 4.8, w: 16, h: 2.4, fill: "#b22234" },
    { kind: "rect", x: 0, y: 9.6, w: 16, h: 2.4, fill: "#b22234" },
    { kind: "rect", x: 0, y: 0, w: 7, h: 6.4, fill: "#3c3b6e" },
  ],
  Brazil: [
    { kind: "rect", x: 0, y: 0, w: 16, h: 12, fill: "#009739" },
    { kind: "circle", cx: 8, cy: 6, r: 3.4, fill: "#fedd00" },
    { kind: "circle", cx: 8, cy: 6, r: 1.8, fill: "#012169" },
  ],
  Japan: [
    { kind: "rect", x: 0, y: 0, w: 16, h: 12, fill: "#ffffff" },
    { kind: "circle", cx: 8, cy: 6, r: 3.2, fill: "#bc002d" },
  ],
  India: [
    { kind: "rect", x: 0, y: 0, w: 16, h: 4, fill: "#ff9933" },
    { kind: "rect", x: 0, y: 4, w: 16, h: 4, fill: "#ffffff" },
    { kind: "rect", x: 0, y: 8, w: 16, h: 4, fill: "#138808" },
    { kind: "circle", cx: 8, cy: 6, r: 1.4, fill: "#000080" },
  ],
  China: [
    { kind: "rect", x: 0, y: 0, w: 16, h: 12, fill: "#de2910" },
    { kind: "circle", cx: 4, cy: 3.4, r: 1.5, fill: "#ffde00" },
  ],
  Australia: [
    { kind: "rect", x: 0, y: 0, w: 16, h: 12, fill: "#012169" },
    { kind: "circle", cx: 4, cy: 3.6, r: 1.4, fill: "#ffffff" },
    { kind: "circle", cx: 12, cy: 8.4, r: 1.1, fill: "#ffffff" },
  ],
  Germany: [
    { kind: "rect", x: 0, y: 0, w: 16, h: 4, fill: "#111111" },
    { kind: "rect", x: 0, y: 4, w: 16, h: 4, fill: "#dd0000" },
    { kind: "rect", x: 0, y: 8, w: 16, h: 4, fill: "#ffce00" },
  ],
  default: [{ kind: "rect", x: 0, y: 0, w: 16, h: 12, fill: "#94a3b8" }],
};

/** 商品状态图标（带图标的 chip）。 */
export function GridStatusIcon({ status }: { status: ProductRow["status"] }) {
  if (status === "In Stock") return <CircleCheck size={14} aria-hidden="true" />;
  if (status === "Low Stock") return <Clock size={14} aria-hidden="true" />;
  return <X size={14} aria-hidden="true" />;
}

/** 批量操作条里的图标（与官方一致：ghost 按钮 + 文字）。 */
export const BULK_ICONS = {
  edit: <PenLine size={16} aria-hidden="true" />,
  export: <Download size={16} aria-hidden="true" />,
  archive: <Archive size={16} aria-hidden="true" />,
  delete: <Trash size={16} aria-hidden="true" />,
};
