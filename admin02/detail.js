// Cari laporan berdasarkan ID pada tautan.
const id = new URLSearchParams(location.search).get('id')
const index = all.findIndex(report => report.id === id)
const report = all[index]

if (!report) {
  $('#error').textContent = 'Laporan tidak ditemukan. Periksa sumber data di Pengaturan.'
} else {
  $('#incident').hidden = false
  $('#number').textContent = report.id
  $('#category').textContent = report.kategori
  $('#status').textContent = states[report.s]
  $('#status').style.background = colors[report.s]
  $('#time').textContent = date(report.created)
  $('#name').textContent = report.name
  $('#phone').textContent = report.phone || '—'
  $('#address').textContent = 'RT ' + report.rt + ' · ' + (report.alamat || 'Bojongsoang')
  $('#coordinates').textContent = report.lat + ', ' + Number(report.lng).toFixed(5)
  $('#description').textContent = report.detail
  $('#risk').value = report.risk
  $('#team').value = report.team
  $('#escalation').textContent = [2, 3].includes(report.s) ? 'Diteruskan (simulasi)' : 'Belum diteruskan'
  $('#history').textContent = report.logs?.join('\n') || 'Belum ada catatan.'

  const closed = report.s > 2
  $('#actions').hidden = $('#note').hidden = closed
  $('#team').disabled = $('#risk').disabled = closed
  $('#reject').hidden = report.s !== 1
  if (report.s === 2) $('#next').textContent = 'Selesaikan laporan'

  $('#save').onclick = () => update(index, report.s)
  $('#reject').onclick = () => update(index, 4)
  $('#next').onclick = () => update(index, report.s + 1)
}

function update(i,s){
 const r=all[i],note=$('#note').value.trim(),risk=$('#risk').value,team=$('#team').value
 if(s>=3&&!note)return $('#error').textContent='Isi alasan penolakan atau hasil penanganan.'
 if(s===2&&team===teams[0])return $('#error').textContent='Pilih tim penanganan terlebih dahulu.'
 const data=read(source(),[]),item=data.find(x=>x.id===r.id)
 if(!item||item.status!==r.status||item.logs?.length!==r.logs?.length)return $('#error').textContent='Data berubah. Tutup lalu buka kembali laporan.'
 Object.assign(item,{risk,team:s===4?teams[0]:team,status:states[s]})
 ;(item.logs??=[]).push([date(Date.now()),item.status,risk,item.team,note].join(' · '))
 save(source(),data);location.reload()
}

