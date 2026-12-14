"use strict";

const icons = {
  brand: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12h9m-9 0V3"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  box: '<path d="m3 7 9-4 9 4-9 4-9-4Z"/><path d="M3 7v10l9 4 9-4V7m-9 4v10"/>',
  truck: '<path d="M3 5h12v12H3zM15 9h4l3 4v4h-7"/><circle cx="7" cy="18" r="2" fill="white"/><circle cx="18" cy="18" r="2" fill="white"/>',
  activity: '<path d="M2 12h5l3-8 4 16 3-8h5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  drop: '<path d="M12 3c2 4 7 8 7 12a7 7 0 1 1-14 0c0-4 5-8 7-12Z"/>',
  check: '<path d="M12 22s7-3.4 7-9V6l-7-3-7 3v7c0 5.6 7 9 7 9Z"/><path d="m9 12 2 2 4-4"/>',
  cart: '<path d="M3 4h2l3 11h11l2-8H6"/><circle cx="9" cy="19" r="1"/><circle cx="18" cy="19" r="1"/>',
  cash: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/>',
  link: '<path d="m10 13 4-4m-6 5-2 2a3 3 0 0 0 4 4l4-4a3 3 0 0 0 0-4m2-2 2-2a3 3 0 0 0-4-4l-4 4a3 3 0 0 0 0 4"/>',
  waste: '<path d="M4 7h16m-13 0 1 13h8l1-13M9 7V4h6v3m-5 4v5m4-5v5"/>',
  trend: '<path d="m3 17 6-6 4 4 8-8m-6 0h6v6"/>',
  warn: '<path d="m11 4-8 14a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1L13 4a1 1 0 0 0-2 0Z"/><path d="M12 9v4m0 3h.01"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  down: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>'
};
const icon = (name, css = "") => '<svg class="' + css + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
const escape = value => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
const count = new Intl.NumberFormat("en-IN");
const n = value => count.format(value);
const tonnes = weight => (weight / 1000).toFixed(1) + " t";
const money = value => "₹" + n(Math.round(value));
const lakh = value => "₹" + (value / 100000).toFixed(2) + "L";
const percentage = (part, whole) => whole ? Math.round(part / whole * 100) + "%" : "—";
const sum = (rows, key) => rows.reduce((total, row) => total + (row[key] || 0), 0);
const cell = (value, type = "number") => ({value, type});
const hit = (id, search, view, selectedShift) => {
  const params = new URLSearchParams();
  if (search) params.set("q",search);
  if (view) params.set("view",view);
  if (selectedShift) params.set("shift",selectedShift);
  return "#" + id + (params.size ? "?" + params : "");
};

