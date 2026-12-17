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
  const physical = lastStock.raw + (day === 11 ? -35 : 0);
  return {day, physical, receipts, issued, returns, opening, closing:lastStock, dayShifts, output, shipped, invoices};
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
    description:"Variance compares the physical count with closing raw stock. Negative values indicate a shortage.",
    columns:["Date","Opening raw kg","Received kg","Issued kg","Returned kg","Closing raw kg","WIP kg","Finished kg","Physical raw kg","Variance kg"],
    data:scope => [...scope].reverse().map(d => [dateText(d.day),n(d.opening.raw),n(d.receipts),n(d.issued),n(d.returns),n(d.closing.raw),n(d.closing.wip),n(d.closing.finished),n(d.physical),n(d.physical-d.closing.raw)]),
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
    columns:["Invoice","Customer","Product","Invoiced","Collected","Open balance","Days overdue","Gross margin","Margin / t","Status"],
    data:scope => [...allInvoices].reverse().filter(r => r.day >= scope[0].day).map(r => {
      const open = r.amount - r.collected;
      const overdue = open ? Math.max(14 - r.due,0) : 0;
      return [r.id,r.customer,r.product,money(r.amount),money(r.collected),money(open),n(overdue),money(r.amount-r.cost),money((r.amount-r.cost)/r.kg*1000),status(open ? overdue ? "Overdue" : "Open" : "Paid", overdue ? "bad" : open ? "info" : "")];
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
const printButton = document.createElement("button");
printButton.className = "primary print";
printButton.textContent = "Print / PDF";
printButton.onclick = () => window.print();
document.querySelector(".topbar-right").prepend(printButton);
const toggle = document.querySelector("#menu-toggle");
document.querySelector("#brand-icon").innerHTML = icon("brand");
toggle.innerHTML = icon("menu");
let period = 7;
let shift = "all";
let active = "overview";
let query = "";
let sortIndex = -1;
let sortDirection = 1;
const collator = new Intl.Collator("en-IN",{numeric:true,sensitivity:"base"});
function sortValue(value) {
  const text = String(scalar(value)).replace(/[₹,%]/g,"").replace("−","-");
  return Number.isFinite(Number(text)) ? Number(text) : text;
}
let machineView = "rod";
const productionView = {
  ...reports.machines,
  title:"Finished production vs plan",
  description:"Compare finished output with the production target for each day and shift.",
  columns:["Date","Shift","Issued to line kg","Planned output kg","Finished output kg","Physical raw kg","Variance kg","Plan achieved","Scrap kg","Returned kg","WIP change kg"],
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
    options([[1,"14 Dec · 1 day"],[7,"8–14 Dec · 7 days"],[14,"1–14 Dec · 14 days"]],period) + "</select>";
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
  const machineRows = scope.flatMap(d => d.dayShifts).flatMap(s => s.machines);
  const invoices = allInvoices.filter(row => row.day >= scope[0].day);
  const billed = sum(invoices,"amount");
  const shipped = sum(invoices,"kg");
  return [
    ["Closing inventory",tonnes(snapshot.raw+snapshot.wip+snapshot.finished),tonnes(snapshot.raw)+" raw · "+tonnes(snapshot.wip)+" WIP · "+tonnes(snapshot.finished)+" finished","box","","stock"],
    ["Production vs plan",percentage(output,plan),tonnes(output)+" output / "+tonnes(plan)+" planned","trend","","machines","production"],
    ["Rod-breaking output",tonnes(sum(machineRows,"output")),"Across 12 rod-breaking machines","activity","blue","machines"],
    ["Scrap & residues",n(sum(losses,"loss") + sum(losses,"scrap") + sum(byproducts,"ash") + sum(byproducts,"dross"))+" kg","Scale, scrap, zinc ash and zinc dross","waste","amber","zinc"],
    ["Orders at risk",n(openOrders.filter(row => row.status.startsWith("Short")).length),"1,500 kg short across open orders","warn","amber","orders"],
    ["Invoiced sales",lakh(billed),lakh(sum(invoices,"collected"))+" collected against these invoices","cash","blue","finance"],
    ["Gross margin per tonne",shipped ? money((billed-sum(invoices,"cost"))/shipped*1000) : "—","Based on sample production costs","trend","","finance"]
  ];
}

function outputChart(scope) {
  const selected = scope;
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
    '<div class="chart"><div class="axis" aria-hidden="true">' + ticks + '</div><div class="plot-grid">' + columns + '</div><div class="chart-labels chart-days-' + groups.length + '" aria-hidden="true">' +
    groups.map(([label]) => "<span>" + label + "</span>").join("") + "</div></div></div>";
}

function comparison(title, rows, unit, note) {
  const maximum = Math.max(1, ...rows.map(row => Math.abs(row[1])));
  return `<section class="comparison"><h2>${title}</h2>
    ${rows.map(([label, value, detail]) => `<div class="measure">
      <span>${escape(label)}</span><div class="track"><i style="width:${100*Math.abs(value)/maximum}%"></i></div>
      <b>${n(value)} ${unit}</b><small>${escape(detail)}</small></div>`).join("")}
    <p>${escape(note)}</p></section>`;
}

function stockStory(scope) {
  const start = scope[0].opening;
  const close = scope.at(-1).closing;
  const issued = sum(scope,"issued") - sum(scope,"returns");
  const shiftsInPeriod = scope.flatMap(day => day.dayShifts);
  const loss = sum(shiftsInPeriod,"loss") + sum(shiftsInPeriod,"scrap");
  const rows = [
    ["Raw coils",close.raw, start.raw,sum(scope,"receipts"),issued,"received","net issued"],
    ["Work in progress",close.wip,start.wip,issued,sum(scope,"output")+loss,"net issued","output & losses"],
    ["Finished goods",close.finished,start.finished,sum(scope,"output"),sum(scope,"shipped"),"released","shipped"]
  ];
  return `<section class="ledger"><header><h2>Inventory reconciliation</h2><span>Closing balances · 14 Dec 2026</span></header><div class="balances">${rows.map(([name,end,start,added,removed,inLabel,outLabel]) =>
    `<article><span>${name}</span><strong>${n(end)} <small>kg</small></strong><p>${n(start)} opening + ${n(added)} ${inLabel}<br>− ${n(removed)} ${outLabel}</p></article>`).join("")}</div>
    <footer>Production received ${n(issued)} kg net. It released ${n(sum(scope,"output"))} kg and recorded ${n(loss)} kg of mill scale and scrap. Zinc tank movements are tracked separately.</footer></section>`;
}

function insights(scope) {
  const runs = scope.flatMap(day => day.dayShifts).filter(row => shift === "all" || row.shift === shift);
  const invoices = allInvoices.filter(row => row.day >= scope[0].day);
  switch (active) {
    case "stock": return stockStory(scope);
    case "receipts":
      return comparison("Net deliveries by supplier", [1,0].map(parity => {
        const trucks = scope.filter(day => day.receipts && day.day % 2 === parity);
        return [parity ? "Aarav Steel" : "Northern Wire Rod", sum(trucks,"receipts"), trucks.length+" deliveries"];
      }), "kg", "Net weight = loaded truck weight − empty truck weight. Calculated counts use 500 kg per coil. Other counts come from physical checks.");
    case "machines":
      if (machineView === "production") {
        return comparison("Finished output by shift", [...new Set(runs.map(row => row.shift))].map(id => {
          const selected = runs.filter(row => row.shift === id);
          return ["Shift "+id,sum(selected,"output"),percentage(sum(selected,"output"),sum(selected,"plan"))+" of plan"];
        }), "kg", "The table shows how much wire each shift released and how much remained in process.");
      }
      const machines = runs.flatMap(run => run.machines);
      const ranking = [...new Set(machines.map(row => row.id))].map(id => {
        const selected = machines.filter(row => row.id === id);
        return [id,sum(selected,"stop"),n(sum(selected,"output"))+" kg output"];
      }).sort((a,b) => b[1]-a[1]);
      return comparison("Machines with the most downtime",ranking.slice(0,4),"min","Ranked by total minutes stopped across the selected shifts. Search a machine ID below for individual entries.");
    case "wip":
      return comparison("Open lots by time on the floor",furnaceLots.map(row => [row.id,row.age,row.stage+" · "+n(row.size)+" kg"]),"hr","FUR-041 has exceeded the 16-hour review threshold by 3 hours. Check furnace release before scheduling the next lot.");
    case "zinc":
      const tank = scope.map(day => galvanization[day.day-1]);
      const production = scope.flatMap(day => day.dayShifts);
      return comparison("Material collected by type", [["Mill scale",sum(production,"loss"),"Rod breaking"],["Wire scrap",sum(production,"scrap"),"Production"],["Zinc ash",sum(tank,"ash"),"Zinc tank"],["Zinc dross",sum(tank,"dross"),"Zinc tank"]],"kg","Zinc added per tonne measures tank additions. Actual consumption also depends on opening and closing tank stock.");
    case "quality":
      return comparison("Inspection exceptions by product",products.map(product => {
        const rows = quality.filter(row => row.day >= scope[0].day && row.product === product);
        return [product,sum(rows,"held"),rows.length+" inspections"];
      }),"kg","Inspect the diameter on held batches before release. The quantities include hold and rework decisions during the period.");
    case "orders":
      return comparison("Open orders by stock shortfall",openOrders.map(row => [row.id,row.ordered-row.shipped-row.allocated,row.product+" · due "+row.due]),"kg","Shortfall = ordered − shipped − allocated. Open orders are shown as of 14 Dec alongside shipments from the selected period.");
    case "finance":
      return comparison("Outstanding by customer",customers.map(customer => {
        const rows = invoices.filter(row => row.customer === customer);
        const overdue = rows.filter(row => row.due < 14);
        return [customer,sum(rows,"amount")-sum(rows,"collected"),money(sum(overdue,"amount")-sum(overdue,"collected"))+" overdue"];
      }).sort((a,b) => b[1]-a[1]),"₹","Balances cover invoices issued in the selected period. Gross margin uses the sample production cost assigned to each shipment.");
    case "trace":
      return '<div id="journey"></div>';
  }
}

function shipmentStory(row) {
  if (!row) return "";
  const steps = [["Incoming lot",row[8]],["Run",row[5]],["Inspection",row[7]],["Finished lot",row[4]],["Dispatch",row[0]],["Invoice",row[1]]];
  return `<section class="comparison"><h2>${escape(row[2])} · ${escape(row[3])}</h2><div class="journey">${steps.map(([label,id]) =>
    `<div><small>${label}</small><b>${escape(id)}</b></div>`).join("")}</div><p>Showing the first matching shipment. Search any reference below to follow a different lot.</p></section>`;
}

function overview() {
  const scope = scopeFor();
  const cards = metrics(scope).map(([title,value,detail,name,color,target,view]) =>
    '<a class="kpi" href="' + hit(target,"",view) + '"><div class="kpi-head">' + tile(name,color) + escape(title) + icon("right","chevron") +
    '</div><div class="kpi-value">' + escape(value) + '</div><div class="kpi-detail">' + escape(detail) + "</div></a>");
  const alerts = [
    ["SO-348 is short by 800 kg","GI barbed wire · Due 15 Dec", "warn","amber",hit("orders","SO-348")],
    ["Furnace lot FUR-041 is still open","4.2 t in the furnace · Open for 19 hours","clock","amber",hit("wip","FUR-041")],
    ["High scale loss on RB-07","Rod breaking · Review 14 Dec entries","activity","blue",hit("machines","RB-07")]
  ];
  return pageHeading("Plant overview","Factory performance · Period ending 14 Dec 2026") +
    '<section class="kpis" aria-label="Seven owner metrics">' + cards.slice(0,4).join("") + "</section>" + stockStory(scope) + '<div class="panels">' +
    '<section class="panel"><header class="panel-header"><div><h2>Production vs plan</h2><p>' +
    (scope.length === 1 ? "14 Dec, by shift" : "Daily finished output") +
    '</p></div>' + linkText("Production report",hit("machines","","production")) + "</header>" + outputChart(scope) + "</section>" +
    '<section class="panel"><header class="panel-header"><div><h2>Needs attention</h2><p>14 Dec 2026 · Open operational exceptions</p></div></header><div class="alert-list">' +
    alerts.map(([title,detail,name,color,url]) => '<a class="alert-link" href="' + url + '">' + tile(name,color) +
      "<span><strong>" + title + "</strong><small>" + detail + "</small></span>" + icon("right") + "</a>").join("") + "</div></section></div>" +
    '<section class="commercial" aria-label="Commercial performance">' + cards.slice(4).join("") + '</section>' +
    '<section class="panel section-space"><header class="panel-header"><div><h2>Reports</h2><p>Open any report for records and CSV export.</p></div></header><div class="report-links">' +
    Object.entries(reports).map(([id,report]) => '<a class="report-link" href="' + hit(id) + '">' + report.nav + icon("right") + "</a>").join("") + "</div></section>";
}

function renderReport(report) {
  return pageHeading(report.title,report.description,report) + '<section class="summary-strip" aria-label="Report totals">' +
    report.stats(scopeFor(),shift).map(([value,label]) => '<div class="summary-box"><strong>' + escape(value) + "</strong><span>" + escape(label) + "</span></div>").join("") +
    "</section>" + insights(scopeFor()) + '<section class="panel" aria-label="' + escape(report.title) + '"><div class="report-toolbar"><div class="search-box">' + icon("search") +
    '<input class="control" id="report-search" type="search" aria-label="Search this report" placeholder="' + escape(report.search || "Filter table records") +
    '" value="' + escape(query) + '"></div><button class="primary" id="export" type="button">' + icon("down") + 'Export CSV</button></div>' +
    '<div class="table-scroll" tabindex="0" aria-label="Scrollable report table"><table><thead><tr>' + report.columns.map((col,index) => '<th scope="col"><button data-column="'+index+'">' + escape(col) + "</button></th>").join("") +
    '</tr></thead><tbody id="report-rows"></tbody></table></div><div class="table-footer" id="table-footer" aria-live="polite"></div></section>';
}

const scalar = value => typeof value === "object" ? value.value : value;
function visibleRows() {
  const report = currentReport();
  const rows = report.data(scopeFor(),shift);
  if (sortIndex >= 0) {
    rows.sort((left,right) => {
      const a = sortValue(left[sortIndex]);
      const b = sortValue(right[sortIndex]);
      const result = typeof a === "number" && typeof b === "number" ? a-b : collator.compare(a,b);
      return result * sortDirection;
    });
  }
  const needle = query.toLowerCase().trim();
  return {total:rows.length, rows:needle ? rows.filter(row => row.some(value => String(scalar(value)).toLowerCase().includes(needle))) : rows};
}

function updateRows() {
  const report = currentReport();
  const {rows,total} = visibleRows();
  const summary = document.querySelector(".paper");
  summary.dataset.search = query ? " · Filtered records: " + query : "";
  main.querySelectorAll("th").forEach((heading,index) => {
    if (index === sortIndex) heading.setAttribute("aria-sort",sortDirection === 1 ? "ascending" : "descending");
    else heading.removeAttribute("aria-sort");
  });
  if (active === "trace") document.querySelector("#journey").innerHTML = shipmentStory(rows[0]);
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
  saveCSV(csv,"triveni-" + active + "-sample.csv");
}

function saveCSV(csv,filename) {
  const url = URL.createObjectURL(new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"}));
  const download = document.createElement("a");
  download.href = url;
  download.download = filename;
  document.body.append(download);
  download.click();
  download.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const dedicatedRole = document.body.dataset.role;
const desks = {
  inwards: ["Inwards entry", "cart", "Enter customer orders"],
  guard: ["Guard", "truck", "Register trucks, weigh coils and record exits"],
  manager: ["Factory manager", "grid", "Issue coils, record production and close shifts"],
  shipping: ["Dispatch", "truck", "Send goods, create invoices and record payments"],
  owner: ["Owner reports", "trend", "Track inventory, order fulfilment and payments"]
};
const storeKey = "triveni.operations.v1";
const readLog = () => JSON.parse(localStorage.getItem(storeKey) || "[]");
const productNames = [...products,"Stay wire","Stranded wire","MS straight rod / coil","Wire rod","Nails"];
const stages = ["Rod breaking","Wire drawing","Furnace","Redrawing","Galvanization","Conversion","Packing"];
const round = value => Math.round(value * 1000) / 1000;
const kg = value => n(round(value)) + " kg";
const amountText = value => "₹" + n(Math.round(value*100)/100);
const quantity = (key,label) => [key,label,"number"];
const zeroField = (key,label) => [key,label,"zero"];
const selectRows = (rows,label) => rows.map(row => [row.id,row.id+" · "+label(row)]);
const actions = {
  close:["manager","Shift count","SC"],
  gate:["guard","Truck arrival","GT"],
  exit:["guard","Truck exit","EX"],
  receive:["guard","Receive coils","GR"],
  issue:["manager","Issue to production","WO"],
  back:["manager","Return unused wire","RT"],
  run:["manager","Production entry","PR"],
  inspect:["manager","Quality decision","QC"],
  order:["inwards","Customer order","SO"],
  ship:["shipping","Dispatch stock","DS"],
  bill:["shipping","Create invoice","IN"],
  pay:["shipping","Record payment","PY"]
};

const routeStages = ["Rod breaking","Wire drawing","Furnace","Redrawing","Galvanization","Conversion"];
const residues = {loss:"Mill scale",scrap:"Scrap",ash:"Zinc ash",dross:"Zinc dross"};
const itemCodes = Object.fromEntries([...productNames,...Object.values(residues)].map((name,i)=>[name,
  ["72172010","73130020","73142010","72171010","73141910","73121030","72179099","72131090","73170019","26190090","72044900","26201900","26201900"][i]]));
const flow = [
 ["Start production",["issue","Issue coils to production"],["back","Return unused wire"]],
 ["Make wire",["s0","Rod breaking"],["s1","Wire drawing"],["s2","Furnace lot"],["s3","Redrawing · optional"],["s4","Zinc coating"],["s5","Other product work"]],
 ["Finish shift",["inspect","Final quantity"],["close","Shift closing"],["records","Stock and past entries"]]
];
const steps=flow.flatMap(group=>group.slice(1));
const stepType=id=>/^s\d$/.test(id)?"run":id;
function canProcess(r,stage){
  if(r.state==="Hold") return false;
  if(r.state==="Rework") return stage===r.stage;
  if(r.product!=="GI wire") return stage==="Conversion";
  return ({"Rod breaking":[undefined],"Wire drawing":["Rod breaking"],Furnace:["Wire drawing"],Redrawing:["Furnace"],Galvanization:["Furnace","Redrawing"]}[stage]||[]).includes(r.stage);
}
const readyForCheck=r=>r.type==="run" && r.state!=="Rework" && (r.product!=="GI wire" || r.stage==="Galvanization");
const choiceLabel=r=>[r.product,r.spec,r.tag||r.furnaceLot,r.plan,kg(r.left)].filter(Boolean).join(" · ");
function guideFields(id,b){
  const type=stepType(id);
  if(type==="close") return [["shift","Shift",shifts],zeroField("actual","Wire on floor, including held wire (kg)")];
  const fields=entryFields(type,b);
  const field=name=>fields.find(f=>f[0]===name);
  if(type==="issue") return [["plan","Customer order",selectRows(b.open(b.orders).filter(o=>productNames.includes(o.product)),o=>o.customer+" · "+choiceLabel(o))],field("receipt"),field("weight")];
  if(type==="run"){
    const stage=routeStages[Number(id[1])];
    const rows=b.wip.filter(r=>canProcess(r,stage));
    return [["source","Choose wire",selectRows(rows,choiceLabel)],["stage","Step",[stage]],
      id==="s0"?["machine","Machine",Array.from({length:12},(_,i)=>"RB-"+String(i+1).padStart(2,"0"))]:field("machine"),
      field("shift"),...(id==="s2"?[["furnaceLot","Furnace lot number"]]:[]),
      ...(["s1","s3"].includes(id)?[["size","Wire size after drawing (mm)","number"]]:[]),
      field("input"),...(id==="s4"?[field("zinc"),field("coating"),["tag","Output coil tag(s)"]]:[]),
      field("weight"),field("loss"),field("scrap"),...(id==="s4"?[field("ash"),field("dross")]:[]),field("stop")];
  }
  if(type==="inspect") return [["batch","Finished lot",selectRows(b.wip.filter(readyForCheck),r=>choiceLabel(r)+" · "+r.state)],quantity("finalKg","Final weight (kg)"),field("decision"),field("note"),zeroField("packs","Number of packs"),zeroField("feet","Length (feet, if used)")];
  if(type==="ship") field("stock")[2]=selectRows(b.finished,choiceLabel);
  return fields;
}
function managerGuide(b,log){
  const requested=new URLSearchParams(location.hash.split("?")[1]).get("entry");
  const current=steps.find(([key])=>key===requested);
  const link=id=>"#manager?entry="+id;
  const missing=id=>guideFields(id,b).find(f=>Array.isArray(f[2])&&!f[2].length);
  const hints={issue:"Add an order and receive coils first.",receive:"Register an inward truck first.",s0:"Issue GI wire stock first.",s1:"Finish rod breaking first.",s2:"Finish drawing first. Use the same lot number for coils heated together.",s3:"Use furnace output only if the wire needs a smaller size.",s4:"Choose wire from the furnace or redrawing.",s5:"Choose a non-GI-wire order issued to production.",inspect:"Choose completed wire. Release only after packing.",ship:"You need an outward truck, an open order and released stock.",exit:"Weigh the truck or send goods first.",bill:"Send goods first.",pay:"Save an invoice first.",back:"Only unused wire can go back.",close:"Count all wire still in production."};
  nav.innerHTML='<a class="nav-link" href="#manager">All steps</a><a class="nav-link" href="'+link("records")+'">Stock and past entries</a>';
  main.classList.add("guided");
  const records=current?.[0]==="records";
  const home='<a class="all-steps" href="#manager">← All steps</a>';
  if(records){main.insertAdjacentHTML("afterbegin",home);return}
  if(!current){
    main.innerHTML='<h1>What did you do?</h1><p>Choose one step to record it.</p>'+flow.map(([title,...items],i)=>
      '<section class="phase"><h2>'+ (i+1)+' · '+title+'</h2><div>'+items.map(([id,label])=>{
        const wait=id!=="records"&&missing(id);
        return '<a href="'+link(id)+'" class="'+(wait?"waiting":"")+'"><strong>'+label+'</strong><span>'+(wait?"Waiting":"Open →")+'</span></a>';
      }).join("")+'</div></section>').join("");
    return;
  }
  const [id,label]=current,type=stepType(id);
  const wait=missing(id);
  const fields=guideFields(id,b);
  const extra=id==="close"?"Expected on floor · "+kg(sum(b.wip,"left")):id==="s2"?"Use one furnace lot number for all coils heated together.":id==="s4"?"Enter zinc added to the tank separately from zinc on the wire.":id==="inspect"?"Release = packed and ready. Hold = keep aside. Rework = process again.":"";
  main.innerHTML=home+'<section class="panel entry"><h1>'+label+'</h1><p>'+extra+'</p>'+
    (wait?'<p class="saved">'+(hints[id]||"Complete the earlier step.")+'</p>':
    '<form id="posting" data-step="'+id+'" data-type="'+type+'" data-version="'+log.length+'"><div class="fields">'+
    [["operator","Your name"],...fields].filter(f=>f[0]!=="stage").map(fieldMarkup).join("")+
    (type==="run"?'<input type="hidden" name="stage" value="'+routeStages[Number(id[1])]+'">':"")+
    '</div><output id="calculation"></output><p id="feedback" role="alert"></p><button class="primary">Save entry</button></form>')+'</section>';
  const form=main.querySelector("form");
  if(!form)return;
  for(const select of form.querySelectorAll("select")) if(select.options.length===2)select.selectedIndex=1;
  for(const input of form.querySelectorAll('input[type="number"]')){
    input.addEventListener("focus",()=>input.select());
  }
  if(type==="inspect"){
    const batch=form.elements.batch;
    const fill=()=>form.elements.finalKg.value=b.wip.find(r=>r.id===batch.value)?.left||"";
    batch.oninput=fill;fill();
  }
  if(type==="run"){
    const source=form.elements.source;
    const prefill=()=>form.elements.input.value=b.wip.find(r=>r.id===source.value)?.left||"";
    source.addEventListener("input",prefill);prefill();
  }
  if(type==="bill")form.onchange=()=>{
    const r=b.dispatches.find(r=>r.id===form.elements.dispatch.value);
    form.querySelector("output").textContent=r?"HSN "+(itemCodes[r.product]||"Check code")+" · "+r.weight/1000+" MTS · "+amountText(r.amount):"";
  };
  if(type==="bill")form.onchange();
}

function balances(log) {
  const of = type => log.filter(row => row.type === type);
  const used = (field,id,key="weight") => sum(log.filter(row => row[field] === id),key);
  const gates = of("gate").filter(row => !of("exit").some(exit => exit.vehicle === row.id));
  const pending = gates.filter(row => !log.some(entry => entry.truck === row.id));
  const raw = of("receive").map(row => ({...row,left:round(row.weight-used("receipt",row.id)+sum(of("back").filter(ret => ret.origin === row.id),"weight"))}));
  const lots = log.filter(row => row.type === "issue" || row.type === "run").map(row => {
    const latest = of("inspect").filter(check => check.batch === row.id).at(-1);
    const state = latest?.decision || (row.type === "issue" ? "Issued" : "In process");
    return {...row,state,left:round(row.weight-used("source",row.id,"input")-used("stock",row.id))};
  });
  const orders = of("order").map(row => ({...row,left:round(row.weight-used("order",row.id))}));
  const bills = of("bill").map(row => ({...row,left:round(row.amount-used("invoice",row.id,"amount"))}));
  const dispatches = of("ship").filter(row => !of("bill").some(bill => bill.dispatch === row.id));
  const open = rows => rows.filter(row => row.left > 0);
  const finished = open(lots).filter(row => row.state === "Release");
  for(const row of of("run")) for(const [key,product] of Object.entries(residues)){
    const id=row.id+"-"+key;
    const left=round((row[key]||0)-used("stock",id));
    if(left>0) finished.push({id,left,origin:row.id,product,spec:"Bulk",state:"Release",stage:"By-product"});
  }
  const wip = open(lots).filter(row => row.state !== "Release");
  return {of,gates,pending,raw:open(raw),finished,wip,orders,bills,dispatches,open};
}

function entryFields(type,b) {
  const lots = rows => selectRows(rows,row => [row.product,row.stage,kg(row.left)].filter(Boolean).join(" · "));
  const vehicles = direction => selectRows(b.pending.filter(row => row.direction === direction),row => row.number);
  const product = ["product","Product",type==="order"?Object.keys(itemCodes):productNames];
  const weight = quantity("weight","Quantity (kg)");
  const spec = ["spec","Size / specification"];
  switch(type) {
    case "gate": return [["direction","Movement",["Inward","Outward"]],["number","Vehicle number"],["driver","Driver name"],["party","Supplier / transporter"],["reference","Challan / gate reference"]];
    case "exit": return [["vehicle","Processed vehicle",selectRows(b.gates.filter(g => !b.pending.includes(g)),g => g.number)],["note","Exit remarks"]];
    case "receive": return [["truck","Inward truck",vehicles("Inward")],["lot","Supplier lot"],quantity("loaded","Loaded truck (kg)"),quantity("empty","Empty truck (kg)"),quantity("coil","Standard coil weight (kg)"),["count","Actual coil count, if known","count"]];
    case "issue": return [["receipt","Available receipt",selectRows(b.raw,r=>r.lot+" · "+kg(r.left))],product,spec,weight];
    case "back": return [["source","Unused issue",lots(b.wip.filter(r=>r.type==="issue"))],quantity("input","Returned weight (kg)")];
    case "run": return [["source","Input lot",lots(b.wip.filter(r=>r.state!=="Hold"))],["stage","Operation",stages],["machine","Machine / line"],["shift","Shift",shifts],quantity("input","Wire consumed (kg)"),quantity("weight","Output (kg)"),zeroField("loss","Scale loss (kg)"),zeroField("scrap","Wire scrap (kg)"),zeroField("zinc","Zinc added to tank (kg)"),zeroField("coating","Zinc on wire (kg)"),zeroField("ash","Zinc ash (kg)"),zeroField("dross","Zinc dross (kg)"),zeroField("stop","Downtime (min)")];
    case "inspect": return [["batch","Output lot",lots(b.wip.filter(r=>!r.plan?r.type==="run" && r.state!=="Rework":readyForCheck(r)))],["decision","Decision",["Release","Hold","Rework"]],["note","Inspection result / reason"]];
    case "order": return [["customer","Customer"],product,spec,weight,quantity("rate","Rate per kg (₹)"),["due","Delivery date","date"]];
    case "ship": return [["truck","Outward truck",vehicles("Outward")],["order","Open order",selectRows(b.open(b.orders),o=>o.customer+" · "+o.product+" · "+o.spec+" · "+kg(o.left))],["stock","Released lot",selectRows(b.finished,r=>r.product+" · "+r.spec+" · "+kg(r.left))],weight,["note","Delivery note"]];
    case "bill": return [["dispatch","Unbilled dispatch",selectRows(b.dispatches,r=>r.customer+" · "+amountText(r.amount))],["reference","Invoice number"],["due","Payment due","date"]];
    case "pay": return [["invoice","Outstanding invoice",selectRows(b.open(b.bills),r=>r.reference+" · "+r.customer+" · "+amountText(r.left))],quantity("amount","Amount received (₹)"),["reference","Payment reference"]];
  }
}

function postEntry(log,type,values,step) {
  const b = balances(log);
  const row = {type,id:actions[type][2]+"-"+String(log.length+1).padStart(4,"0"),time:new Date().toISOString(),operator:values.operator.trim()};
  const requireValue = (valid,message) => { if (!valid) throw new Error(message); };
  requireValue(row.operator,"Enter the name of the person posting.");
  for (const [key,label,kind] of (step?guideFields(step,b):entryFields(type,b))) {
    const value = values[key]?.trim();
    if (kind==="count" && !value) continue;
    if(kind==="zero" && !value){row[key]=0;continue;}
    requireValue(value,"Complete "+label+".");
    if (Array.isArray(kind)) requireValue(kind.some(option=>(Array.isArray(option)?option[0]:option)===value),"This selection is unavailable. Refresh the workspace.");
    row[key] = ["number","zero","count"].includes(kind) ? Number(value) : value;
  }
  const find = id => log.find(record=>record.id===id);
  if(type==="close"){
    row.expected=round(sum(b.wip,"left"));
    row.difference=round(row.actual-row.expected);
  }
  if(type==="order" && Object.values(residues).includes(row.product)) row.spec="Bulk";
  if(type==="issue" && step){
    const order=find(row.plan);
    row.product=order.product;
    row.spec=order.spec;
  }
  if(type==="inspect" && step && row.finalKg!==b.wip.find(r=>r.id===row.batch).left) throw new Error("Weight must match the lot. Check the scale and the selected lot.");
  if(type==="inspect" && step && row.decision==="Release") requireValue(Number.isInteger(row.packs)&&row.packs>0,"Enter the number of packs before release.");
  if (type==="gate") {
    row.number = row.number.toUpperCase().replace(/\s/g,"");
    requireValue(!b.gates.some(g=>g.number===row.number),"This vehicle is already inside the gate.");
  }
  if (type==="receive") {
    row.weight=round(row.loaded-row.empty);
    requireValue(row.weight>0,"Loaded weight must exceed empty weight.");
    row.method=row.count?"Counted":"Calculated";
    row.count ||= row.weight/row.coil;
    requireValue(Number.isInteger(row.count),"Enter the physical count for unequal coil weights.");
  }
  if (type==="issue") requireValue(row.weight<=b.raw.find(r=>r.id===row.receipt).left,"Insufficient raw stock.");
  if (type==="run" || type==="back") {
    const source=b.wip.find(r=>r.id===row.source);
    requireValue(row.input<=source.left,"The input exceeds this lot’s remaining weight.");
    if(source.plan) row.plan=source.plan;
    if(type==="run"){
      if(source.plan || step) requireValue(canProcess(source,row.stage),"Choose the next step for this wire.");
      for(const key of ["coating","ash","dross","zinc"]) row[key]??=0;
    }
    row.origin=source.receipt || source.origin;
    row.product=source.product;
    row.spec=source.spec;
    if (type==="back") row.weight=row.input;
    else {
      requireValue(row.stage==="Galvanization" || !(row.coating+row.zinc+row.ash+row.dross),"Record zinc movements at galvanization.");
      requireValue(round(row.input+row.coating-row.weight-row.loss-row.scrap)===0,"Balance wire input plus coating against output, scale loss and scrap.");
    }
  }
  if (type==="ship") {
    const order=b.orders.find(r=>r.id===row.order);
    const stock=b.finished.find(r=>r.id===row.stock);
    requireValue(!stock.plan||stock.plan===order.id,"Choose wire made for this order.");
    requireValue(stock.product===order.product && stock.spec.toLowerCase()===order.spec.toLowerCase(),"Select stock matching the ordered product and size.");
    requireValue(row.weight<=Math.min(order.left,stock.left),"Quantity exceeds available stock or remaining order.");
    row.customer=order.customer;
    row.product=order.product;
    row.amount=Math.round(row.weight*order.rate*100)/100;
  }
  if (type==="bill") {
    requireValue(!b.bills.some(r=>r.reference===row.reference),"This invoice number is already in use.");
    const shipment=find(row.dispatch);
    row.hsn=itemCodes[shipment.product]||"Check code";
    row.mts=shipment.weight/1000;
    row.customer=shipment.customer;
    row.amount=shipment.amount;
  }
  if (type==="pay") {
    requireValue(!b.of("pay").some(r=>r.reference===row.reference),"This payment reference is already in use.");
    requireValue(row.amount<=b.bills.find(r=>r.id===row.invoice).left,"Payment exceeds the outstanding amount.");
  }
  return row;
}

function fieldMarkup([key,label,kind="text"]) {
  const numeric=["number","zero","count"].includes(kind);
  const attributes='class="control" name="'+key+'" '+(kind==="count"?"":"required");
  let control;
  if (Array.isArray(kind)) {
    control='<select '+attributes+'><option value="">'+(kind.length?"Select…":"No eligible records")+'</option>'+kind.map(item=>{
      const [id,name]=Array.isArray(item)?item:[item,item];
      return '<option value="'+escape(id)+'">'+escape(name)+'</option>';
    }).join("")+'</select>';
  } else {
    const step=kind==="count"?1:["rate","amount"].includes(key)?0.01:0.001;
    control='<input '+attributes+' type="'+(numeric?"number":kind)+'" maxlength="80"'+(numeric?' step="'+step+'" min="'+(kind==="zero"?0:step)+'" max="999999999"':"")+(kind==="zero"?' value="0"':"")+'>';
  }
  return '<label>'+escape(label)+control+'</label>';
}

function deskTable(title,headers,rows) {
  return `<section class="panel desk-table"><header class="panel-header"><h2>${title}</h2><span>${rows.length} records</span></header><div class="table-scroll"><table><thead><tr>${headers.map(h=>"<th>"+h+"</th>").join("")}</tr></thead><tbody>${rows.map(row=>"<tr>"+row.map(value=>"<td>"+escape(value)+"</td>").join("")+"</tr>").join("") || '<tr><td colspan="'+headers.length+'">No entries yet</td></tr>'}</tbody></table></div></section>`;
}

function ownerDownloads(log) {
  const panel=document.createElement("section");
  panel.className="panel entry downloads";
  main.querySelector(".summary-strip").after(panel);
  const day=date=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");
  const today=day(new Date());
  panel.innerHTML=`<h2>Download reports</h2>
    <div class="fields"><label>Report<select id="report-kind"></select></label>
    <label>Include entries through<input type="date" id="through" max="${today}" value="${today}" required></label></div>
    <div class="download-actions"><button class="primary">Download CSV</button><button class="primary">Print / Save PDF</button></div>
    <p class="report-note">Includes all saved entries up to this date in this browser. The dashboard below shows current balances.</p>
    <div id="report-preview" aria-live="polite"></div>`;
  const kind=panel.querySelector("select"),date=panel.querySelector("input");
  const [csv,pdf]=panel.querySelectorAll("button");
  const preview=panel.querySelector("#report-preview");
  let sheet;
  function refresh(){
    csv.disabled=pdf.disabled=true;
    if(!date.validity.valid){preview.textContent="Choose a date up to today.";return;}
    const history=log.filter(r=>day(new Date(r.time))<=date.value);
    const b=balances(history);
    const find=id=>history.find(r=>r.id===id)||{};
    const rows=(type,fields)=>b.of(type).map(r=>[day(new Date(r.time)),r.id,...fields(r),r.operator]);
    const detail=(title,type,columns,fields)=>[title,["Date","ID",...columns,"Entered by"],rows(type,fields)];
    const total=(list,key="left")=>round(sum(list,key));
    const sheets=[
      ["Factory summary",["Measure","Value","Unit"],[
        ["Coils received",total(b.of("receive"),"weight"),"kg"],
        ["Issued to production",total(b.of("issue"),"weight"),"kg"],
        ["Returned to stores",total(b.of("back"),"weight"),"kg"],
        ["Raw stock",total(b.raw),"kg"],["In production and held",total(b.wip),"kg"],
        ["Finished stock",total(b.finished.filter(r=>r.stage!=="By-product")),"kg"],
        ["By-products",total(b.finished.filter(r=>r.stage==="By-product")),"kg"],
        ["Vehicles inside",b.gates.length,"vehicles"],["Dispatched",total(b.of("ship"),"weight"),"kg"],
        ["Invoiced",total(b.bills,"amount"),"INR"],["Payments received",total(b.of("pay"),"amount"),"INR"],["Outstanding",total(b.bills),"INR"]]],
      ["Stock by lot",["Lot","Origin","Product","Size","Stage","Status","Balance kg"],[...b.raw,...b.wip,...b.finished].map(r=>[r.id,r.origin||r.receipt||r.lot,r.product||"Wire rod",r.spec,r.stage||"Stores",r.state||"Raw",r.left])],
      detail("Truck register","gate",["Vehicle","Direction","Driver","Party","Reference","Status"],r=>[r.number,r.direction,r.driver,r.party,r.reference,b.gates.includes(r)?"Inside":"Exited"]),
      detail("Coil receipts","receive",["Truck","Supplier lot","Loaded kg","Empty kg","Net kg","Coils"],r=>[find(r.truck).number,r.lot,r.loaded,r.empty,r.weight,r.count]),
      detail("Production runs","run",["Shift","Machine","Stage","Source","Input kg","Coating kg","Output kg","Scale kg","Scrap kg","Stop min"],r=>[r.shift,r.machine,r.stage,r.source,r.input,r.coating,r.weight,r.loss,r.scrap,r.stop]),
      detail("Zinc usage","run",["Stage","Tank addition kg","On wire kg","Ash kg","Dross kg"],r=>[r.stage,r.zinc,r.coating,r.ash,r.dross]),
      detail("Final quantities","inspect",["Lot","Product","Decision","Weight kg","Packs","Feet"],r=>[r.batch,find(r.batch).product,r.decision,r.finalKg??find(r.batch).weight,r.packs,r.feet]),
      detail("Shift closing","close",["Shift","Expected kg","Actual kg","Difference kg"],r=>[r.shift,r.expected,r.actual,r.difference]),
      ["Customer orders",["Order","Customer","Product","Size","Due","Ordered kg","Pending kg","INR per kg"],b.orders.map(r=>[r.id,r.customer,r.product,r.spec,r.due,r.weight,r.left,r.rate])],
      detail("Dispatches","ship",["Order","Customer","Product","Lot","Vehicle","Sent kg","Value INR"],r=>[r.order,r.customer,r.product,r.stock,find(r.truck).number,r.weight,r.amount]),
      ["Invoices and receivables",["Invoice","Dispatch","Customer","Due","Billed INR","Paid INR","Outstanding INR"],b.bills.map(r=>[r.reference,r.dispatch,r.customer,r.due,r.amount,round(r.amount-r.left),r.left])],
      detail("Payments","pay",["Invoice","Customer","Reference","Received INR"],r=>[find(r.invoice).reference,find(r.invoice).customer,r.reference,r.amount])
    ];
    if(!kind.length) sheets.forEach(([title],i)=>kind.add(new Option(title,i)));
    const [title,headers,data]=sheets[kind.selectedIndex];
    sheet=[headers,...data];
    preview.innerHTML='<div class="report-stamp">Triveni Wires · Local records through '+escape(date.value)+'</div>'+deskTable(title,headers,data.map(row=>row.map(v=>v??"—")));
    csv.disabled=pdf.disabled=!history.length||!data.length;
    if(!history.length)preview.textContent="No factory entries saved through this date.";
  }
  kind.onchange=date.onchange=refresh;
  refresh();
  csv.onclick=()=>{
    const quote=value=>{
      let text=String(value??"");
      if(typeof value==="string" && /^\s*[=+@-]/.test(text))text="'"+text;
      return '"'+text.replaceAll('"','""')+'"';
    };
    const file=kind.selectedOptions[0].text.toLowerCase().replaceAll(" ","-");
    saveCSV(sheet.map(row=>row.map(quote).join(",")).join("\r\n"),"triveni-"+file+"-through-"+date.value+".csv");
  };
  pdf.onclick=()=>{
    document.body.classList.add("print-selection");
    try {window.print();} finally {document.body.classList.remove("print-selection");}
  };
}

function operations(role) {
  const log=readLog();
  const b=balances(log);
  const allowed=Object.keys(actions).filter(key=>actions[key][0]===role);
  const requested=new URLSearchParams(location.hash.split("?")[1]).get("entry");
  const type=allowed.includes(requested)?requested:allowed[0];
  const totals=[
    ["Raw coils",kg(sum(b.raw,"left"))],["In production & held",kg(sum(b.wip,"left"))],
    ["Finished stock",kg(sum(b.finished.filter(r=>r.stage!=="By-product"),"left"))],["By-products",kg(sum(b.finished.filter(r=>r.stage==="By-product"),"left"))],["Inside gate",b.gates.length],
    ["Dispatched",kg(sum(b.of("ship"),"weight"))],["Outstanding",amountText(sum(b.bills,"left"))]
  ];
  const navItem=([key,[name,symbol]])=>'<a class="nav-link" href="#'+key+'" '+(role===key?'aria-current="page"':'')+'>'+icon(symbol)+name+'</a>';
  nav.innerHTML=Object.entries(desks).map(navItem).join("")+'<div class="nav-label">Sample data</div><a class="nav-link" href="#overview">'+icon("grid")+'Demo dashboard</a>';
  if (dedicatedRole) {
    document.querySelector(".brand small").textContent=desks[role][0];
    nav.innerHTML='<div class="nav-label">'+desks[role][0]+'</div>'+
      allowed.map(key=>'<a class="nav-link" href="#'+role+'?entry='+key+'" '+(key===type?'aria-current="page"':'')+'>'+icon(desks[actions[key][0]][1])+actions[key][1]+'</a>').join("")+
      '<div class="nav-label">Records</div>'+
      '<div id="record-links"></div>';
  }
  document.querySelector("#breadcrumb").textContent="Factory workspace / "+desks[role][0];
  document.title="Triveni Wires · "+desks[role][0];
  const manager=role==="manager" || role==="owner";
  const summary=manager?'<section class="summary-strip">'+totals.filter(([name])=>role==="owner"||!["Outstanding","Inside gate","Dispatched"].includes(name)).map(([name,value])=>'<div class="summary-box"><span>'+name+'</span><strong>'+value+'</strong></div>').join("")+'</section>':"";
  let content="";
  if(type && role!=="manager") {
    content='<div class="entry-tabs">'+allowed.map(key=>'<a href="#'+role+'?entry='+key+'" '+(key===type?'aria-current="page"':'')+'>'+actions[key][1]+'</a>').join("")+'</div>';
    const fields=entryFields(type,b);
    const missing=fields.find(([, ,kind])=>Array.isArray(kind) && !kind.length);
    content+=`<section class="panel entry"><h2>${actions[type][1]}</h2><form id="posting" data-type="${type}" data-version="${log.length}">
      <div class="fields">${[["operator","Entered by"],...fields].map(fieldMarkup).join("")}</div>
      <output id="calculation"></output><p id="feedback" role="alert">${missing?"Waiting for an eligible record · "+missing[1]:""}</p>
      <button type="submit" class="primary" ${missing?"disabled":""}>Save ${actions[type][1].toLowerCase()}</button>
      </form></section>`;
  }
  if(manager) {
    const production=b.of("run");
    content+=deskTable("Production by stage",["Operation","Wire in","Output","Scale","Scrap","Downtime"],stages.filter(stage=>production.some(row=>row.stage===stage)).map(stage=>{
      const rows=production.filter(row=>row.stage===stage);
      return [stage,kg(sum(rows,"input")),kg(sum(rows,"weight")),kg(sum(rows,"loss")),kg(sum(rows,"scrap")),sum(rows,"stop")+" min"];
    }));
  }
  if(manager || role==="guard") content+=deskTable("Vehicles inside",["Gate pass","Vehicle","Movement","Driver","Status"],b.gates.map(r=>[r.id,r.number,r.direction,r.driver,b.pending.includes(r)?"Awaiting processing":"Ready for exit"]));
  if(manager) content+=deskTable("Available lots",["Lot","Origin","Product","Stage","Status","Balance"],[...b.raw,...b.wip,...b.finished].map(r=>[r.id,r.origin||r.receipt||r.lot,r.product||"Wire rod",r.stage||"Stores",r.state||"Raw",kg(r.left)]));
  if(manager || ["inwards","shipping"].includes(role)) content+=deskTable("Order fulfilment",["Order","Customer","Product","Size","Due","Ordered","Pending"],b.orders.map(r=>[r.id,r.customer,r.product,r.spec,r.due,kg(r.weight),kg(r.left)]));
  if(role==="owner" || role==="shipping") content+=deskTable("Receivables",["Invoice","Customer","Due","Invoiced","Outstanding"],b.bills.map(r=>[r.reference,r.customer,r.due,amountText(r.amount),amountText(r.left)]));
  const records=log.filter(row=>role==="owner" || allowed.includes(row.type)).reverse();
  main.innerHTML=`<div class="page-heading"><div><h1>${desks[role][0]}</h1><p>${desks[role][2]}</p></div><span class="sample">Local demo · This browser only</span></div>
    ${summary}${content}<section class="panel entry"><h2>Entry history</h2>
    <input class="control" id="log-search" type="search" placeholder="Search entries" aria-label="Search entries">
    ${records.map(row=>`<details><summary>${escape(row.id)} · ${actions[row.type][1]} · ${escape(row.operator)} · ${new Date(row.time).toLocaleString("en-IN")}</summary><dl>${Object.entries(row).slice(4).map(([key,value])=>'<dt>'+escape(key)+'</dt><dd>'+escape(value)+'</dd>').join("")}</dl></details>`).join("")||"<p>No entries yet</p>"}</section>`;
  if (dedicatedRole) {
    const links=nav.querySelector("#record-links");
    for(const heading of main.querySelectorAll(".desk-table h2, .entry:last-child h2")){
      const button=document.createElement("button");
      button.className="nav-link record-jump";
      button.textContent=heading.textContent;
      button.onclick=()=>{
        sidebar.classList.remove("open");
        toggle.setAttribute("aria-expanded","false");
        heading.scrollIntoView({block:"start"});
      };
      links.append(button);
    }
  }
  if(role==="owner") ownerDownloads(log);
  if(role==="manager") {
    managerGuide(b,log);
    if(!dedicatedRole)nav.insertAdjacentHTML("beforeend",'<a class="nav-link" href="#overview">Dashboard</a>');
  }
  const form=main.querySelector("#posting");
  if(form) {
    form.elements.operator.value=sessionStorage.getItem("operator-"+role)||"";
    const update=()=>{
      const data=Object.fromEntries(new FormData(form));
      const output=form.querySelector("output");
      if(type==="bill"){
        const shipment=b.dispatches.find(r=>r.id===data.dispatch);
        output.textContent=shipment?"HSN "+(itemCodes[shipment.product]||"Check code")+" · "+shipment.weight/1000+" MTS · "+amountText(shipment.amount):"";
      }
      if(type==="receive" && data.loaded && data.empty) {
        const net=data.loaded-data.empty;
        output.textContent="Net weight "+kg(net)+(data.coil?" · "+n(net/data.coil)+" standard coils":"");
      }
      if(type==="run") {
        const diff=round(Number(data.input)+Number(data.coating||0)-data.weight-data.loss-data.scrap);
        output.textContent=diff===0?"Weights match":diff>0?kg(diff)+" still to record":"Output and losses are "+kg(-diff)+" too high";
      }
      if(type==="order") output.textContent="Order value "+amountText(data.weight*data.rate);
      if(type==="run" && data.stage==="Rod breaking") {
        form.elements.machine.placeholder="RB-01 to RB-12";
        form.elements.machine.pattern="RB-(0[1-9]|1[0-2])";
        form.elements.machine.title="Use RB-01 through RB-12";
      } else if(type==="run") {
        form.elements.machine.removeAttribute("pattern");
        form.elements.machine.placeholder="Line or furnace ID";
      }
    };
    if(type==="order"){
      const product=form.elements.product;
      product.onchange=()=>{
        const bulk=Object.values(residues).includes(product.value);
        form.elements.spec.readOnly=bulk;
        if(bulk)form.elements.spec.value="Bulk";
        else if(form.elements.spec.value==="Bulk")form.elements.spec.value="";
      };
    }
    form.oninput=update;
    update();
  }
  if(!main.querySelector("#log-search"))return;
  main.querySelector("#log-search").oninput=event=>{
    for(const detail of main.querySelectorAll("details")) detail.hidden=!detail.textContent.toLowerCase().includes(event.target.value.trim().toLowerCase());
  };
}

main.addEventListener("submit",async event=>{
  event.preventDefault();
  const form=event.target;
  const submit=form.querySelector("button");
  if(submit.disabled) return;
  submit.disabled=true;
  const save=()=>{
    const log=readLog();
    if(log.length!==Number(form.dataset.version)) throw new Error("Another entry was saved. Reload to check the updated balances.");
    const row=postEntry(log,form.dataset.type,Object.fromEntries(new FormData(form)),form.dataset.step);
    localStorage.setItem(storeKey,JSON.stringify([...log,row]));
    return row;
  };
  try {
    const row=navigator.locks?await navigator.locks.request(storeKey,save):save();
    sessionStorage.setItem("operator-"+active,row.operator);
    if(active==="manager"){
      const next=({issue:row.product==="GI wire"?["s0"]:["s5"],s0:["s1"],s1:["s2"],s2:["s4","s3"],s3:["s4"],s4:["inspect"],s5:["inspect"],inspect:["close"]})[form.dataset.step]||[];
      history.replaceState(null,"","#manager");
      operations(active);
      main.insertAdjacentHTML("afterbegin",'<p class="saved" role="status">✓ Saved '+row.id+' · '+escape(row.stage||actions[row.type][1])+(row.weight?" · "+kg(row.weight):"")+(row.type==="close"?" · Difference "+kg(row.difference):"")+'</p>');
      const links=next.map(id=>'<a class="all-steps" href="#manager?entry='+id+'">'+steps.find(item=>item[0]===id)[1]+' →</a>').join("");
      if(links) main.querySelector(".saved").insertAdjacentHTML("afterend",'<div class="next-task">'+links+'</div>');
      window.scrollTo(0,0);
      return;
    }
    operations(active);
    const nextAction={gate:row.direction==="Inward"?"receive":null,receive:"exit",ship:"bill",bill:"pay"}[row.type];
    if(nextAction) main.querySelector(".entry").insertAdjacentHTML("afterbegin",'<a class="all-steps" href="#'+active+'?entry='+nextAction+'">'+actions[nextAction][1]+' →</a>');
    main.querySelector(".entry").insertAdjacentHTML("afterbegin",'<p class="saved" role="status">'+row.id+' saved · '+actions[row.type][1]+'</p>');
  } catch(error) {
    form.querySelector("#feedback").textContent=error.message;
    submit.disabled=false;
  }
});
window.addEventListener("storage",event=>{
  if(event.key!==storeKey || !Object.hasOwn(desks,active)) return;
  if(active==="owner" || !main.querySelector("form")?.dataset.dirty) operations(active);
  else main.querySelector("#feedback").textContent="Records changed in another app. Reload before posting.";
});
main.addEventListener("input",event=>{
  if(event.target.form?.id==="posting") event.target.form.dataset.dirty="true";
});

function draw() {
  main.classList.remove("guided");
  const operational = Object.hasOwn(desks,active);
  document.querySelector(".brand small").textContent=operational?"Factory workspace":"Owner dashboard";
  document.querySelector(".topbar-right .sample").textContent=operational?"Local entries":"Sample data";
  document.querySelector(".avatar").textContent=operational?active.slice(0,2).toUpperCase():"OW";
  document.querySelector(".sidebar-bottom").textContent=operational?"Local demo · Role preview":"Demo workspace";
  if(operational) return operations(active);

  const report = currentReport();
  const routeLink = (id,label,name) => '<a class="nav-link" href="' + hit(id) + '"' + (id === active ? ' aria-current="page"' : "") + ">" + icon(name) + escape(label) + "</a>";
  const sections = [
    ["Inventory",["stock","receipts"]],
    ["Production",["machines","wip","zinc","quality"]],
    ["Sales & finance",["orders","finance","trace"]]
  ];
  nav.innerHTML = routeLink("manager","Factory apps","brand") + routeLink("owner","My factory reports","trend") + routeLink("overview","Plant overview","grid") + sections.map(([title,keys]) =>
    '<div class="nav-label">'+title+'</div>'+keys.map(key => routeLink(key,reports[key].nav,reports[key].icon)).join("")
  ).join("");
  document.querySelector("#breadcrumb").innerHTML = report ? 'Owner dashboard / <strong>' + escape(report.nav) + "</strong>" : "<strong>Owner dashboard</strong> / Overview";
  document.title = "Triveni Wires · " + (report?.title || "Plant overview");
  main.innerHTML = report ? renderReport(report) : overview();
  main.insertAdjacentHTML("afterbegin", '<div class="paper">TRIVENI WIRES / OWNER REPORT &nbsp; · &nbsp; SAMPLE DATA &nbsp; · &nbsp; ' +
    (report?.snapshot ? "14 Dec 2026" : dateText(scopeFor()[0].day) + " – 14 Dec 2026") +
    (active === "machines" ? " · Shift " + shift : "") + "</div>");
  if (report) updateRows();
}

function readRoute() {
  sortIndex = -1;
  const [page, params] = location.hash.slice(1).split("?");
  active = dedicatedRole || (Object.hasOwn(desks,page) || Object.hasOwn(reports,page) ? page : "overview");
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
    sortIndex = -1;
    machineView = event.target.value;
    query = "";
    history.replaceState(null,"",hit("machines","",machineView === "production" ? machineView : ""));
  }
  else return;
  if (active === "machines") history.replaceState(null,"",hit(active,query,machineView,shift));
  const field = event.target.id;
  draw();
  document.getElementById(field)?.focus();
});
main.addEventListener("input", event => {
  if (event.target.id !== "report-search") return;
  query = event.target.value;
  history.replaceState(null,"",hit(active,query,active === "machines" ? machineView : "",active === "machines" ? shift : ""));
  updateRows();
});
main.addEventListener("click", event => {
  if (event.target.closest("#export")) exportRows();
  const column = event.target.closest("[data-column]");
  if (column) {
    const index = Number(column.dataset.column);
    sortDirection = index === sortIndex ? -sortDirection : 1;
    sortIndex = index;
    updateRows();
  }
});
nav.addEventListener("click", event => {
  const link = event.target.closest("a");
  if (link && link.hash === location.hash) readRoute();
});
window.addEventListener("hashchange",readRoute);
readRoute();
