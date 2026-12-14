require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');
const Product = require('./src/models/Product');

const products = [
  ['Everyday Leather Tote','A structured everyday tote with a clean silhouette and roomy interior.',89,'Accessories','https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=900',18,true],
  ['Minimal Ceramic Set','A sculptural ceramic set for slow mornings and thoughtful tables.',42,'Home','https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?w=900',24,true],
  ['Classic Studio Sneakers','Lightweight everyday sneakers with a timeless profile.',76,'Shoes','https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900',15,true],
  ['Soft Knit Pullover','A relaxed knit layer made for effortless everyday styling.',64,'Clothing','https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=900',20,false],
  ['Modern Desk Lamp','Warm ambient lighting with a minimal metal finish.',58,'Home','https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900',12,false],
  ['Weekend Crossbody','Compact carry-all with adjustable strap and polished details.',54,'Accessories','https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900',10,false],
  ['Essential White Shirt','A crisp wardrobe staple with an easy, relaxed fit.',49,'Clothing','https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=900',30,true],
  ['Everyday Runner','Comfort-first trainers for daily movement.',82,'Shoes','https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900',9,false]
].map(([name,description,price,category,image,stock,featured]) => ({name,description,price,category,image,stock,featured}));

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany({ email: { $in: ['admin@luxecart.com','demo@luxecart.com'] } });
  await User.create([
    {name:'LuxeCart Admin',email:'admin@luxecart.com',password:await bcrypt.hash('Admin123!',12),role:'admin'},
    {name:'Demo Customer',email:'demo@luxecart.com',password:await bcrypt.hash('Demo123!',12),role:'customer'}
  ]);
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log('Seed complete. Admin: admin@luxecart.com / Admin123! | Customer: demo@luxecart.com / Demo123!');
  await mongoose.disconnect();
}
run().catch(e => { console.error(e); process.exit(1); });