const products = ["GI wire", "GI barbed wire", "GI chain link", "MS annealed wire"];
const customers = ["Northline Fencing", "Shivam Traders", "Apex Agro Supply", "Metro Steel Depot"];
const shifts = ["A", "B", "C"];
const dateText = day => String(day).padStart(2, "0") + " Dec";
const lotKey = day => "WR-" + String(120 + day);
const reportDate = day => dateText(day) + " 2026";
let lastStock = {raw: 58300, wip: 10600, finished: 27700};
const days = Array.from({length: 14}, (_, index) => {
  const day = index + 1;
  const receipts = day % 4 === 0 ? 0 : 24000 + day % 4 * 3500;
  const dayShifts = shifts.map((shift, shiftIndex) => {
    const machines = Array.from({length: 12}, (_, machineIndex) => {
      const id = machineIndex + 1;
      const stop = (id * 7 + day * 11 + shiftIndex * 13) % 46;
      const input = 620 + ((id * 29 + day * 43 + shiftIndex * 71) % 280);
      const loss = Math.round(input * (id === 7 && day === 14 ? 0.041 : 0.012 + id % 4 / 1000));
      return {id: "RB-" + String(id).padStart(2,"0"), input, loss, output: input - loss, stop};
    });
    const buffer = ((day + shiftIndex) % 5 - 2) * 130;
    const input = sum(machines, "input");
    const scrap = 26 + day % 5 * 6;
    const loss = sum(machines, "loss");
    const returns = 60 + shiftIndex * 25;
    const output = input - loss - scrap - buffer;
    return {shift, input, loss, scrap, returns, output, buffer, machines, plan:9500};
  });
  const output = sum(dayShifts, "output");
  const shipped = 22500 + (day * 3 % 7) * 350 + (day % 4) * 800;
  const returns = sum(dayShifts, "returns");
  const issued = sum(dayShifts, "input") + returns;
  const opening = lastStock;
  lastStock = {
    raw: opening.raw + receipts - issued + returns,
    wip: opening.wip + sum(dayShifts, "buffer"),
    finished: opening.finished + output - shipped
  };
  const invoices = [0,1].map(index => {
    const kg = index ? shipped - Math.floor(shipped / 2) : Math.floor(shipped / 2);
    const rate = 62 + (day + index) % 5 * 2;
    const amount = kg * rate;
    const collected = day < 10 && day % 3 ? amount : day % 2 === 0 ? Math.round(amount * .65) : 0;
    return {day, kg, amount, collected, cost: kg * (51 + (day + index) % 4), due: day + 5, id: "INV-" + (410 + day * 2 + index), shipment: "DSP-" + (200 + day * 2 + index), order:"SO-" + (310 + day * 2 + index), customer: customers[(day + index) % 4], product: products[(day + index) % 4], coil:"FG-" + (200 + day * 2 + index), run:"RUN-" + day + "-" + shifts[index]};
  });
  return {day, receipts, issued, returns, opening, closing:lastStock, dayShifts, output, shipped, invoices};
});

const allInvoices = days.flatMap(day => day.invoices);
const openOrders = [
  {id:"SO-348", customer:customers[0], product:products[1], due:"15 Dec", ordered:4200, allocated:3400, shipped:0, status:"Short 800 kg"},
  {id:"SO-349", customer:customers[2], product:products[2], due:"14 Dec", ordered:3000, allocated:1400, shipped:900, status:"Short 700 kg"},
  {id:"SO-350", customer:customers[1], product:products[0], due:"16 Dec", ordered:4800, allocated:4800, shipped:0, status:"Ready"},
  {id:"SO-351", customer:customers[3], product:products[3], due:"17 Dec", ordered:2500, allocated:2500, shipped:0, status:"Ready"}
];
const furnaceLots = [
  {id:"FUR-041", batch:"30,000", size:4200, stage:"Furnace", age:19, status:"Review"},
  {id:"FUR-042", batch:"30,000", size:2500, stage:"Awaiting galvanization", age:6, status:"In progress"},
  {id:"FUR-043", batch:"30,000", size:1900, stage:"Optional redrawing", age:4, status:"In progress"},
  {id:"FUR-044", batch:"30,000", size:days.at(-1).closing.wip - 8600, stage:"Wire drawing", age:2, status:"In progress"}
];
const quality = days.flatMap(({day}) => [0,1,2].map(index => ({
  day, id:"QC-" + (200 + day * 3 + index),
  product:products[(day + index) % 4],
  sample:2100 + (day + index) % 5 * 180,
  held:index === 2 && day % 2 === 0 ? 120 + day * 5 : 0,
  result:index === 2 && day % 2 === 0 ? day === 14 ? "Hold" : "Rework" : "Released",
  reason:index === 2 && day % 2 === 0 ? "Diameter outside tolerance" : "Within specification"
})));
const galvanization = days.map(({day, output}) => {
  const processed = Math.round(output * .51);
  return {day, id:"GAL-" + (100 + day), processed, zinc:Math.round(processed * .023), ash:26 + day % 6, dross:18 + day % 4};
});
const status = (value, kind = "") => cell(value, "pill " + kind);
const current = days.at(-1);

