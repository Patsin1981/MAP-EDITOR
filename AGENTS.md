# Map Editor - Project Settings

## Project Information
- **Name**: Map Editor
- **Type**: Single-page Web Application
- **Technology**: HTML, CSS, JavaScript (Vanilla)
- **Dependencies**: Leaflet (CDN), Google Fonts (CDN)

## File Structure
```
/
├── index.html          # Main application file (contains HTML, CSS, JS)
├── manifest.json       # PWA manifest
├── sw.js               # Service Worker (network-first; bump CACHE_NAME เมื่อเพิ่ม/ลบไฟล์ใน cache)
├── icon-192.png/.svg   # PWA icons
├── icon-512.png/.svg
├── README.md           # Thai documentation
├── README_EN.md        # English documentation
├── DEPLOY.md           # Deployment guide
├── .gitignore          # Git ignore rules
└── AGENTS.md           # This file
```

## Development Commands

### Testing the App Locally
Since this is a static HTML file, you can test it by:
1. Double-click `index.html` to open in browser
2. Or use a local server:
   ```bash
   # Python 3
   python -m http.server 8000

   # Python 2
   python -m SimpleHTTPServer 8000

   # Node.js (if you have http-server installed)
   npx http-server
   ```

### File Modifications
- **Main file**: `index.html` - Contains all code in one file
- **Do not split** into separate files unless necessary (keep it simple for GitHub Pages)
- **When editing**: Always read the file first before making changes

## Deployment

### Cloudflare Workers (ที่อยู่จริง)
- https://mapeditor.trackgridstudio.com (config: `wrangler.jsonc`, `.assetsignore`, `_headers`)
- push ขึ้น `main` = deploy อัตโนมัติ
- `move.js` ย้ายงานใน localStorage จาก GitHub Pages มาที่อยู่ใหม่ ห้ามลบจนกว่าจะปิด GitHub Pages

### GitHub Pages (ที่อยู่เดิม)
1. Push to GitHub repository
2. Enable GitHub Pages in Settings
3. Deploy from branch: `main` or `master`
4. Folder: `/ (root)`

### Other Hosting
Can be deployed to any static hosting:
- Netlify
- Vercel
- Cloudflare Pages
- GitHub Pages

## Configuration

### โครงของ index.html (รุ่นหน้าตาใหม่)
- งาน 1 งาน = object `state` มี `kind`: `way` แผนที่บอกทาง, `trip` ทริป, `plan` ผังงาน, `race` สนามแข่ง (ดู `KINDS` ว่าแต่ละแบบโชว์เครื่องมืออะไร)
- ข้อมูลที่เข้าแอปทุกทาง (ไฟล์ ลิงก์ ที่เก็บในเครื่อง ย้ายที่อยู่) ต้องผ่าน `cleanProject()` เพิ่ม field ใหม่ใน `state` ต้องเพิ่มที่ `blank()` และ `cleanProject()` ด้วย
- แก้ข้อมูลแล้วเรียก `persist()` เสมอ: เก็บประวัติย้อนกลับและบันทึกลงเครื่องในจุดเดียว
- เก็บหลายงานใน localStorage: `me.index`, `me.p.<id>`, `me.cur` (`course-builder-v1` คือรุ่นเก่า อ่านครั้งเดียว)
- เครื่องมือวาด: เส้น/ลูกศร/วาดอิสระอยู่ใน `state.lines` (`arrow`, `free`), พื้นที่อยู่ใน `state.areas` (`rect` เก็บ 2 มุมตรงข้าม, `circle` เก็บจุดกลาง+จุดบนขอบ, `poly` เก็บทุกมุม; ใช้ `areaRing()` แปลงเป็นเส้นรอบ)
- โหมดลากนิ้ว (`SKETCH`) รับ pointer event เอง: หนึ่งนิ้ววาด สองนิ้วเลื่อนแผนที่
- การแตะแผนที่ทุกโหมดผ่าน `onMapTap()`; เปิด/ปิดโหมดด้วย `setMode()` / `endMode()`
- ข้อความทุกจุดต้องผ่าน `tr("ไทย {0}", ค่า)` และมีคำแปลใน `lang.js` (ข้อความใน HTML แปลอัตโนมัติถ้าคีย์ตรง)
- ระยะและพื้นที่ที่วัดได้ใช้ `fmtDist()` / `fmtArea()` ตามหน่วยที่ตั้ง; ค่าที่กรอกในเครื่องมือถนนสนามเป็นเมตรเสมอ
- ตั้งค่าเก็บที่ `me.set`; ไฟล์สำรอง = `{ app, v, t, maps: [{ id, title, kind, t, data }] }`
- เพิ่ม/แก้ไฟล์แล้วให้เพิ่มเลข `CACHE_NAME` ใน `sw.js`

### บริการภายนอกและเงื่อนไข
- ค้นหา: Nominatim https://operations.osmfoundation.org/policies/nominatim/ ไม่เกิน 1 ครั้ง/วินาทีรวมผู้ใช้ทุกคน ห้ามค้นระหว่างพิมพ์
- พื้นแผนที่ถนน: OpenStreetMap https://operations.osmfoundation.org/policies/tiles/ ห้ามโหลดเก็บไว้ใช้ออฟไลน์
- ดาวเทียม/แบบเรียบ: Esri ต้องเช็คเงื่อนไขก่อนเปิดใช้เชิงพาณิชย์
