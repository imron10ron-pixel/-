# 📚 คู่มือการตั้งค่า Firebase สำหรับโรงเรียนนิรันดรวิทยา

## ขั้นตอนการตั้งค่า

### 1. Firebase Console Setup

1. ไปที่ [Firebase Console](https://console.firebase.google.com)
2. เลือก Project: `gen-lang-client-0192042380`
3. ไปที่ **Realtime Database** ในเมนูด้านซ้าย
4. คลิก **Create Database** (หากยังไม่มี)
5. เลือก Region: `asia-southeast1 (Singapore)`

### 2. Database Rules (ความสำคัญ ⚠️)

ไปที่ **Realtime Database** → **Rules** และแทนที่ด้วย:

```json
{
  "rules": {
    ".read": true,
    ".write": "auth != null && root.child('admins').child(auth.uid).exists()",
    "systems": {
      ".read": true
    },
    "news": {
      ".read": true
    },
    "management": {
      ".read": true
    },
    "staff": {
      ".read": true
    }
  }
}
```

**สำคัญ:** สำหรับการทดสอบระยะแรก คุณสามารถตั้งค่าเป็น:
```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

### 3. เริ่มต้นใช้งาน

#### ขั้นตอนแรก: โหลด Sample Data

1. เปิดเว็บไซต์ในเบราว์เซอร์
2. คลิก "⚙" ที่ด้านล่างของหน้า (Developer Login)
3. กรอกรหัสผ่าน: `091028`
4. เปิด **Browser Console** (F12)
5. วางโค้ดนี้ใน Console:

```javascript
import('./seed-data.js');
```

หรือรันคำสั่งนี้ใน Console:
```javascript
// Import Firebase
const { database, ref, set } = await import('./firebase-init.js');

const samples = {
  systems: {
    1: { id:1, name:'เช็คชื่อนักเรียน', url:'https://nirandon-attendance-pro.base44.app/', teacherOnly:true, devOnly:false, wip:false },
    2: { id:2, name:'เกมให้ความรู้', url:'https://www.crazygames.com/th/t/educational', teacherOnly:false, devOnly:false, wip:false },
    3: { id:3, name:'สมัครเรียนออนไลน์', url:'https://gemini.google.com/share/be4f8e18f8ee', teacherOnly:false, devOnly:false, wip:false },
  },
  news: {
    1: { id:1, title:'เปิดรับสมัครนักเรียนใหม่ ปีการศึกษา 2569', tag:'ประชาสัมพันธ์', url:'https://www.facebook.com/share/1GGRokFKFc/', date:'28 เม.ย. 2569' },
  },
  management: {
    1: { id:1, name:'ผู้รับใบอนุญาต', role:'ประสบการณ์ด้านการบริหารสถานศึกษา', icon:'👨‍🎓', img:'' },
  },
  staff: {
    1: { id:1, name:'ฝ่ายวิชาการ', role:'กลุ่มสาระหลัก', icon:'👨‍🏫', img:'' },
  }
};

for (const [key, data] of Object.entries(samples)) {
  await set(ref(database, key), data);
}
console.log('✅ ข้อมูลถูกบันทึกแล้ว');
```

## ข้อมูล Login

### 👨‍🎓 ครู (Teacher)
- รหัสผ่าน: `090988`
- ฟีเจอร์: ดูระบบและเข้าใช้งานสิ่งอำนวยความสะดวก

### 👨‍💻 นักพัฒนา (Developer)  
- รหัสผ่าน: `091028`
- ฟีเจอร์: 
  - ✅ เพิ่ม/ลบระบบ
  - ✅ เพิ่ม/ลบข่าวสาร
  - ✅ เพิ่ม/ลบผู้บริหาร
  - ✅ เพิ่ม/ลบบุคลากร
  - ✅ แก้ไขสถิติ

## การใช้งาน Dashboard Developer

### เพิ่มข้อมูลใหม่

1. **ระบบต่างๆ (Systems)**
   - ชื่อระบบ: เช่น "ระบบใหม่"
   - URL: ลิงก์ไปยังระบบ
   - คลิก "เพิ่ม" → บันทึกไปยัง Firebase ทันที

2. **ข่าวสาร (News)**
   - หัวข้อข่าว: ชื่อของข่าว
   - หมวด: เช่น "รางวัล", "ประชาสัมพันธ์", "กิจกรรม"
   - URL: ลิงก์ Facebook โพสต์
   - วันที่: (ไม่บังคับ)

3. **ผู้บริหาร & บุคลากร**
   - ชื่อ-นามสกุล
   - ตำแหน่ง/สาขา
   - URL รูปภาพ (ไม่บังคับ)

### ลบข้อมูล

- คลิกปุ่ม "ลบ" ถัดจากรายการ
- ยืนยันการลบ → ข้อมูลจะลบจาก Firebase ทันที

## ตรวจสอบการทำงาน

1. เปิด [Firebase Console](https://console.firebase.google.com)
2. ไปที่ **Realtime Database**
3. ดูข้อมูลที่ปรากฏใน JSON tree
4. ควร see nodes: `systems`, `news`, `management`, `staff`

## Troubleshooting

### ❌ ข้อมูลไม่บันทึก
- ตรวจสอบ Realtime Database Rules
- ตรวจสอบ Browser Console สำหรับ errors (F12)
- ตรวจสอบว่า login ปกติ

### ❌ ข้อมูลไม่แสดง
- รีเฟรชเบราว์เซอร์ (Ctrl+Shift+R)
- ตรวจสอบ Firebase connection ใน Console

### ❌ ลอง login แล้ว reject
- ตรวจสอบรหัสผ่านใหม่
- ตรวจสอบว่า localStorage ไม่มีข้อมูลเก่า

## API Keys

```
apiKey: AIzaSyDSMiPxMmo30QHDKR_7opeemE31epNzNUY
authDomain: gen-lang-client-0192042380.firebaseapp.com
projectId: gen-lang-client-0192042380
databaseURL: https://gen-lang-client-0192042380-default-rtdb.asia-southeast1.firebasedatabase.app
storageBucket: gen-lang-client-0192042380.firebasestorage.app
messagingSenderId: 186880920826
appId: 1:186880920826:web:6800c28ce1125993294d43
```

## ไฟล์ที่เกี่ยวข้อง

- `firebase-init.js` - Firebase initialization
- `script.js` - JavaScript หลัก (ES modules)
- `seed-data.js` - ข้อมูลตัวอย่าง
- `index.html.html` - HTML principal file
- `styles.css` - CSS styling