const reports = {
  stock: {
    title:"Daily stock reconciliation", nav:"Stock reconciliation", icon:"box",
    description:"Follow raw coil movements and see what remains in production and finished stock.",
    columns:["Date","Opening raw kg","Received kg","Issued kg","Returned kg","Closing raw kg","WIP kg","Finished kg","Variance kg"],
    data:scope => [...scope].reverse().map(d => [dateText(d.day),n(d.opening.raw),n(d.receipts),n(d.issued),n(d.returns),n(d.closing.raw),n(d.closing.wip),n(d.closing.finished),n(d.closing.raw - (d.opening.raw + d.receipts - d.issued + d.returns))]),
    stats:scope => [[tonnes(scope.at(-1).closing.raw),"Closing raw stock"],[tonnes(scope.at(-1).closing.wip),"Work in progress"],[tonnes(scope.at(-1).closing.finished),"Finished stock"],[tonnes(sum(scope,"receipts")),"Received in selected period"]]
  },
  receipts: {
    title:"Truck weighment and receipts", nav:"Truck weighment", icon:"truck",
    description:"Check loaded and empty truck weights, supplier lots, and how coil counts were captured.",
    columns:["Receipt date","Truck","Supplier","Supplier lot","Loaded kg","Empty kg","Net kg","Coil count","Count method","Supplier delta kg"],
    data:scope => [...scope].reverse().filter(d => d.receipts).map(d => {
      const empty = 10800 + d.day * 90;
      return [dateText(d.day),"HR 55 " + (9810 + d.day),d.day % 2 ? "Aarav Steel" : "Northern Wire Rod",lotKey(d.day),n(empty + d.receipts),n(empty),n(d.receipts),n(d.day % 2 ? Math.round(d.receipts / 975) : d.receipts / 500),status(d.day % 2 ? "Recorded" : "Calculated", "info"),d.day % 3 === 0 ? "−40" : "0"];
    }),
    stats:scope => [[tonnes(sum(scope,"receipts")),"Net weight received"],[n(scope.filter(d => d.receipts).length),"Truck receipts"],[n(scope.filter(d => d.receipts && d.day % 2 === 0).length),"Calculated coil counts"]]
  },
  machines: {
    title:"Shift and machine performance", nav:"Shift and machines", icon:"activity",
    description:"Compare all 12 rod-breaking machines by shift, including output per running hour.",
    columns:["Date","Shift","Machine","Input kg","Output kg","Scale loss kg","Downtime min","Output kg / hr","Main reason"],
    data:(scope, shift) => [...scope].reverse().flatMap(d => d.dayShifts.filter(s => shift === "all" || s.shift === shift).flatMap(s => s.machines.map(m => [dateText(d.day),s.shift,m.id,n(m.input),n(m.output),n(m.loss),n(m.stop),n(Math.round(m.output / ((480 - m.stop) / 60))),m.stop >= 30 ? "Coil change / setup" : m.stop ? "Routine stops" : "—"]))),
    stats:(scope, shift) => {
      const rows = scope.flatMap(d => d.dayShifts.filter(s => shift === "all" || s.shift === shift).flatMap(s => s.machines));
      return [[tonnes(sum(rows,"output")),"Rod-breaking output"],[n(sum(rows,"stop")) + " min","Recorded downtime"],[tonnes(sum(rows,"loss")),"Scale loss"]];
    }
  },
  wip: {
    title:"Furnace and WIP ageing", nav:"Furnace and WIP ageing", icon:"clock", snapshot:true,
    description:"See the wire still in production and identify lots waiting too long at a stage.",
    columns:["Furnace lot","Batch target kg","Current WIP kg","Current stage","Hours open","Status"],
    data:() => furnaceLots.map(r => [r.id,r.batch,n(r.size),r.stage,n(r.age),status(r.status,r.age >= 16 ? "warn" : "info")]),
    stats:() => [[tonnes(sum(furnaceLots,"size")),"Open WIP"],[n(furnaceLots.length),"Open lots"],[n(furnaceLots.filter(r => r.age >= 16).length),"Lots open 16+ hours"]]
  },
  zinc: {
    title:"Galvanization and by-products", nav:"Zinc and by-products", icon:"drop",
    description:"Track wire processed, zinc added per tonne, and residues collected at the zinc tank.",
    columns:["Date","Galvanizing run","Wire processed kg","Zinc added kg","Added kg / t","Zinc ash kg","Zinc dross kg","Mill scale kg","Wire scrap kg"],
    data:scope => [...scope].reverse().map(d => galvanization[d.day-1]).map(r => [dateText(r.day),r.id,n(r.processed),n(r.zinc),(r.zinc / r.processed * 1000).toFixed(1),n(r.ash),n(r.dross),n(sum(days[r.day-1].dayShifts,"loss")),n(sum(days[r.day-1].dayShifts,"scrap"))]),
    stats:scope => {
      const rows = scope.map(d => galvanization[d.day-1]);
      return [[tonnes(sum(rows,"processed")),"Wire processed"],[n(sum(rows,"zinc"))+" kg","Zinc added to tank"],[n(sum(rows,"ash") + sum(rows,"dross"))+" kg","Ash and dross collected"]];
    }
  },
  quality: {
    title:"Quality and rework", nav:"Quality and rework", icon:"check",
    description:"Review first-pass release, material on hold, and the reason behind each exception.",
    columns:["Date","Inspection","Product","Output kg","Hold / rework kg","Decision","Reason"],
    data:scope => [...quality].reverse().filter(r => r.day >= scope[0].day).map(r => [dateText(r.day),r.id,r.product,n(r.sample),n(r.held),status(r.result,r.held ? "warn" : ""),r.reason]),
    stats:scope => {
      const rows = quality.filter(r => r.day >= scope[0].day);
      return [[percentage(rows.filter(r => !r.held).length, rows.length),"First-pass inspection release"],[n(sum(rows,"held"))+" kg","Held or sent for rework"],[n(rows.length),"Inspections"]];
    }
  },
  orders: {
    title:"Orders, dispatch and sales", nav:"Orders and dispatch", icon:"cart",
    description:"See order shortfalls and the actual quantities dispatched and invoiced.",
    columns:["Order","Customer","Product","Due / dispatch","Ordered kg","Allocated kg","Shipped kg","Invoice value","Status"],
    data:scope => [...openOrders.map(r => [r.id,r.customer,r.product,r.due,n(r.ordered),n(r.allocated),n(r.shipped),"—",status(r.status,r.status.startsWith("Short") ? "warn" : "")]), ...[...allInvoices].reverse().filter(r => r.day >= scope[0].day).map(r => [r.order,r.customer,r.product,dateText(r.day),n(r.kg),n(r.kg),n(r.kg),money(r.amount),status("Shipped")])],
    stats:scope => {
      const invoices = allInvoices.filter(r => r.day >= scope[0].day);
      return [[n(openOrders.filter(r => r.status.startsWith("Short")).length),"Open orders at risk"],[tonnes(sum(invoices,"kg")),"Dispatched in selected period"],[lakh(sum(invoices,"amount")),"Invoiced in selected period"]];
    }
  },
  finance: {
    title:"Receivables and profitability", nav:"Receivables and margin", icon:"cash",
    description:"Review invoice value, collections, overdue balances and sample gross margin.",
    columns:["Invoice","Customer","Invoiced","Collected","Open balance","Days overdue","Gross margin","Margin / t","Status"],
    data:scope => [...allInvoices].reverse().filter(r => r.day >= scope[0].day).map(r => {
      const open = r.amount - r.collected;
      const overdue = open ? Math.max(14 - r.due,0) : 0;
      return [r.id,r.customer,money(r.amount),money(r.collected),money(open),n(overdue),money(r.amount-r.cost),money((r.amount-r.cost)/r.kg*1000),status(open ? overdue ? "Overdue" : "Open" : "Paid", overdue ? "bad" : open ? "info" : "")];
    }),
    stats:scope => {
      const invoices = allInvoices.filter(r => r.day >= scope[0].day);
      return [[lakh(sum(invoices,"amount")),"Invoiced"],[lakh(sum(invoices,"collected")),"Collected against these invoices"],[lakh(sum(invoices,"amount") - sum(invoices,"collected")),"Outstanding on these invoices"]];
    }
  },
  trace: {
    title:"Shipment traceability", nav:"Shipment traceability", icon:"link",
    description:"Search an invoice, coil, dispatch note or lot to follow the material from customer shipment to receipt.",
    search:"Search invoice, coil, dispatch, run or lot",
    columns:["Dispatch note","Invoice","Customer","Product","Coil / roll lot","Production run","Shift","QC reference","Incoming lot"],
    data:scope => [...allInvoices].reverse().filter(r => r.day >= scope[0].day).map(r => [
      r.shipment,r.id,r.customer,r.product,r.coil,r.run,r.run.at(-1),"QC-" + (200+r.day*3+shifts.indexOf(r.run.at(-1))),lotKey(days.slice(0,r.day).filter(d => d.receipts).at(-1).day)
    ]),
    stats:scope => [[n(allInvoices.filter(r => r.day >= scope[0].day).length),"Traceable shipments"],[reportDate(scope[0].day),"Period start"],[reportDate(14),"Period end"]]
  }
};

