// Statistik dan rekap wilayah
let rows, page = 1, rt = '', high = false, day = '', selected = 0
const totals = [all.length, count(r => r.s === 1), count(r => r.s === 2), count(urgent)]
document.querySelectorAll('#cards strong').forEach((label, i) => {
  label.textContent = totals[i]
})
$('#cards span').textContent = (totals[1] + totals[2]) + ' laporan aktif'

if ($('#areas')) {
  const areas = [...new Set(all.map(r => r.rt))].sort()
  const max = Math.max(1, ...areas.map(a => count(r => r.rt === a)))
  for (const area of areas) {
    const button = $('#area').content.firstElementChild.cloneNode(true)
    const total = count(r => r.rt === area)
    button.querySelector('b').textContent = 'RT ' + area
    button.querySelector('meter').max = max
    button.querySelector('meter').value = total
    button.querySelector('span').textContent = total
    button.lastElementChild.textContent = count(r => r.rt === area && urgent(r))
    button.onclick = () => {
      rt = area
      showList()
    }
    $('#areas').append(button)
  }
  $('#summary').textContent = all.length + ' laporan dari ' + areas.length + ' wilayah'
}

if ($('#period')) {
  $('#period').onchange = function () {
    period = Number(this.value)
    day = ''
    graph()
    table()
  }
  graph()
}

// Grafik harian
function graph(){
 let dates=Array.from({length:period},(_,i)=>{let t=new Date();t.setDate(t.getDate()-period+i+1);return t})
 let values=dates.map(t=>count(r=>key(r.created)===key(t))),max=Math.max(3,...values)
 let points=values.map((v,i)=>[20+380*i/(period-1),150-130*v/max])
 $('#totalPeriod').textContent = values.reduce((a,b)=>a+b) + ' laporan'
 $('#lines').innerHTML = `
 ${[0,1,2,3].map(i=>`<path stroke="#eee" d="M20 ${150-130*i/3}h380"/><text font-size="11" y="${154-130*i/3}">${+(max*i/3).toFixed(1)}</text>`).join('')}
 <polygon points="20,150 ${points.join(' ')} 400,150" fill="url(#fade)"/><polyline points="${points.join(' ')}" fill="none" stroke="#efa315" stroke-width="2"/>
 ${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4" onclick="day='${key(dates[i])}';showList()"><title>${key(dates[i])} · ${values[i]} laporan</title></circle>${i%Math.ceil(period/7)?'':`<text x="${x}" y="174" text-anchor="middle" fill="#687587" font-size="11">${date(dates[i],{day:'numeric',month:'short'})}</text>`}`).join('')}`
}
function card(i){
 rt=day='';high=i===3;selected=i
 if($('#query'))$('#query').value='';if($('#filter'))$('#filter').selectedIndex=i<3?i:0
 showList()
}
function showList(){page=1;table();$('#list').scrollIntoView({block:'nearest'})}
function table(){
 const q=($('#query')?.value||'').trim().toLowerCase(),s=$('#filter')?.selectedIndex||0
 rows=all.filter(r=>(!s||s===r.s)&&(!high||urgent(r))&&(!rt||rt===r.rt)&&(!day||day===key(r.created))&&[r.name,r.id,r.alamat,r.kategori,'RT '+r.rt+' Bojongsoang',r.detail].join(' ').toLowerCase().includes(q))
 document.querySelectorAll('#cards button').forEach((b,i)=>b.classList.toggle('selected',i===selected&&!!i))
 $('#count').textContent=rows.length+' laporan'
 $('#tags').innerHTML=[high?'Prioritas tinggi':'',rt?'RT '+rt:'',day].filter(Boolean).map(esc).join(' · ')+(high||rt||day||s||q?' <button onclick="card(0)">Hapus filter ×</button>':'')
 const last=Math.ceil(rows.length/size)||1
 page=Math.min(last,Math.max(1,page))
 const start=(page-1)*size
 const body = $('tbody')
 body.replaceChildren()
 for (const report of rows.slice(start, start + size)) {
   const row = $('#reportRow').content.firstElementChild.cloneNode(true)
   row.querySelector('b').textContent = report.name
   row.querySelector('i').hidden = !urgent(report)
   row.cells[1].textContent = date(report.created)
   row.cells[2].textContent = 'RT ' + report.rt + ' · Bojongsoang'
   row.cells[3].textContent = report.kategori
   row.querySelector('.badge').textContent = states[report.s]
   row.querySelector('.badge').style.background = colors[report.s]
   row.querySelector('a').href = detailUrl(report)
   body.append(row)
 }
 if (!rows.length) {
   const empty = body.insertRow().insertCell()
   empty.colSpan = 6
   empty.textContent = 'Tidak ada laporan yang sesuai.'
 }
 $('#pages').innerHTML=`<small>Menampilkan ${rows.length?start+1:0}–${Math.min(rows.length,start+size)} dari ${rows.length} laporan</small><button ${page===1?'disabled':''} onclick="page--;table()">‹</button>`+Array.from({length:last},(_,i)=>i+1).filter(n=>Math.abs(n-page)<3||n===1||n===last).map(n=>`<button class="${n===page?'on':''}" onclick="page=${n};table()">${n}</button>`).join('')+`<button ${page===last?'disabled':''} onclick="page++;table()">›</button>`
}
function csv(){
 const cell=v=>'"'+String(v??'').replace(/^([=+@\-\t\r])/,"'$1").replaceAll('"','""')+'"'
 const data=[['ID','Nama','Tanggal','RT','Kategori','Status','Risiko','Tim'],...rows.map(r=>[r.id,r.name,date(r.created),r.rt,r.kategori,states[r.s],r.risk,r.team])]
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff'+data.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
 a.download='Firemap.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
if($('#filter'))$('#filter').onchange=()=>{selected=0;high=false;showList()}
if($('#query'))$('#query').oninput=()=>{page=1;table()}
table()
