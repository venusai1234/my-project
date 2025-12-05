// public/app.js
// Loads notifications and student results from PHP APIs.

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function loadNotifications() {
  try {
    const res = await fetch('/my-project/api/notifications.php');
    if (!res.ok) throw new Error('Network response was not ok');
    const data = await res.json();

    const list = document.getElementById('notification-list');
    if (!list) return;
    if (!Array.isArray(data) || data.length === 0) {
      list.innerHTML = '<li class="empty" style="color:var(--muted)">No notifications</li>';
      return;
    }

    list.innerHTML = data.map(n => `
      <li style="padding:12px; background:linear-gradient(180deg,#fff,#fbfbfb); border-radius:8px; border:1px solid rgba(11,47,58,0.04);">
        <strong>${escapeHtml(n.title)}</strong>
        <div style="color:var(--muted); margin-top:6px;">${escapeHtml(n.message)}</div>
        <small style="display:block; margin-top:8px; color:#9aa8aa;">${escapeHtml(n.created_at || '')}</small>
      </li>
    `).join('');
  } catch (err) {
    console.error(err);
    const list = document.getElementById('notification-list');
    if (list) list.innerHTML = '<li class="empty" style="color:#c33">Failed to load notifications.</li>';
  }
}

async function loadResults() {
  try {
    const id = (document.getElementById('studentIdInput') || {}).value || '';
    if (!id) {
      document.querySelector('#resultsTable tbody').innerHTML = '<tr><td colspan="3" class="empty" style="padding:12px;color:var(--muted)">Enter Student ID</td></tr>';
      return;
    }

    // Note: path includes /my-project prefix because we are using XAMPP with that folder
    const res = await fetch('/my-project/api/results.php?studentId=' + encodeURIComponent(id));
    if (!res.ok) throw new Error('Network response was not ok');
    const data = await res.json();

    if (!Array.isArray(data) || data.length === 0) {
      document.querySelector('#resultsTable tbody').innerHTML = '<tr><td colspan="3" class="empty" style="padding:12px;color:var(--muted)">No results found</td></tr>';
      return;
    }

    document.querySelector('#resultsTable tbody').innerHTML =
      data.map(r => `<tr>
        <td style="padding:8px;border-bottom:1px solid rgba(11,47,58,0.04)">${escapeHtml(r.subject)}</td>
        <td style="padding:8px;border-bottom:1px solid rgba(11,47,58,0.04)">${escapeHtml(String(r.marks))}</td>
        <td style="padding:8px;border-bottom:1px solid rgba(11,47,58,0.04)">${escapeHtml(r.grade || '')}</td>
      </tr>`).join('');

  } catch (err) {
    console.error(err);
    document.querySelector('#resultsTable tbody').innerHTML = '<tr><td colspan="3" class="empty" style="padding:12px;color:#c33">Failed to load results.</td></tr>';
  }
}

document.addEventListener('DOMContentLoaded', function () {
  // try to load notifications on page load
  loadNotifications();

  const btn = document.getElementById('loadResults');
  if (btn) btn.addEventListener('click', loadResults);

  // If you want pressing Enter in the input to fetch results:
  const input = document.getElementById('studentIdInput');
  if (input) {
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        loadResults();
      }
    });
  }
});