const main = document.querySelector("#main");
const nav = document.querySelector("#navigation");
const sidebar = document.querySelector("#sidebar");
const toggle = document.querySelector("#menu-toggle");
document.querySelector("#brand-icon").innerHTML = icon("brand");
toggle.innerHTML = icon("menu");
let period = 7;
let shift = "all";
let active = "overview";
let query = "";
let machineView = "rod";
const productionView = {
  ...reports.machines,
  title:"Finished production vs plan",
  description:"Compare finished output with the production target for each day and shift.",
  columns:["Date","Shift","Issued to line kg","Planned output kg","Finished output kg","Variance kg","Plan achieved","Scrap kg","Returned kg","WIP change kg"],
  data:(scope, shift) => [...scope].reverse().flatMap(d => d.dayShifts.filter(s => shift === "all" || s.shift === shift).map(s => [
    dateText(d.day),s.shift,n(s.input+s.returns),n(s.plan),n(s.output),n(s.output-s.plan),percentage(s.output,s.plan),n(s.scrap),n(s.returns),n(s.buffer)
  ])),
  stats:(scope, shift) => {
    const rows = scope.flatMap(d => d.dayShifts.filter(s => shift === "all" || s.shift === shift));
    return [[tonnes(sum(rows,"output")),"Finished output"],[tonnes(sum(rows,"plan")),"Planned output"],[percentage(sum(rows,"output"),sum(rows,"plan")),"Plan achieved"]];
  }
};
const currentReport = () => active === "machines" && machineView === "production" ? productionView : reports[active];

