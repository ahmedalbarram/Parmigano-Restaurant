import sharp from "sharp";

const sheets = {
  "pizza": "buffalo shawarma spinach shrimp burger eggplant burrata corn tuna",
  "extras": "slice-cheese slice-pepperoni slice-bbq slice-mushroom slice-veggie slice-beef fries sticks wings",
  "sweet": "orange peach mango latte strawberry shake brownie cheesecake cinnamon"
};
for (const [sheet, ids] of Object.entries(sheets)) {
  const source = "artwork/originals/menu-grid-" + sheet + ".png";
  const { width, height } = await sharp(source).metadata();
  for (const [i, id] of ids.split(" ").entries()) {
    const x = i % 3, y = Math.floor(i / 3);
    const left = Math.round(width * x / 3), top = Math.round(height * y / 3);
    const cell = await sharp(source).extract({
      left, top,
      width: Math.round(width * (x + 1) / 3) - left,
      height: Math.round(height * (y + 1) / 3) - top,
    }).png().toBuffer();
    const art = await sharp(cell).trim({ background: "#0000", threshold: 16 })
      .resize(740, 740, { fit: "contain", background: "#0000" })
      .extend({ top: 30, bottom: 30, left: 130, right: 130, background: "#0000" })
      .png().toBuffer();
    await sharp(art).toFile(`artwork/menu-${id}.png`);
    for (const size of [320, 640]) {
      await sharp(art).resize(size).webp({ quality: 78, alphaQuality: 85, effort: 5 })
        .toFile(`public/images/menu-${id}-${size}.webp`);
    }
  }
}
