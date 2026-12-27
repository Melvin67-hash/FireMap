// Sesi demo hanya berlaku di tab ini.
function cekSesi() {
  if (sessionStorage.getItem('fmAdmin') !== 'aktif') {
    document.documentElement.hidden = true
    location.replace('login.html')
  }
}

function logout() {
  sessionStorage.removeItem('fmAdmin')
  cekSesi()
}

cekSesi()
window.addEventListener('pageshow', cekSesi)
