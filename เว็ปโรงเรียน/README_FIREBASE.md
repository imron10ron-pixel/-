# Firebase Integration for โรงเรียนนิรันดรวิทยา

## การตั้งค่า Firebase Database

ระบบนี้ได้ถูกอัพเกรดเพื่อใช้ Firebase Realtime Database สำหรับจัดเก็บข้อมูลแบบ real-time

### API Keys ที่ใช้
```
projectId: gen-lang-client-0192042380
Database URL: https://gen-lang-client-0192042380-default-rtdb.asia-southeast1.firebasedatabase.app
```

### โครงสร้าง Database

```
/
  ├── systems/
  │   ├── {timestamp}
  │   │   ├── id
  │   │   ├── name
  │   │   ├── url
  │   │   ├── teacherOnly
  │   │   ├── devOnly
  │   │   └── wip
  │
  ├── news/
  │   ├── {timestamp}
  │   │   ├── id
  │   │   ├── title
  │   │   ├── tag
  │   │   ├── url
  │   │   └── date
  │
  ├── management/
  │   ├── {timestamp}
  │   │   ├── id
  │   │   ├── name
  │   │   ├── role
  │   │   ├── icon
  │   │   └── img
  │
  └── staff/
      ├── {timestamp}
      │   ├── id
      │   ├── name
      │   ├── role
      │   ├── icon
      │   └── img
```

### Firebase Rules (ควรตั้งค่าใน Firebase Console)

```json
{
  "rules": {
    ".read": true,
    ".write": "auth != null"
  }
}
```

## ข้อมูล Login

### ครู (Teacher)
- รหัสผ่าน: `090988`

### นักพัฒนา (Developer)
- รหัสผ่าน: `091028`

### ฟีเจอร์ของนักพัฒนา

ในแดชบอร์ดนักพัฒนา สามารถ:
1. ✅ เพิ่ม/ลบระบบต่างๆ (ลิงก์)
2. ✅ เพิ่ม/ลบข่าวสาร (จาก Facebook)
3. ✅ เพิ่ม/ลบข้อมูลผู้บริหาร
4. ✅ เพิ่ม/ลบบุคลากร
5. ✅ แก้ไขสถิติหน้าแรก

### ความต้องการของการบันทึก

- ทุกการเปลี่ยนแปลงจะถูกบันทึกไปยัง Firebase Realtime Database ทันที
- ข้อมูลจะถูกอัปเดตแบบ real-time บนเว็บไซต์เมื่อมีการแก้ไข
- สามารถปิด/เปิด tab ใหม่และข้อมูลจะยังคงอยู่

## ไฟล์ที่เกี่ยวข้อง

- `firebase-init.js` - ไฟล์ initialization Firebase
- `script.js` - JavaScript หลักที่มี Firebase integration
- `index.html.html` - HTML ที่ใช้ Firebase module script

## ขั้นตอนการอัพเดตข้อมูล

1. ใช้รหัสผ่านนักพัฒนา `091028` เพื่อเข้าสู่ระบบ
2. ไปที่แดชบอร์ดนักพัฒนา
3. เติมข้อมูลในฟอร์ม (ระบบ/ข่าว/ผู้บริหาร/บุคลากร)
4. คลิก "เพิ่ม" เพื่อบันทึกไปยัง Firebase
5. ข้อมูลจะปรากฏในเว็บไซต์ทันทีแบบ real-time
