const $=s=>document.querySelector(s)
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const read=(k,d)=>JSON.parse(localStorage.getItem(k)??'null')??d
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v))
const states=['Semua status','Menunggu verifikasi','Dalam penanganan','Selesai','Ditolak']

const colors=['','#fff5d9','#c6defa','#dcf5e6','#ffdedb']
const date=(t,opts={day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})=>new Date(t).toLocaleString('id-ID',opts)
const key=t=>date(t,{day:'numeric',month:'short',year:'numeric'})

const teams=['Belum ditugaskan','Regu A','Regu B','Regu C']
// Data awal khusus mode contoh.
function seed(){
 const names='Rizky Pratama,Siti Nurhaliza,Dewi Lestari,Adi Putra,Rani Sari,Rina Dewi,Doni Setiawan,Rahmat Ali,Indah Putri,Yoga Wijaya,Agus Hadi,Fajar Arif,Lina Rahayu,Budi Santoso,Rio Prakoso,Anisa Fitri,Dimas Arya,Ayu Wati,Rudi Hartono,Sari Utami,Arif Yusuf,Maya Sari,Dian Permata,Andi Saputra'.split(',')
 const days=[5,3,6,4,2,3,1].flatMap((n,d)=>Array(n).fill(d))
 return names.map((name,i)=>{
  const t=new Date()
  t.setDate(t.getDate()-days[i])
  t.setHours([14,13,10,9,8,7][i-days.indexOf(days[i])],i?20:32,0,0)
  const j=i%4, status=states[i>=12?3:[0,3,5,7,10].includes(i)?1:2]
  return {id:'LAP-'+t.getFullYear()+'-'+String(24-i).padStart(4,'0'),name,phone:'0812 •••• '+(7842+i),rt:i<3?'05':i<8?'03':i<17?'01':'02',
   status,created:+t,kategori:['Jaringan listrik','Sampah','Lahan kering','Permukiman'][j],
   detail:['Terlihat percikan api dari kabel listrik di dekat permukiman. Kabel tampak kendur dan menyentuh ranting pohon.','Asap dari pembakaran sampah terlihat di dekat rumah warga.','Rumput kering terbakar di tepi lahan kosong.','Asap tebal terlihat dari dapur rumah warga.'][j],
   alamat:'Jl. Soekarno Hatta No. '+(18+i),lat:(-6.98-i*.001).toFixed(4),lng:107.64+i*.001,
   risk:[3,4,9].includes(i)?'Tinggi':'Sedang',team:status===states[1]?teams[0]:teams[1+i%3]}
 })
}
let demo=read('fmDemo',!read('reports',[]).length), size=read('fmSize',3), period=7
let all
const source=()=>demo?'fmSamples':'reports'
if(!localStorage.fmSamples)save('fmSamples',seed())
function load(){
 all=read(source(),[]).map(r=>{
  let [d,m,y,h,min]=String(r.waktu).match(/\d+/g)||[]
  return {...r,name:r.name||r.email||'Warga',rt:/^\d{1,3}$/.test(r.rt)?r.rt:'—',risk:r.risk||'Sedang',team:r.team||teams[0],s:Math.max(1,states.indexOf(r.status)),created:r.created||+new Date(y,m-1,d,h||0,min||0)||Date.now()}
 }).sort((a,b)=>b.created-a.created)
}
const urgent=r=>r.s<=2&&r.risk==='Tinggi'
const count=fn=>all.filter(fn).length

function detailUrl(report) {
  return 'detail.html?id=' + encodeURIComponent(report.id)
}

load()
$('#total').textContent = all.length
$('sup').textContent = count(r => r.s === 1) || ''
$('#crumb').textContent = demo ? 'KECAMATAN / DATA CONTOH' : 'KECAMATAN / WARGA LOKAL'

document.addEventListener('DOMContentLoaded', () => {
  for (const button of document.querySelectorAll('.preview')) {
    button.onclick = function () {
      $('#zoom h2').textContent = button.closest('article').querySelector('h2').textContent
      $('#zoom').showModal()
    }
  }
})

window.addEventListener('storage', event => {
  if ([source(), 'fmSize', 'fmDemo'].includes(event.key) && !$('#incident')) location.reload()
})