const options = (entries, selection) => entries.map(([value,label]) => '<option value="' + value + '"' + (String(selection) === String(value) ? " selected" : "") + '>' + label + "</option>").join("");
const scopeFor = () => days.slice(-period);
const linkText = (title,target) => '<a class="text-link" href="' + target + '">' + title + icon("right") + "</a>";
const tile = (name,color) => '<span class="icon-tile ' + color + '">' + icon(name) + "</span>";
const pageHeading = (title, description, report) => {
  const periodSelect = report?.snapshot ? '<span class="sample">Snapshot · 14 Dec 2026</span>' :
    '<select class="control" id="period" aria-label="Reporting period">' +
    options([[1,"14 Dec · Today"],[7,"8–14 Dec · 7 days"],[14,"1–14 Dec · 14 days"]],period) + "</select>";
  const viewSelect = active === "machines" ? '<select class="control" id="machine-view" aria-label="Production report view">' + options([["rod","Rod breaking"],["production","Finished output"]],machineView) + "</select>" : "";
  const shiftSelect = active === "machines" ?
    '<select class="control" id="shift" aria-label="Shift">' + options([["all","All shifts"],...shifts.map(s => [s,"Shift " + s])],shift) + "</select>" : "";
  return '<div class="page-heading"><div><h1>' + title + "</h1><p>" + description + '</p></div><div class="filters">' + viewSelect + periodSelect + shiftSelect + "</div></div>";
};

