"use strict";
const $ = id => document.getElementById(id);
const state = { selected: null, page: 1, campaignPage: 1, filter: "", busy: false };
const campaignPageSize = 10;
const deliveryPageSize = 10;
let listRequest = 0;
let detailRequest = 0;
let campaignSnapshot = "";
let deliverySnapshot = "";
const labels = { Draft: "Bản nháp", Running: "Đang gửi", Completed: "Hoàn tất", CompletedWithErrors: "Hoàn tất có lỗi", Pending: "Đang chờ", Processing: "Đang xử lý", RetryScheduled: "Chờ thử lại", Sent: "Đã gửi", Failed: "Thất bại", Interrupted: "Bị gián đoạn" };
const date = value => value ? new Date(value).toLocaleString("vi-VN") : "—";
function node(tag, text, className) { const el = document.createElement(tag); if (text !== undefined) el.textContent = text; if (className) el.className = className; return el; }
function notice(message, error = false) { $("notice").textContent = message; $("notice").className = error ? "error" : ""; $("notice").hidden = false; }
async function api(path, options = {}) {
  const response = await fetch(path, { ...options, headers: { "Content-Type": "application/json", "X-NotifyLab-Request": "1" }, signal: AbortSignal.timeout(15000) });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(typeof data === "string" ? data : data.errors ? Object.values(data.errors).flat().join(" ") : data.error || data.title || `Lỗi HTTP ${response.status}`);
  }
  const data = await response.json();
  for (const c of Array.isArray(data) ? data : [data]) {
    if (typeof c.started === "boolean")
      c.status = !c.started ? "Draft" : c.pending ? "Running" : c.failed ? "CompletedWithErrors" : "Completed";
  }
  return data;
}
function badge(status) { return node("span", labels[status] || status, "badge " + status); }
async function refresh() {
  const request = ++listRequest;
  const page = state.campaignPage;
  try {
    const all = await api("/campaigns");
    const campaigns = all.slice((page-1)*campaignPageSize,page*campaignPageSize);
    if (request !== listRequest || state.selected) return;
    const snapshot = JSON.stringify(campaigns);
    if (snapshot !== campaignSnapshot) {
      renderCampaigns(campaigns);
      campaignSnapshot = snapshot;
    }
    $("campaign-page").textContent = `Trang ${page}`;
    $("campaign-prev").disabled = page <= 1;
    $("campaign-next").disabled = page*campaignPageSize >= all.length;
  } catch (error) {
    if (request === listRequest && !state.selected) showError(error);
  }
}

function emptyRow(message) {
  const row = node("tr");
  const cell = node("td", message, "empty");
  cell.colSpan = 5;
  row.append(cell);
  return row;
}

function renderCampaigns(campaigns) {
    $("page-count").textContent = campaigns.length.toLocaleString("vi-VN");
    $("page-recipients").textContent = campaigns.reduce((sum, item) => sum + item.total, 0).toLocaleString("vi-VN");
    $("page-sent").textContent = campaigns.reduce((sum, item) => sum + item.sent, 0).toLocaleString("vi-VN");
    const list = $("campaign-list"); list.replaceChildren();
    if (!campaigns.length) list.append(emptyRow("Chưa có chiến dịch ở trang này."));
    for (const campaign of campaigns) {
      const row = node("tr");
      const title = node("td", undefined, "campaign-name");
      const button = node("button", campaign.name, "text-button");
      button.id = `campaign-${campaign.id}`;
      button.onclick = () => openCampaign(campaign.id);
      title.append(button, node("span", campaign.subject, "subject"));
      const status = node("td");
      status.append(badge(campaign.status));
      row.append(title, status, node("td", String(campaign.total), "numeric"),
        node("td", String(campaign.sent), "numeric"), node("td", date(campaign.createdAt), "date"));
      list.append(row);
    }
}

$("hero-create").addEventListener("click", () => $("open-create").click());

async function openCampaign(id) {
  state.selected = id;
  state.page = 1;
  state.filter = "";
  $("filter").value = "";
  deliverySnapshot = "";
  try {
    await loadDetails();
    if (state.selected === id) $("detail-name").focus();
  } catch (error) {
    if (state.selected !== id) return;
    state.selected = null;
    showError(error);
  }
}

