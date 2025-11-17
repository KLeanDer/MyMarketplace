const nsfw = require('nsfwjs');
const { createCanvas, loadImage } = require('canvas');

const run = async () => {
  const model = await nsfw.load();
  const img = await loadImage('C:/images (1).jfif'); // путь к фото
  const canvas = createCanvas(img.width, img.height);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0);

  const predictions = await model.classify(canvas);
  console.log(predictions);
};

run();
