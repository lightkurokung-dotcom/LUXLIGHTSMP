LUXLIGHT SMP — BLACK OWNER CONTROL PANEL
=========================================

แพ็กเกจนี้เป็นเว็บไซต์ใหม่ธีมดำ พร้อม Cloudflare Pages Functions backend
สำหรับเชื่อม mcfreehost API โดยไม่เปิดเผย API Token ในหน้าเว็บ

สิ่งที่มี
- หน้า Owner Login (รหัสเว็บไซต์แยกจากรหัส mcfreehost)
- Backend proxy ที่เก็บ API Token เป็น Cloudflare secret
- Server list/status/start/stop/restart
- Players, Console, Bedrock Add-ons, Settings, Files, Backups
- API Action Console สำหรับ action ที่อยู่ใน allowlist

ข้อจำกัดสำคัญ
- ยังไม่ได้เชื่อมบัญชี mcfreehost ของเจ้าของ และยังไม่ได้ทดสอบกับเซิร์ฟเวอร์จริง
- ต้องตั้งค่า Secrets และ deploy ก่อนจึงจะทำงาน
- API Token ต้องมีสิทธิ์ตาม action ที่ต้องใช้ และจำกัดให้เข้าถึงเฉพาะเซิร์ฟเวอร์นี้
- ชื่อ action และ JSON payload ของบางฟังก์ชันต้องตรวจสอบกับ OpenAPI ของ mcfreehost; หาก API ตอบ 4xx ให้ดูข้อความตอบกลับและ schema
- Bedrock ใช้ Add-ons/Behavior Packs/Resource Packs ไม่ใช่ Java mods
- ฟรีโฮสต์อาจพักเซิร์ฟเวอร์เมื่อไม่มีผู้เล่น และไม่รับประกัน 24/7

ติดตั้งด้วย Android
1) แตก ZIP ในมือถือ
2) สร้าง GitHub repository ใหม่ แล้วอัปโหลดไฟล์และโฟลเดอร์ทั้งหมดจากใน ZIP โดยให้ index.html อยู่ที่ root
3) ใน Cloudflare Dashboard เลือก Workers & Pages > Create > Pages > Connect to Git
4) เลือก repository นี้
5) Build settings: Framework preset = None, Build command = (เว้นว่าง), Build output directory = /
6) Deploy

ตั้งค่า Variables/Secrets ใน Cloudflare Pages
ไปที่ Pages project > Settings > Variables and Secrets > Add:
- OWNER_PASSWORD = รหัสเจ้าของเว็บไซต์ที่คาดเดายาก
- SESSION_SECRET = สุ่มข้อความยาวอย่างน้อย 32 ตัวอักษร
- MCFREEHOST_API_TOKEN = API Token จาก mcfreehost (ตั้งเป็น Secret)
- MCFREEHOST_SERVER_ID = ID ของ LUXLIGHT SMP (จำเป็นสำหรับคำสั่งที่เจาะจงเซิร์ฟเวอร์)

หลังเพิ่มหรือแก้ Secrets ให้ redeploy โปรเจกต์

สร้าง API Token
1) เข้าบัญชี mcfreehost ด้วยตัวเอง
2) Profile > API > Create access
3) เลือกเฉพาะ LUXLIGHT SMP และให้สิทธิ์ขั้นต่ำที่จำเป็น
4) Token จะแสดงครั้งเดียว เก็บไว้ใน Cloudflare Secret เท่านั้น ห้ามใส่ใน index.html หรือส่งให้ผู้อื่น

ค้นหา SERVER_ID
- เปิด Owner Panel หลัง Deploy
- เรียก servers_list ผ่าน API action; ดูผลลัพธ์ JSON แล้วนำ id/server_id ของเซิร์ฟเวอร์ LUXLIGHT SMP ไปใส่ MCFREEHOST_SERVER_ID
- Backend จะเติม server_id จาก MCFREEHOST_SERVER_ID ให้อัตโนมัติใน action ที่ต้องใช้

การใช้งาน
- เปิด URL Pages ของคุณ
- ใส่ OWNER_PASSWORD
- กด Refresh
- ใช้แท็บต่าง ๆ เพื่อจัดการเซิร์ฟเวอร์

ความปลอดภัย
- ห้ามแชร์ API Token, SESSION_SECRET หรือ OWNER_PASSWORD
- หาก Token รั่ว ให้ revoke ใน mcfreehost แล้วสร้างใหม่
- ก่อน restore backup, เขียน/ลบไฟล์ หรือเปลี่ยนการตั้งค่า ให้สร้าง backup
- อย่าเปิดสิทธิ์ file delete / reinstall / destructive actions หากไม่จำเป็น

เอกสาร API:
https://mcfreehost.com/en/developer-api
Base URL:
https://mcfreehost.com/api/automation/v1
