// ===== Fungsi bantu (dipakai semua halaman) =====

// Ambil & simpan data di localStorage (database sederhana)
function getData(key, fallback) {
  try {
    var data = JSON.parse(localStorage.getItem(key));
    return data === null ? fallback : data;
  } catch (e) {
    return fallback;
  }
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function currentUser() {
  return getData("currentUser", null);
}

// Dipanggil di halaman yang wajib login
function requireLogin() {
  if (!currentUser()) {
    location.href = "welcome.html";
  }
}

function logout() {
  localStorage.removeItem("currentUser");
  location.href = "home.html";
}

// Navigasi bawah: renderNav("home") / "map" / "notif" / "profile"
function renderNav(active) {
  var icons = {
    home: "M3 11 12 3l9 8v10h-6v-6H9v6H3V11z",
    map: "M9 3 3 5v16l6-2 6 2 6-2V3l-6 2-6-2zm0 2.2 6 2v11.6l-6-2V5.2z",
    report: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
    notif: "M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zm6-6V11a6 6 0 0 0-5-5.9V4a1 1 0 0 0-2 0v1.1A6 6 0 0 0 6 11v5l-2 2v1h16v-1l-2-2z",
    profile: "M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4 0-8 2-8 5v3h16v-3c0-3-4-5-8-5z"
  };
  var pages = { home: "home.html", map: "map.html", report: "report.html",notif: "notifications.html", profile: "profile.html" };
  var html = "";
  for (var name in icons) {
    var cls = name === active ? "active" : "";
    html += '<a href="' + pages[name] + '" class="' + cls + '"><svg viewBox="0 0 24 24"><path d="' + icons[name] + '"/></svg></a>';
  }
  document.getElementById("nav").className = "nav";
  document.getElementById("nav").innerHTML = html;
}
