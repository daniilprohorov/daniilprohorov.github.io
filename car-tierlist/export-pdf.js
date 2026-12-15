import './vendor/jspdf.umd.min.js';

async function loadPhoto(src) {
  const photo = new Image();
  photo.crossOrigin = 'anonymous';
  photo.src = src;
  try {
    await photo.decode();
    return photo;
  } catch {
    return null;
  }
}

export async function saveTierlistPdf(tiers) {
  const pdf = new globalThis.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
  pdf.setProperties({ title: 'Тирлист машин' });

  const canvas = document.createElement('canvas');
  canvas.width = 1050;
  canvas.height = 1485;
  const ctx = canvas.getContext('2d', { alpha: false });
  const margin = 55;
  const gap = 9;
  const columns = 5;
  const rowsPerPage = 20;
  const carsPerPage = columns * rowsPerPage;
  const contentWidth = canvas.width - 2 * margin;
  const cardWidth = (contentWidth - (columns - 1) * gap) / columns;
  const photoHeight = 32;
  const cardHeight = 65;
  const rankedCars = tiers.flatMap(tier => tier.cars.map(car => ({ car, tier })));
  let page = 1;
  let y;
  let missingPhotos = 0;

  function startPage() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#17243b';
    ctx.font = 'bold 42px system-ui, sans-serif';
    ctx.fillText('Тирлист машин', margin, 88);
    y = 116;
  }

  function finishPage() {
    ctx.fillStyle = '#526179';
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText(String(page), margin, canvas.height - 30);
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.88), 'JPEG', 0, 0, 210, 297, 'page-' + page);
  }

  async function drawCars(cars) {
    // Load only one row of photos at a time, including on large exports.
    const photos = await Promise.all(cars.map(({ car }) => loadPhoto(car.image)));
    cars.forEach(({ car: { name, author, license, source }, tier }, index) => {
      const x = margin + index * (cardWidth + gap);
      const photo = photos[index];
      ctx.fillStyle = '#f1f4f8';
      ctx.fillRect(x, y, cardWidth, cardHeight - 3);
      ctx.fillStyle = tier.color;
      ctx.fillRect(x, y, 4, cardHeight - 3);
      if (tier !== cars[index - 1]?.tier) {
        ctx.fillRect(x, y, 24, 21);
        ctx.fillStyle = '#17243b';
        ctx.font = 'bold 15px system-ui, sans-serif';
        ctx.fillText(tier.name, x + 7, y + 16);
      }
      if (photo) {
        const scale = Math.min((cardWidth - 52) / photo.naturalWidth, photoHeight / photo.naturalHeight);
        const width = photo.naturalWidth * scale;
        const height = photo.naturalHeight * scale;
        ctx.drawImage(photo, x + (cardWidth - width) / 2, y + 2 + (photoHeight - height) / 2, width, height);
        pdf.link(x / 5, y / 5, cardWidth / 5, (cardHeight - 3) / 5, { url: source });
      } else {
        missingPhotos++;
        ctx.fillStyle = '#526179';
        ctx.font = '12px system-ui, sans-serif';
        ctx.fillText('Фото недоступно', x + 30, y + 23);
      }
      ctx.fillStyle = '#17243b';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillText(name, x + 9, y + 47, cardWidth - 18);
      if (photo) {
        ctx.fillStyle = '#526179';
        ctx.font = '10px system-ui, sans-serif';
        ctx.fillText(author + ' · ' + license, x + 9, y + 58, cardWidth - 18);
      }
    });
    y += cardHeight;
  }

  startPage();
  for (let i = 0; i < rankedCars.length; i += columns) {
    if (i > 0 && i % carsPerPage === 0) {
      finishPage();
      pdf.addPage();
      page++;
      startPage();
    }
    await drawCars(rankedCars.slice(i, i + columns));
  }
  finishPage();
  pdf.save('car-tierlist.pdf');
  return missingPhotos;
}