function metrics(scope) {
  const snapshot = current.closing;
  const output = sum(scope,"output");
  const plan = sum(scope.flatMap(day => day.dayShifts),"plan");
  const byproducts = scope.map(day => galvanization[day.day-1]);
  const losses = scope.flatMap(day => day.dayShifts);
  const machineRows = current.dayShifts.flatMap(s => s.machines);
  const invoices = allInvoices.filter(row => row.day >= scope[0].day);
  const billed = sum(invoices,"amount");
  const shipped = sum(invoices,"kg");
  return [
    ["Stock at shift close",tonnes(snapshot.raw+snapshot.wip+snapshot.finished),tonnes(snapshot.raw)+" raw · "+tonnes(snapshot.wip)+" WIP · "+tonnes(snapshot.finished)+" finished","box","","stock"],
    ["Production vs plan",percentage(output,plan),tonnes(output)+" output / "+tonnes(plan)+" planned","trend","","machines","production"],
    ["Output by machine",tonnes(sum(machineRows,"output")),"Today across 12 rod-breaking machines","activity","blue","machines"],
    ["Material losses",n(sum(losses,"loss") + sum(losses,"scrap") + sum(byproducts,"ash") + sum(byproducts,"dross"))+" kg","Scale, scrap, zinc ash and zinc dross","waste","amber","zinc"],
    ["Orders at risk",n(openOrders.filter(row => row.status.startsWith("Short")).length),"1,500 kg short across open orders","warn","amber","orders"],
    ["Sales and collections",lakh(billed),lakh(sum(invoices,"collected"))+" collected against these invoices","cash","blue","finance"],
    ["Gross margin per tonne",shipped ? money((billed-sum(invoices,"cost"))/shipped*1000) : "—","Based on sample production costs","trend","","finance"]
  ];
}

function outputChart(scope) {
  const selected = scope.length > 7 ? scope.slice(-7) : scope;
  const groups = selected.length === 1 ?
    current.dayShifts.map(s => ["Shift "+s.shift,s.output,s.plan]) :
    selected.map(d => [dateText(d.day),d.output,sum(d.dayShifts,"plan")]);
  const ceiling = Math.ceil(Math.max(...groups.flatMap(group => group.slice(1))) / 3000) * 3000;
  const ticks = [ceiling,ceiling * 2 / 3,ceiling / 3,0].map(value => '<span>' + value/1000 + "</span>").join("");
  const columns = groups.map(([label,actual,plan]) => {
    const description = label + " · Actual " + tonnes(actual) + " · Plan " + tonnes(plan);
    return '<a class="bar-group" href="' + hit("machines",selected.length > 1 ? label : "","production",selected.length > 1 ? "all" : label.at(-1)) +
      '" aria-label="' + escape(description) + '" title="' + escape(description) + '"><i class="bar" style="height:' +
      (actual/ceiling*100).toFixed(2) + '%"></i><i class="bar plan" style="height:' + (plan/ceiling*100).toFixed(2) + '%"></i></a>';
  }).join("");
  return '<div class="chart-wrap"><div class="legend"><span><i></i>Actual output</span><span><i></i>Planned output</span><span>Tonnes</span></div>' +
    '<div class="chart"><div class="axis" aria-hidden="true">' + ticks + '</div><div class="plot-grid">' + columns + '</div><div class="chart-labels" aria-hidden="true">' +
    groups.map(([label]) => "<span>" + label + "</span>").join("") + "</div></div></div>";
}

