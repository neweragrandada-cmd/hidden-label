import express from "express";
import dotenv from "dotenv";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const BOT_TOKEN = process.env.BOT_TOKEN || "";
const ADMIN_IDS = new Set((process.env.ADMIN_TELEGRAM_IDS || "").split(",").map(x=>x.trim()).filter(Boolean));
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(express.json({limit:"200kb"}));
app.use(express.static(path.join(__dirname,"public")));

let products = [
  {id:"demo-1",name:{ru:"Пример товара",pl:"Przykładowy produkt"},description:{ru:"Замените этот пример своим разрешённым товаром.",pl:"Zastąp ten przykład własnym dozwolonym produktem."},price:49.90,currency:"PLN",category:"Featured",image:"",active:true}
];

function verifyTelegramInitData(initData) {
  if (!BOT_TOKEN || !initData) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return null;
  params.delete("hash");
  const dataCheckString = [...params.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>`${k}=${v}`).join("\n");
  const secretKey = crypto.createHmac("sha256","WebAppData").update(BOT_TOKEN).digest();
  const calculated = crypto.createHmac("sha256",secretKey).update(dataCheckString).digest("hex");
  const a=Buffer.from(calculated,"hex"), b=Buffer.from(hash,"hex");
  if (a.length!==b.length || !crypto.timingSafeEqual(a,b)) return null;
  const authDate = Number(params.get("auth_date") || 0);
  if (!authDate || Math.abs(Date.now()/1000-authDate)>86400) return null;
  try { return JSON.parse(params.get("user") || "null"); } catch { return null; }
}
function telegramUser(req) {
  return verifyTelegramInitData(req.get("x-telegram-init-data") || "");
}
function requireTelegram(req,res,next) {
  const user=telegramUser(req);
  if (!user) return res.status(401).json({error:"Open this app from Telegram to continue."});
  req.tgUser=user; next();
}
function requireAdmin(req,res,next) {
  requireTelegram(req,res,()=>{
    if (!ADMIN_IDS.has(String(req.tgUser.id))) return res.status(403).json({error:"Admin access required."});
    next();
  });
}

app.get("/api/config",(req,res)=>res.json({webappUrl:process.env.WEBAPP_URL||"",telegramConfigured:Boolean(BOT_TOKEN)}));
app.get("/api/products",(req,res)=>res.json(products.filter(p=>p.active)));
app.get("/api/me",requireTelegram,(req,res)=>res.json({id:req.tgUser.id,first_name:req.tgUser.first_name||"",username:req.tgUser.username||""}));

app.get("/api/admin/products",requireAdmin,(req,res)=>res.json(products));
app.post("/api/admin/products",requireAdmin,(req,res)=>{
  const p=cleanProduct(req.body);
  if (!p) return res.status(400).json({error:"Invalid product. Provide RU/PL names and a non-negative price."});
  p.id=crypto.randomUUID(); products.unshift(p); res.status(201).json(p);
});
app.put("/api/admin/products/:id",requireAdmin,(req,res)=>{
  const i=products.findIndex(p=>p.id===req.params.id);
  if(i<0) return res.status(404).json({error:"Not found"});
  const p=cleanProduct(req.body);
  if(!p) return res.status(400).json({error:"Invalid product"});
  products[i]={...p,id:products[i].id}; res.json(products[i]);
});
app.delete("/api/admin/products/:id",requireAdmin,(req,res)=>{
  const before=products.length; products=products.filter(p=>p.id!==req.params.id);
  res.json({deleted:products.length<before});
});
function cleanProduct(x) {
  if(!x || typeof x!=="object") return null;
  const ru=String(x.name?.ru||"").trim(), pl=String(x.name?.pl||"").trim();
  const price=Number(x.price);
  if(!ru||!pl||!Number.isFinite(price)||price<0) return null;
  return {
    name:{ru:ru.slice(0,100),pl:pl.slice(0,100)},
    description:{ru:String(x.description?.ru||"").slice(0,1000),pl:String(x.description?.pl||"").slice(0,1000)},
    price,currency:"PLN",category:String(x.category||"General").slice(0,40),
    image:String(x.image||"").slice(0,1000),active:x.active!==false
  };
}
app.get("*",(req,res)=>res.sendFile(path.join(__dirname,"public","index.html")));
app.listen(PORT,()=>console.log(`HIDDEN LABEL running on :${PORT}`));