async function loadDetails() {
  const selected = state.selected, page = state.page, filter = state.filter;
  if (!selected) return;
  const request = ++detailRequest;
  const [campaign, rows] = await Promise.all([
    api(`/campaigns/${selected}`),
    api(`/campaigns/${selected}/deliveries`)
  ]);
  if (request !== detailRequest || selected !== state.selected || page !== state.page || filter !== state.filter) return;
  const matches = rows.filter(row => !filter || row.status === filter);
  const deliveries = matches.slice((page-1)*deliveryPageSize,page*deliveryPageSize);
  $("campaigns").hidden = true;
  $("details").hidden = false; $("detail-name").textContent = campaign.name;
  $("detail-status").replaceChildren(badge(campaign.status));
  $("detail-subject").textContent = campaign.subject;
  for (const key of ["total", "pending", "sent", "failed"]) $(key).textContent = campaign[key];
  $("progress").value = campaign.total ? (campaign.sent + campaign.failed) / campaign.total * 100 : 0;
  $("start").disabled = state.busy || campaign.status !== "Draft";
  $("retry").disabled = state.busy || campaign.failed === 0;
  $("start").hidden = campaign.status !== "Draft";
  $("retry").hidden = campaign.status === "Draft";
  $("page-label").textContent = `Trang ${page}`;
  $("prev").disabled = page <= 1;
  $("next").disabled = page*deliveryPageSize >= matches.length;
  const snapshot = JSON.stringify(deliveries);
  if (snapshot === deliverySnapshot) return;
  deliverySnapshot = snapshot;
  const tbody = $("delivery-list"); tbody.replaceChildren();
  for (const delivery of deliveries) {
    const row = node("tr"); row.append(node("td", delivery.email));
    const status = node("td"); status.append(badge(delivery.status)); row.append(status);
    row.append(node("td", String(delivery.attempts), "numeric"), node("td", delivery.error || labels[delivery.status]),node("td",delivery.worker || "—"));
    tbody.append(row);
  }
  if (!deliveries.length) tbody.append(emptyRow("Không có kết quả phù hợp."));
}
function showError(error) {
  const message = error.name === "TimeoutError" ? "API phản hồi quá lâu. Vui lòng thử lại." : error.message;
  if ($("create-dialog").open) {
    $("create-error").textContent = message;
    $("create-error").hidden = false;
    $("create-error").scrollIntoView({ block: "nearest" });
  } else {
    notice(message, true);
  }
}
$("create-form").onsubmit = async event => {
  event.preventDefault(); $("create-button").disabled = true;
  $("create-error").hidden = true;
  try {
    const recipients = $("recipients").value.split(/[\n,;]+/).map(value => value.trim()).filter(Boolean);
    const result = await api("/campaigns", { method: "POST", body: JSON.stringify({ name: $("name").value, subject: $("subject").value, body: $("body").value, recipients }) });
    $("create-dialog").close();
    $("create-form").reset();
    state.campaignPage = 1;
    notice(`Đã tạo bản nháp với ${result.total} người nhận.`);
    await openCampaign(result.id);
  } catch (error) { showError(error); } finally { $("create-button").disabled = false; }
};
for (const [button, action, message] of [["start", "start", "Đã tiếp nhận yêu cầu gửi."], ["retry", "retry-failed", "Đã đưa các thư lỗi vào lần gửi mới."]]) {
  $(button).onclick = async () => {
    if (state.busy || !state.selected) return;
    state.busy = true; $("start").disabled = true; $("retry").disabled = true;
    try { await api(`/campaigns/${state.selected}/${action}`, { method: "POST" }); notice(message); }
    catch (error) { showError(error); }
    finally { state.busy = false; await loadDetails().catch(showError); }
  };
}
$("sample").onclick = () => {
  $("name").value ||= "Thông báo lịch thi";
  $("subject").value ||= "Lịch thi học kỳ";
  $("body").value ||= "Mời bạn có mặt lúc 8 giờ sáng thứ Hai tại phòng 301.";
  $("recipients").value = "an@example.test\nbinh@example.test\nretry+demo@example.test";
};
$("import-file").onchange = async event => {
  try { const file = event.target.files[0]; if (!file) return; if (file.size > 1024 * 1024) throw new Error("Tệp vượt quá 1 MB."); $("recipients").value = await file.text(); }
  catch (error) { showError(error); }
};
$("filter").onchange = () => { state.filter = $("filter").value; state.page = 1; loadDetails().catch(showError); };
$("prev").onclick = () => { state.page = Math.max(1, state.page - 1); loadDetails().catch(showError); };
$("next").onclick = () => { state.page++; loadDetails().catch(showError); };
$("campaign-prev").onclick = () => { state.campaignPage = Math.max(1, state.campaignPage - 1); refresh(); };
$("campaign-next").onclick = () => { state.campaignPage++; refresh(); };
$("refresh").onclick = refresh;
$("open-create").onclick = () => {
  $("create-error").hidden = true;
  $("create-dialog").showModal();
};
for (const id of ["cancel-create", "close-create"]) {
  $(id).onclick = () => $("create-dialog").close();
}
$("back").onclick = async () => {
  const id = state.selected;
  state.selected = null;
  $("details").hidden = true;
  $("campaigns").hidden = false;
  $("notice").hidden = true;
  await refresh();
  if (!state.selected) ($( `campaign-${id}`) || $("open-create")).focus();
};
async function poll() {
  try {
    if (state.selected) await loadDetails();
    else await refresh();
  } catch (error) {
    showError(error);
  } finally {
    setTimeout(poll, 3000);
  }
}
poll();