function overview() {
  const scope = scopeFor();
  const cardGrid = metrics(scope).map(([title,value,detail,name,color,target,view]) =>
    '<a class="kpi" href="' + hit(target,"",view) + '"><div class="kpi-head">' + tile(name,color) + escape(title) + icon("right","chevron") +
    '</div><div class="kpi-value">' + escape(value) + '</div><div class="kpi-detail">' + escape(detail) + "</div></a>").join("");
  const alerts = [
    ["SO-348 is short by 800 kg","GI barbed wire · Due 15 Dec", "warn","amber",hit("orders","SO-348")],
    ["Furnace lot FUR-041 is still open","4.2 t in the furnace · Open for 19 hours","clock","amber",hit("wip","FUR-041")],
    ["High scale loss on RB-07","Rod breaking · Review today’s entries","activity","blue",hit("machines","RB-07")]
  ];
  return pageHeading("Plant overview","Stock, production and sales across the Triveni Wires factory.") +
    '<section class="kpis" aria-label="Seven owner metrics">' + cardGrid + '</section><div class="panels">' +
    '<section class="panel"><header class="panel-header"><div><h2>Production vs plan</h2><p>' +
    (scope.length === 1 ? "Today, by shift" : scope.length > 7 ? "Most recent seven days" : "Daily finished output") +
    '</p></div>' + linkText("Production report",hit("machines","","production")) + "</header>" + outputChart(scope) + "</section>" +
    '<section class="panel"><header class="panel-header"><div><h2>Needs attention today</h2><p>14 Dec 2026 · Open operational exceptions</p></div></header><div class="alert-list">' +
    alerts.map(([title,detail,name,color,url]) => '<a class="alert-link" href="' + url + '">' + tile(name,color) +
      "<span><strong>" + title + "</strong><small>" + detail + "</small></span>" + icon("right") + "</a>").join("") + "</div></section></div>" +
    '<section class="panel section-space"><header class="panel-header"><div><h2>Reports</h2><p>Open any report for records and CSV export.</p></div></header><div class="report-links">' +
    Object.entries(reports).map(([id,report]) => '<a class="report-link" href="' + hit(id) + '">' + report.nav + icon("right") + "</a>").join("") + "</div></section>";
}

function renderReport(report) {
  return pageHeading(report.title,report.description,report) + '<section class="summary-strip" aria-label="Report totals">' +
    report.stats(scopeFor(),shift).map(([value,label]) => '<div class="summary-box"><strong>' + escape(value) + "</strong><span>" + escape(label) + "</span></div>").join("") +
    '</section><section class="panel" aria-label="' + escape(report.title) + '"><div class="report-toolbar"><div class="search-box">' + icon("search") +
    '<input class="control" id="report-search" type="search" aria-label="Search this report" placeholder="' + escape(report.search || "Search report records") +
    '" value="' + escape(query) + '"></div><button class="primary" id="export" type="button">' + icon("down") + 'Export CSV</button></div>' +
    '<div class="table-scroll" tabindex="0" aria-label="Scrollable report table"><table><thead><tr>' + report.columns.map(col => '<th scope="col">' + escape(col) + "</th>").join("") +
    '</tr></thead><tbody id="report-rows"></tbody></table></div><div class="table-footer" id="table-footer" aria-live="polite"></div></section>';
}

