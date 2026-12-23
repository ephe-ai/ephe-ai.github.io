const youtube = 'https://www.youtube.com/';
const uzunVideolar = 'UULF7auc0TfyXVbTHJ4E5H6ONQ';

async function bilgi(adres) {
  const cevap = await fetch(youtube + 'oembed?format=json&url=' + encodeURIComponent(youtube + adres));
  if (!cevap.ok) throw new Error(cevap.status);
  return cevap.json();
}

async function sonVideo() {
  const liste = await bilgi('playlist?list=' + uzunVideolar);
  const id = liste.thumbnail_url.split('/')[4];
  const { title } = await bilgi('watch?v=' + id);

  const video = document.querySelector('.video');
  video.href = 'https://youtu.be/' + id;
  video.querySelector('img').src = `https://i.ytimg.com/vi/${id}/hq720.jpg`;
  video.querySelector('b').textContent = title.replace(/ (?=\d)/g, '\u00a0');
}

sonVideo().catch(() => {});
