const API = '/api/v1/employees';

const $ = (id) => document.getElementById(id);
const empModal = new bootstrap.Modal($('empModal'));
const deleteModal = new bootstrap.Modal($('deleteModal'));
let deleteId = null;

// ---------- helpers ----------
function showAlert(message, type = 'success') {
  const div = document.createElement('div');
  div.className = `alert alert-${type} alert-dismissible fade show shadow-sm`;
  div.setAttribute('role', 'alert');
  div.innerHTML = `<span></span><button type="button" class="btn-close" data-bs-dismiss="alert"></button>`;
  div.querySelector('span').textContent = message;
  $('alertArea').appendChild(div);
  setTimeout(() => div.remove(), 5000);
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function todayStr() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

async function api(url, options = {}) {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (res.status === 204) return null;
  let data = null;
  try { data = await res.json(); } catch (_) { /* no body */ }
  if (!res.ok) {
    const err = new Error((data && data.message) || `Request failed (${res.status})`);
    err.fieldErrors = data && data.fieldErrors;
    throw err;
  }
  return data;
}

// ---------- rendering ----------
function render(list, label) {
  $('viewLabel').textContent = label;
  $('countBadge').textContent = list.length;
  const body = $('empTableBody');
  if (!list.length) {
    body.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">No employees found.</td></tr>';
    return;
  }
  body.innerHTML = list.map(e => `
    <tr>
      <td>${e.empNo}</td>
      <td>${escapeHtml(e.empName)}</td>
      <td>${escapeHtml(e.doj)}</td>
      <td>${escapeHtml(e.gender)}</td>
      <td class="salary">${Number(e.bsalary).toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
      <td class="text-center text-nowrap">
        <button class="btn btn-sm btn-outline-primary me-1" data-action="edit" data-id="${e.empNo}"><i class="bi bi-pencil-square"></i> Edit</button>
        <button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${e.empNo}" data-name="${escapeHtml(e.empName)}"><i class="bi bi-trash"></i> Delete</button>
      </td>
    </tr>`).join('');
}

// ---------- data loading ----------
async function loadAll() {
  try {
    render(await api(API), 'All Employees');
  } catch (e) {
    $('empTableBody').innerHTML = '<tr><td colspan="6" class="text-center text-danger py-4">Could not load employees.</td></tr>';
    showAlert(e.message, 'danger');
  }
}

async function runReport(url, label) {
  try {
    render(await api(url), label);
  } catch (e) {
    showAlert(e.message, 'danger');
  }
}

// ---------- form ----------
async function showNextId() {
  try {
    const list = await api(API);
    const max = list.reduce((m, e) => Math.max(m, e.empNo), 0);
    $('empNoDisplay').value = max + 1;      // next Emp No shown to the user
  } catch (e) {
    $('empNoDisplay').value = '';
  }
}

function openForm(emp) {
  const form = $('empForm');
  form.classList.remove('was-validated');
  $('formError').classList.add('d-none');
  $('doj').max = todayStr();
  $('empNoDisplayRow').classList.remove('d-none');
  if (emp) {
    $('empModalTitle').textContent = 'Edit Employee';
    $('empNo').value = emp.empNo;
    $('empNoDisplay').value = emp.empNo;
    $('empName').value = emp.empName;
    $('doj').value = emp.doj;
    document.querySelectorAll('input[name="gender"]').forEach(r => r.checked = (r.value === emp.gender));
    $('bsalary').value = emp.bsalary;
  } else {
    form.reset();
    $('empNo').value = '';                  // stays empty so the save is a POST (new record)
    $('empNoDisplay').value = '';
    $('empModalTitle').textContent = 'Add Employee';
    showNextId();                           // fills in the next number right away
  }
  empModal.show();
}

$('btnAdd').addEventListener('click', () => openForm(null));

$('empForm').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const form = ev.target;
  const dojOk = $('doj').value && $('doj').value <= todayStr();
  $('doj').setCustomValidity(dojOk ? '' : 'invalid');
  $('empName').setCustomValidity($('empName').value.trim() ? '' : 'invalid');
  form.classList.add('was-validated');
  if (!form.checkValidity()) return;

  const id = $('empNo').value;
  const payload = {
    empName: $('empName').value.trim(),
    doj: $('doj').value,
    gender: (document.querySelector('input[name="gender"]:checked') || {}).value,
    bsalary: parseFloat($('bsalary').value)
  };

  $('btnSave').disabled = true;
  try {
    if (id) {
      await api(`${API}/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
      showAlert('Employee updated successfully.');
    } else {
      const created = await api(API, { method: 'POST', body: JSON.stringify(payload) });
      showAlert(`Employee added successfully (Emp No ${created.empNo}).`);
    }
    empModal.hide();
    loadAll();
  } catch (e) {
    const details = e.fieldErrors ? ' ' + Object.values(e.fieldErrors).join('; ') : '';
    $('formError').textContent = e.message + details;
    $('formError').classList.remove('d-none');
  } finally {
    $('btnSave').disabled = false;
  }
});

// ---------- table actions (edit / delete) ----------
$('empTableBody').addEventListener('click', async (ev) => {
  const btn = ev.target.closest('button[data-action]');
  if (!btn) return;
  const id = btn.dataset.id;
  if (btn.dataset.action === 'edit') {
    try { openForm(await api(`${API}/${id}`)); } catch (e) { showAlert(e.message, 'danger'); }
  } else {
    deleteId = id;
    $('deleteMsg').textContent = `Delete employee #${id} (${btn.dataset.name})?`;
    deleteModal.show();
  }
});

$('btnConfirmDelete').addEventListener('click', async () => {
  try {
    await api(`${API}/${deleteId}`, { method: 'DELETE' });
    showAlert('Employee deleted.');
    loadAll();
  } catch (e) {
    showAlert(e.message, 'danger');
  } finally {
    deleteModal.hide();
  }
});

// ---------- reports ----------
$('btnPrefix').addEventListener('click', () => {
  const v = $('prefixInput').value.trim();
  if (!v) return showAlert('Enter a letter/prefix first.', 'warning');
  runReport(`${API}/reports/prefix?letter=${encodeURIComponent(v)}`, `Names starting with "${v}"`);
});

$('btnExperience').addEventListener('click', () => {
  const v = $('yearsInput').value;
  if (v === '' || Number(v) < 0 || !Number.isInteger(Number(v))) return showAlert('Enter a whole number of years (0 or more).', 'warning');
  runReport(`${API}/reports/experience?years=${encodeURIComponent(v)}`, `Joined more than ${v} year(s) ago`);
});

$('btnSalary').addEventListener('click', () => {
  const v = $('salaryInput').value;
  if (v === '' || Number(v) < 0) return showAlert('Enter a minimum salary (0 or more).', 'warning');
  runReport(`${API}/reports/salary?minSalary=${encodeURIComponent(v)}`, `Salary >= ${v}`);
});

$('btnReset').addEventListener('click', () => {
  $('prefixInput').value = $('yearsInput').value = $('salaryInput').value = '';
  loadAll();
});

// ---------- name field: letters only, blocked while typing ----------
const nameInput = $('empName');
nameInput.addEventListener('keypress', (e) => {
  if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !/[A-Za-z ]/.test(e.key)) e.preventDefault();
});
nameInput.addEventListener('input', () => {          // also covers paste / drag-drop
  const cleaned = nameInput.value.replace(/[^A-Za-z ]/g, '').replace(/^ +/, '').replace(/ {2,}/g, ' ');
  if (cleaned !== nameInput.value) nameInput.value = cleaned;
});

loadAll();