const scalar = value => typeof value === "object" ? value.value : value;
function visibleRows() {
  const report = currentReport();
  const rows = report.data(scopeFor(),shift);
  const needle = query.toLowerCase().trim();
  return {total:rows.length, rows:needle ? rows.filter(row => row.some(value => String(scalar(value)).toLowerCase().includes(needle))) : rows};
}

function updateRows() {
  const report = currentReport();
  const {rows,total} = visibleRows();
  document.querySelector("#report-rows").innerHTML = rows.length ? rows.map(row => "<tr>" + row.map(value => {
    const type = typeof value === "object" ? value.type : "";
    return type.startsWith("pill") ? '<td><span class="' + type + '">' + escape(scalar(value)) + "</span></td>" :
      '<td' + (/^(?:[₹−\d]|—)/.test(String(scalar(value))) ? ' class="number"' : "") + ">" + escape(scalar(value)) + "</td>";
  }).join("") + "</tr>").join("") : '<tr><td class="empty" colspan="' + report.columns.length + '">No records match this search or period.</td></tr>';
  document.querySelector("#table-footer").textContent = n(rows.length) + " of " + n(total) + " records · Sample data";
  document.querySelector("#export").disabled = !rows.length;
}

function exportRows() {
  const report = currentReport();
  const {rows} = visibleRows();
  const quote = value => '"' + String(scalar(value)).replace(/"/g,'""') + '"';
  const csv = [report.columns,...rows].map(row => row.map(quote).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"}));
  const download = document.createElement("a");
  download.href = url;
  download.download = "triveni-" + active + "-sample.csv";
  document.body.append(download);
  download.click();
  download.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function draw() {
  const report = currentReport();
  const routeLink = (id,label,name) => '<a class="nav-link" href="' + hit(id) + '"' + (id === active ? ' aria-current="page"' : "") + ">" + icon(name) + escape(label) + "</a>";
  nav.innerHTML = routeLink("overview","Plant overview","grid") + '<div class="nav-label">Reports</div>' +
    Object.entries(reports).map(([id,r]) => routeLink(id,r.nav,r.icon)).join("");
  document.querySelector("#breadcrumb").innerHTML = report ? 'Owner dashboard / <strong>' + escape(report.nav) + "</strong>" : "<strong>Owner dashboard</strong> / Overview";
  main.innerHTML = report ? renderReport(report) : overview();
  if (report) updateRows();
}

function readRoute() {
  const [page, params] = location.hash.slice(1).split("?");
  active = Object.hasOwn(reports,page) ? page : "overview";
  const routeParams = new URLSearchParams(params);
  query = routeParams.get("q") || "";
  machineView = routeParams.get("view") === "production" ? "production" : "rod";
  if (active === "machines") {
    const requestedShift = routeParams.get("shift");
    shift = shifts.includes(requestedShift) ? requestedShift : "all";
  }
  sidebar.classList.remove("open");
  toggle.setAttribute("aria-expanded","false");
  draw();
  window.scrollTo(0,0);
}

toggle.addEventListener("click", () => toggle.setAttribute("aria-expanded",String(sidebar.classList.toggle("open"))));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && sidebar.classList.contains("open")) {
    sidebar.classList.remove("open");
    toggle.setAttribute("aria-expanded","false");
    toggle.focus();
  }
});
main.addEventListener("change", event => {
  if (event.target.id === "period") period = Number(event.target.value);
  else if (event.target.id === "shift") shift = event.target.value;
  else if (event.target.id === "machine-view") {
    machineView = event.target.value;
    query = "";
    history.replaceState(null,"",hit("machines","",machineView === "production" ? machineView : ""));
  }
  else return;
  const field = event.target.id;
  draw();
  document.getElementById(field)?.focus();
});
main.addEventListener("input", event => {
  if (event.target.id !== "report-search") return;
  query = event.target.value;
  updateRows();
});
main.addEventListener("click", event => {
  if (event.target.closest("#export")) exportRows();
});
window.addEventListener("hashchange",readRoute);
readRoute();
